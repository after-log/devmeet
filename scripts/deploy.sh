#!/usr/bin/env bash
set -Eeuo pipefail

readonly COMMIT_SHA="${1:?commit SHA is required}"
readonly SOURCE_DIR="${2:-/home/ubuntu/devmeet}"
if [[ ! "$COMMIT_SHA" =~ ^[0-9a-f]{40}$ ]]; then
  echo "Invalid commit SHA" >&2
  exit 2
fi

exec 9>/tmp/devmeet-deploy.lock
if ! flock -n 9; then
  echo "Another devmeet deployment is already running" >&2
  exit 3
fi

cd "$SOURCE_DIR"

readonly CURRENT_SHA="$(git rev-parse HEAD)"
if [[ "$CURRENT_SHA" != "$COMMIT_SHA" ]]; then
  echo "Checked-out commit does not match requested deployment" >&2
  exit 4
fi

if [[ -n "$(git status --porcelain --untracked-files=no)" ]]; then
  echo "Tracked worktree changes detected; refusing to deploy" >&2
  git status --short
  exit 5
fi

readonly IMAGE_TAG="sha-${COMMIT_SHA:0:12}"
readonly IMAGE="docker.io/library/devmeet:${IMAGE_TAG}"
readonly BACKEND_IMAGE="docker.io/library/devmeet-backend:${IMAGE_TAG}"
readonly PREVIOUS_IMAGE="$(sudo kubectl get deployment devmeet -o jsonpath='{.spec.template.spec.containers[0].image}')"
readonly PREVIOUS_BACKEND_IMAGE="$(sudo kubectl get deployment devmeet-backend -o jsonpath='{.spec.template.spec.containers[0].image}' --ignore-not-found)"
readonly PREVIOUS_PUBLIC_MIDDLEWARE="$(sudo kubectl get ingress devmeet -o 'jsonpath={.metadata.annotations.traefik\.ingress\.kubernetes\.io/router\.middlewares}' --ignore-not-found)"
# Database credentials and optional provider/SMTP credentials are provisioned separately.
sudo kubectl get secret devmeet-backend >/dev/null
sudo kubectl get secret devmeet-basic-auth -n default >/dev/null
deploy_started=0
ingress_started=0

rollback() {
  local exit_code=$?
  if [[ "$ingress_started" == "1" && -n "$PREVIOUS_PUBLIC_MIDDLEWARE" ]]; then
    sudo kubectl annotate ingress devmeet --overwrite \
      "traefik.ingress.kubernetes.io/router.middlewares=${PREVIOUS_PUBLIC_MIDDLEWARE}" >/dev/null || true
  fi
  if [[ "$deploy_started" == "1" ]]; then
    echo "Deployment failed; rolling back to ${PREVIOUS_IMAGE}" >&2
    sudo kubectl set image deployment/devmeet "devmeet=${PREVIOUS_IMAGE}" >/dev/null
    sudo kubectl rollout status deployment/devmeet --timeout=120s || true
    if [[ -n "$PREVIOUS_BACKEND_IMAGE" ]]; then
      sudo kubectl set image deployment/devmeet-backend "devmeet-backend=${PREVIOUS_BACKEND_IMAGE}" >/dev/null
      sudo kubectl rollout status deployment/devmeet-backend --timeout=180s || true
    else
      sudo kubectl scale deployment/devmeet-backend --replicas=0 || true
    fi
  fi
  exit "$exit_code"
}
trap rollback ERR

docker build -t "$IMAGE" .
docker save "$IMAGE" | sudo k3s ctr images import -
docker build -f backend/Dockerfile -t "$BACKEND_IMAGE" .
docker save "$BACKEND_IMAGE" | sudo k3s ctr images import -

DEPLOY_IMAGE="$IMAGE" DEPLOY_BACKEND_IMAGE="$BACKEND_IMAGE" python3 - <<'PYEOF'
from pathlib import Path
import os
import yaml

image = os.environ["DEPLOY_IMAGE"]
documents = [
    document
    for manifest in (Path("k8s-backend.yaml"), Path("k8s-manifest.yaml"))
    for document in yaml.safe_load_all(manifest.read_text(encoding="utf-8"))
    if document
]
patched = 0
for document in documents:
    if document.get("kind") != "Deployment":
        continue
    for container in document["spec"]["template"]["spec"]["containers"]:
        if container["name"] == "devmeet":
            container["image"] = image
            patched += 1
        elif container["name"] == "devmeet-backend":
            container["image"] = os.environ["DEPLOY_BACKEND_IMAGE"]
            patched += 1
if patched != 2:
    raise SystemExit(f"Expected frontend and backend containers to patch, found {patched}")
for filename, include_ingress in (
    ("/tmp/devmeet-resources.yaml", False),
    ("/tmp/devmeet-ingress.yaml", True),
):
    selected = [document for document in documents if (document.get("kind") == "Ingress") == include_ingress]
    Path(filename).write_text(yaml.safe_dump_all(selected, sort_keys=False), encoding="utf-8")
PYEOF

deploy_started=1
sudo kubectl apply -f /tmp/devmeet-resources.yaml
sudo kubectl rollout status deployment/devmeet-backend --timeout=240s
sudo kubectl rollout status deployment/devmeet --timeout=120s

readonly DEPLOYED_IMAGE="$(sudo kubectl get deployment devmeet -o jsonpath='{.spec.template.spec.containers[0].image}')"
if [[ "$DEPLOYED_IMAGE" != "$IMAGE" ]]; then
  echo "Deployment image verification failed" >&2
  false
fi
readonly DEPLOYED_BACKEND_IMAGE="$(sudo kubectl get deployment devmeet-backend -o jsonpath='{.spec.template.spec.containers[0].image}')"
if [[ "$DEPLOYED_BACKEND_IMAGE" != "$BACKEND_IMAGE" ]]; then
  echo "Backend deployment image verification failed" >&2
  false
fi

HEALTH="$(sudo kubectl get --raw /api/v1/namespaces/default/services/http:devmeet:80/proxy/healthz)"
if [[ "$HEALTH" != "ok" ]]; then
  echo "Frontend health check returned an unexpected response" >&2
  false
fi

ingress_started=1
sudo kubectl apply -f /tmp/devmeet-ingress.yaml

PUBLIC_HEALTH="$(curl --fail --silent --show-error --retry 10 --retry-all-errors --retry-delay 3 https://devmeet.zmint.dev/healthz)"
if [[ "$PUBLIC_HEALTH" != "ok" ]]; then
  echo "Public DevMeet health check returned an unexpected response" >&2
  false
fi

for admin_path in /admin/login /api/admin/auth/me; do
  ADMIN_HEADERS="$(curl --silent --show-error --retry 10 --retry-delay 3 --dump-header - --output /dev/null "https://devmeet.zmint.dev${admin_path}")"
  if ! grep -Eq '^HTTP/[^ ]+ 401([[:space:]]|$)' <<< "$ADMIN_HEADERS" ||
     ! grep -Eiq '^www-authenticate: Basic realm="DevMeet"[[:space:]]*$' <<< "$ADMIN_HEADERS"; then
    echo "DevMeet administrator path ${admin_path} did not require the expected BasicAuth credentials" >&2
    false
  fi
done

deploy_started=0
trap - ERR
echo "Deployed ${IMAGE} from ${COMMIT_SHA}"
