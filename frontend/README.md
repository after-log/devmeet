# devmeet

검증된 개발자와, 개발자를 만나고 싶은 사람을 연결하는 소개팅 앱 프로토타입.
Vite + React + TypeScript + Tailwind CSS 프론트엔드와 Spring Boot + MySQL API로 구성합니다.

## 로컬 실행

```bash
npm ci
npm run dev
```

개발 서버: http://localhost:5173

```bash
npm run lint       # Tailwind 표준 클래스 표기 검사
npm run lint:fix   # Tailwind 표준 클래스 표기로 자동 수정
npm run format     # Prettier 포맷 및 Tailwind 클래스 정렬
npm run format:check # 포맷 검사
npm run typecheck  # TypeScript strict 검사
npm run build      # 타입 검사 후 dist/에 프로덕션 빌드
npm run preview    # http://localhost:4173 에서 빌드 결과 확인
```

현재 로컬 Node.js 20.12에서도 실행할 수 있도록 Vite 6을 사용합니다.
CI와 Docker 빌드는 Node.js 22를 사용합니다.
ESLint는 Node.js 20.19 이상 또는 22.13 이상(24 이상 포함)이 필요하며, Node.js 22.13 이상을 권장합니다.

## 화면 흐름

화면 흐름은 [devmeet-mvp](https://devmeet-mvp.devmeet-mvp.workers.dev/)를 따르고, 디자인은 기존 다크 IDE 테마·코드 카드·Galmuri/JetBrains Mono를 유지합니다.

```
시작 → 이메일 가입·로그인 → 프로필 4단계(역할 → 기본 정보 → 만남의 리듬 → 사진·소개) → 오늘의 추천
오늘의 추천 → 프로필 상세 → 좋아요(LGTM!) → 상호 매칭 → 첫 대화
하단 탭: 추천 / 좋아요 / 대화 / 내 정보
```

- 추천은 하루 세 명이고, 한국 시간 자정까지 같은 세 명이 유지돼요. 좋아요도 하루 세 번이에요.
- 추천 이유는 퍼센트 대신 만남·연락 빈도가 같은 점으로 설명해요.
- 서로 좋아요를 보낸 상대와만 대화할 수 있어요. 첫 인사 제안을 누르면 입력창에 채워지고, 자동 답장은 없어요.
- 프로필 사진은 필수이고 마지막 단계 맨 위에 있어요. 사는 지역은 시·도와 구·시를 따로 골라요.
- 대화·프로필 메뉴에서 신고와 차단을, 내 정보에서 추천 조건(지역·나이)과 차단 해제를 할 수 있어요.
- 시작 화면의 '가입 없이 화면 둘러보기'는 가상 인물 세 명으로 흐름만 보여 줘요.

## 실제 API 연결

먼저 [BE 실행 문서](../backend/README.md)에 따라 서버를 실행합니다.
FE는 기본적으로 `/api/*`를 호출하며 Vite가 `127.0.0.1:8080`으로 프록시합니다.
`/oauth2/*`, `/login/oauth2/*`도 같은 서버로 전달합니다.

- 계정·프로필·좋아요·매칭·대화·신고·차단은 원격 MySQL에 저장합니다.
- 사진은 서버에 업로드하며 운영자 승인 후 추천 대상에 포함됩니다.
- 가치관은 기본 비공개이며 공개 답변은 최대 10개입니다.
- 새 메시지·매칭은 SSE로 갱신하고, 연결 복구를 위해 30초 간격으로도 동기화합니다.
- 과거 대화는 커서 기반으로 100개씩 불러옵니다.
- 로그인은 HttpOnly 세션 쿠키를 사용하고 변경 요청에는 CSRF 토큰을 보냅니다.
- 카카오·GitHub, 이메일 인증·비밀번호 재설정은 BE의 OAuth/SMTP 설정이 필요합니다.
- **가입 없이 둘러보기**만 가상 인물과 메모리 상태를 사용하며 실제 요청을 전송하지 않습니다.
- 기존 localStorage 목업 계정은 자동 이전하지 않습니다. 서버에 새로 가입해야 합니다.

## 라우트

| URL                             | 화면                                              |
| ------------------------------- | ------------------------------------------------- |
| `/`                             | 시작. 로그인 상태면 추천이나 프로필 작성으로 이동 |
| `/auth/register`, `/auth/login` | 이메일 가입·로그인                                |
| `/onboarding`                   | 프로필 4단계 작성·편집                            |
| `/today`                        | 오늘의 추천                                       |
| `/people/:id`                   | 프로필 상세                                       |
| `/match/:id`                    | 상호 매칭                                         |
| `/likes`                        | 보낸·받은 좋아요                                  |
| `/chat`, `/chat/:id`            | 대화 목록·대화                                    |
| `/me`                           | 내 정보                                           |
| `/me/values`                    | 가치관 선택·편집 (5개 섹션, 80문항)               |
| `/admin`                        | 운영자 검수·신고·풀·통계 (관리자 전용)            |

예전 주소 `/discover`, `/signup`은 새 화면으로 이동합니다. 알 수 없는 URL은 404 화면을 표시합니다.

## 구조

| 경로                            | 설명                                                   |
| ------------------------------- | ------------------------------------------------------ |
| `src/App.tsx`                   | 라우트와 회원 전용 화면 보호                           |
| `src/pages/`                    | 라우트별 화면                                          |
| `src/pages/today/components/`   | 오늘의 추천 카드, 캐러셀, 카운트다운                   |
| `src/components/profile/`       | 여러 화면에서 쓰는 아바타, 인증 배지, 프로필 정보      |
| `src/components/layout/`        | 공통 레이아웃, 내비게이션, PWA 안내                    |
| `src/components/dialogs/`       | 추천 조건과 신고·차단 등 여러 화면이 공유하는 대화상자 |
| `src/hooks/queries/`            | React Query 세션·추천·좋아요·매칭 조회                 |
| `src/stores/demo.ts`            | 둘러보기 데이터와 체험용 동작                          |
| `src/pages/onboarding/stores/`  | 가입 초안과 현재 단계                                  |
| `src/pages/today/stores/`       | 추천과 매칭 화면이 공유하는 카드 위치                  |
| `src/lib/api.ts`                | 서버 HTTP API 클라이언트                               |
| `src/data/`                     | 선택지(지역·학력·음주 등)와 가상 회원                  |
| `src/types/`                    | 프로필·회원·메시지 타입                                |
| `src/style.css`                 | 다크 팔레트와 Galmuri/JetBrains Mono 디자인            |
| `data/value-questions.json`     | 가치관 문항 뱅크 80개 (현재 화면에서는 쓰지 않음)      |
| `src/data/value-questions.json` | 노션 기준 5개 섹션의 단일 선택 문항 80개               |

페이지는 `src/pages/<페이지>/index.tsx`를 진입점으로 사용합니다. 하위 화면은 URL 계층에
맞춰 폴더를 중첩하며, 동적 상세 화면은 `detail/`, 프로필 편집 항목 화면은 `field/`로
구분합니다. 페이지 전용 컴포넌트와 훅은 해당 폴더의 `components/`, `hooks/`에 둡니다.
여러 페이지가 함께 쓰는 UI는 `src/components/`에서 관리합니다.
예를 들어 회사 이메일 인증 폼은 `src/pages/me/verification/company/components/`에 있습니다.
관리자 메뉴별 화면 요소는 `src/pages/admin/<메뉴>/components/`와 `dialogs/`에 두고,
관리자 전체에서 사용하는 표와 대화상자는 `src/pages/admin/components/`와 `src/pages/admin/dialogs/`에 둡니다.

```text
src/pages/
  welcome/index.tsx                 # /
  auth/index.tsx                    # /auth/:mode
    verify/index.tsx                # /auth/verify
  onboarding/index.tsx              # /onboarding
  today/index.tsx                   # /today
  people/detail/index.tsx           # /people/:id
  match/detail/index.tsx            # /match/:id
  likes/index.tsx                   # /likes
    detail/index.tsx                # /likes/:profileId
  chat/index.tsx                    # /chat
    detail/index.tsx                # /chat/:profileId
  me/index.tsx                      # /me
    edit/index.tsx                  # /me/edit
      field/index.tsx               # /me/edit/:field
    verification/index.tsx          # /me/verification
      company/index.tsx             # /me/verification/company
      github/index.tsx              # /me/verification/github
    values/index.tsx                # /me/values
  admin/index.tsx                   # 관리자 라우터
    overview/index.tsx              # /admin
    login/index.tsx                 # /admin/login
    profiles/index.tsx              # /admin/profiles
    members/index.tsx               # /admin/members
    companies/index.tsx             # /admin/companies
    matching/index.tsx              # /admin/matching
    values/index.tsx                # /admin/values
    legacy/index.tsx                # 이전 관리자 화면 (라우트 미연결)
  not-found/index.tsx               # 알 수 없는 URL
```

폴더 구조가 라우트를 자동 생성하지는 않습니다. 새 페이지는 `src/App.tsx` 또는
관리자 라우터 `src/pages/admin/index.tsx`에도 연결합니다.

내 정보의 **나의 가치관**에서 섹션별로 답변하고 저장할 수 있습니다. 문항마다 건너뛰기와
공개 설정을 지원하며, 새 답변은 기본 비공개입니다. 프로필에는 최대 10개까지 직접 골라
공개할 수 있고 내 정보에서 공개할 답변을 미리 확인할 수 있습니다.
답변은 프로필과 함께 이 브라우저에 저장됩니다. 둘러보기에서는
체험을 종료하거나 새로고침하기 전까지만 저장됩니다. 기존 `data/value-questions.json`의
O/X 문항은 사용하지 않습니다.

## 스타일과 포맷

Tailwind CSS 4의 Vite 플러그인을 사용합니다. 색상과 글꼴은 `src/style.css`의
`@theme`에 정의하며, 레이아웃은 JSX 유틸리티 클래스, 반복되는 버튼과 카드 등은
`@layer components`의 `@apply`로 관리합니다.

Prettier 설정은 `.prettierrc.json`에 있습니다. Tailwind 플러그인이 클래스 순서를
정렬합니다. VS Code에서 권장 확장(Prettier, Tailwind CSS IntelliSense)을 설치하면
저장 시 자동 포맷이 적용됩니다.

## 배포

저장소 루트의 Dockerfile은 `npm ci`와 `npm run build`를 실행한 다음
생성된 `dist/`를 nginx 이미지에 복사합니다. 사전 로컬 빌드는 필요 없습니다.
GitHub Actions는 TypeScript 검사·Vite 빌드와 컨테이너 빌드를 검증하고,
기존 k3s 배포 흐름을 실행합니다.

## PWA 설치

프로덕션 빌드에는 Web App Manifest, 앱 아이콘과 서비스 워커가 포함됩니다.
배포 주소는 HTTPS여야 하며, 로컬에서는 `localhost`로 확인할 수 있습니다.
개발 서버에서는 서비스 워커를 등록하지 않습니다.

```bash
npm run build
npm run test:pwa # 생성된 Manifest, 아이콘, 캐시 범위, 업데이트 대기 동작 검사
npm run preview # http://localhost:4173
```

- 상단 **앱 설치** 버튼은 설치 가능한 브라우저에서 기본 설치 창을 엽니다.
  설치 창을 지원하지 않거나 준비되지 않은 경우 브라우저 메뉴의 설치 방법을 안내합니다.
- iPhone/iPad에는 Safari의 **공유 → 홈 화면에 추가 → 추가** 순서를 안내합니다.
- 시작 화면과 주요 탭에는 설치 안내 배너가 표시됩니다. 닫으면 일주일 동안 숨기고,
  상단 버튼에서는 언제든 설치 안내를 다시 열 수 있습니다.
- 설치된 앱 창에서는 설치 안내를 숨깁니다. 브라우저 탭에서는 설치 여부를
  완전히 확인할 수 없는 기기가 있어 안내가 다시 표시될 수 있습니다.
- 새 버전은 **업데이트**를 선택할 때 적용합니다. 작성 중인 내용은 먼저 저장해 주세요.
- 오프라인 캐시에는 앱 화면을 구성하는 정적 파일만 저장합니다. 계정 정보, 대화,
  프로필 사진과 OAuth 요청은 캐시하지 않으며 실제 서비스 이용에는 인터넷이 필요합니다.
- nginx는 서비스 워커와 Manifest를 재검증하도록 설정합니다.

아이콘은 기존 픽셀 스타일에 맞춘 하트입니다.
`python3 scripts/generate-icons.py`로 PNG와 favicon을 다시 생성할 수 있습니다.
설치 창과 실제 홈 화면 실행은 Android Chrome 및 iOS Safari 기기에서 최종 확인하세요.

## 관리자 화면

`/admin`에서 별도의 관리자 ID·비밀번호로 로그인합니다. 일반 회원 로그인이나 브라우저 저장값으로
관리자 권한을 부여하지 않습니다. 백엔드에서 `./gradlew setupLocalAdmin`을 한 번 실행한 뒤
`backend/.local/admin-credentials.txt`의 로그인 정보를 사용합니다.

프로필 검수·가입 회원·신고·가치관 문항은 `/api/admin/*`의 실제 데이터를 조회하고 저장합니다.
문항 추가·활성 전환은 사용자 가치관 화면과 새 추천 계산에도 반영됩니다.
관리자 전용 세션 및 CSRF를 사용하며, 새로고침하면 서버에서 로그인 상태를 확인합니다.
관리자 테이블은 TanStack React Table, 스타일은 컴포넌트의 Tailwind 클래스를 사용합니다.

## 폼 검증

사용자·관리자 폼은 `src/hooks/useSchemaForm.ts`에서 React Hook Form과 `zodResolver`를 연결합니다.
입력 규칙과 정규화는 `src/validation/`의 기능별 Zod 스키마에 정의합니다. 기본 검증 시점은
`onChange`이며, 제출에는 `handleSubmit`이 반환하는 검증된 값을 사용합니다.
일반 입력은 `register`, 커스텀 선택·슬라이더는 `Controller`로 연결하고 오류는 공통 `FormErrors`로 표시합니다.
서버 실패는 `setFormError`로 필드 또는 `root.server` 오류에 연결합니다.

브라우저별 검증 메시지 대신 스키마 오류를 표시하도록 폼에 `noValidate`를 적용합니다.
`required`, `maxLength`, `inputMode` 등의 입력 힌트와 편집 제한은 함께 사용할 수 있습니다.
API 요청 직전에도 같은 스키마를 검사하며, 서버의 인증·권한·업무 규칙 검증은 서버에서 수행합니다.
온보딩 단계, 동적 가치관 선택지, 추천 나이 범위, 비밀번호 UTF-8 바이트 길이 같은 교차 필드 규칙도
스키마에서 관리합니다. 관련 검증·resolver·API 회귀 검사는 `npm test`로 실행합니다.

## HTTP 클라이언트

API 통신은 `src/lib/axios.ts`에서 내보내는 공통 `axios` 인스턴스를 사용합니다.
기본 경로는 `/api`이며 쿠키 인증과 캐시 방지 헤더를 공통 적용합니다.
요청 인터셉터는 전송 전 Zod 검증을 수행하고, 변경 요청에 사용자·관리자 영역별 CSRF 토큰을 넣습니다.
동시 요청은 토큰 조회를 공유하며 CSRF 403 오류만 한 번 재시도합니다.
로그인·가입·로그아웃 후에는 해당 영역의 토큰 캐시를 갱신합니다.
응답 오류는 기존 `ApiError(status, message)` 형식으로 통일하며 취소·폼 검증 오류는 그대로 전달합니다.
파일 업로드는 FormData를 전달하고 multipart 경계 헤더는 런타임이 처리합니다.

```ts
import { axios } from '@/lib/axios';

const { data } = await axios.get('/me');
```

기존 `request`와 `adminRequest`는 이 인스턴스를 사용하는 응답 데이터 래퍼입니다.
SSE 구독은 `EventSource`를 사용합니다.

## 서버 데이터와 훅

TanStack Query v5를 사용하며 `main.tsx`의 `QueryClientProvider`에서 공통 클라이언트를 제공합니다.
페이지 전용 훅은 해당 페이지의 `hooks/`에 둡니다. 예를 들어 회사 이메일 인증은
`src/pages/me/verification/company/hooks/`, 관리자 매칭 설정은 `src/pages/admin/matching/hooks/`에서 찾을 수 있습니다.
채팅 목록과 상세가 공유하는 `useChatRooms`는 `src/pages/chat/hooks/`에, 상세 화면에서만 쓰는
`useSendMessage`, `useLoadOlderMessages`는 `src/pages/chat/detail/hooks/`에 둡니다. 레이아웃과 대화상자 전용 훅은
각각 `src/components/layout/hooks/`, `src/components/dialogs/hooks/`에 둡니다.
서로 다른 페이지에서 공유하는 훅은 `src/hooks/`에 두고, 공통 쿼리 훅은 `src/hooks/queries/`에 둡니다.
공개 커스텀 훅은 파일명과 훅 이름을 맞춰 한 파일에 하나씩 둡니다.

관리자 공통 컴포넌트는 `src/pages/admin/components/` 아래 `ui/`, `form/`, `table/`, `dialog/`에서 직접 가져옵니다.
관리자 세션은 `src/pages/admin/index.tsx`에서 확인하고, 로그인한 계정별로 `AdminProvider`를 마운트합니다.
관리자 계정에 속한 데이터는 `useAdminQuery`로 조회합니다. 로그아웃이나 계정 전환 중 이전 화면이 다시 데이터를 요청하지 않도록 현재 세션의 사용자 이름을 확인합니다.

조회는 `useQuery`/`useQueries`, 변경은 `useMutation`으로 처리합니다.
프로필, 차단, 관리자 승인 및 매칭 프리셋 저장 후 관련 쿼리를 무효화해 화면을 갱신합니다.

- `useMemberSession`: 세션과 추천·연결 조회, 초기 진입 준비 및 30초 갱신
- `useSaveProfile`, `useUpdateProfileField`, `useSaveValues`, `usePhotoUpload`, `useBlock`, `useReport`: 프로필·가치관·사진, 차단·신고
- `useWorkEmail`, `useRequestWorkEmail`, `useVerifyWorkEmail`, `useRequestCompanyReview`, `useSocialProviders`, `useLinkProvider`, `useRecovery`: 인증
- `useChatRooms`, `useSendMessage`, `useLoadOlderMessages`: 대화 조회·전송·이전 기록, SSE 갱신과 메시지 중복 병합
- 관리자 `hooks`: 세션, 회원/신고/문항, 통계, 기업 인증, 매칭 설정

쿼리 키는 `member`, `admin`, `public` 영역을 구분하며 회원 데이터에는 회원 ID를 포함합니다.
로그아웃·401 응답에서는 해당 영역의 진행 중인 조회를 취소하고 캐시를 제거합니다.
조회는 기본 30초 동안 캐시를 사용하고, 4xx는 자동 재시도하지 않습니다. 변경 요청도 자동 재시도하지 않습니다.
세션은 `sessionQuery`, 추천과 연결은 계정별 `memberSnapshotQuery`에서 관리합니다.
화면은 `useSessionUser`, `useMemberId`, `useRecommendations`, `useConnections`, `usePerson`으로 필요한 데이터만 구독합니다.
Zustand는 둘러보기 데이터, 온보딩 초안과 단계, 추천 카드 위치, 채팅 읽음 상태를 관리합니다.
채팅 목록과 상세는 회원·상대별 React Query 캐시를 공유합니다. SSE 알림은 해당 대화의 최신 조회만 무효화합니다.
이전 기록은 커서별로 조회해 메시지 ID로 병합합니다. 읽음 시각은 `src/pages/chat/stores/useChatReadStore.ts`에서 회원·상대별로 관리합니다.
API 함수는 서버 요청만 정의합니다. 프로필 기본값·필드 정리는 `useSaveProfile`, `useUpdateProfileField`, 사진 검증·리사이즈·JPEG 변환·FormData 생성은 `src/lib/preparePhotoUpload.ts`에서 처리합니다.
Axios 인터셉터는 공통 통신 검증을 담당하고, 조회 주기와 캐시 갱신은 훅에서 관리합니다.

`@lukemorales/query-key-factory`의 `createQueryKeys`, `createMutationKeys`, `mergeQueryKeys`로
`src/lib/query-keys.ts`의 `queryKeys`와 `mutationKeys`를 생성합니다.
조회, 캐시 직접 갱신, 무효화, 세션 종료 처리 모두 같은 정의를 사용하며 키 배열을 직접 만들지 않습니다.
회원 ID·관리자 계정·통계 기간·채팅 상대·페이지 커서는 키 팩토리의 인자로 전달합니다.
`_def`는 영역 전체, `account(...).queryKey`는 계정 전체,
`account(...)._ctx.messages(...).queryKey`는 해당 대화의 모든 페이지에 사용합니다.

```ts
import { queryKeys } from '@/lib/query-keys';

queryKey: queryKeys.member.account(owner)._ctx.workEmail.queryKey;
await client.invalidateQueries({
  queryKey: queryKeys.member.account(owner).queryKey,
});
```

## Tailwind 클래스 자동 수정

`eslint.config.js`에서 `eslint-plugin-better-tailwindcss`의
`enforce-canonical-classes` 규칙을 사용합니다. `src/style.css`의 Tailwind v4 테마를 기준으로
TSX의 `className`, `cn()`·`clsx()` 호출과 CSS의 `@apply`를 검사합니다.
예를 들어 `!mt-2`는 `mt-2!`, `h-[68px]`는 `h-17`, `aspect-[3/4]`는 `aspect-3/4`로 수정합니다.
Prettier는 기존처럼 클래스 정렬과 코드 포맷을 담당합니다.

```sh
cd frontend
npm run lint:fix
npm run lint
```

VS Code에서 권장 확장인 **ESLint**(`dbaeumer.vscode-eslint`)를 설치하면 파일 저장 시 자동 수정합니다.
저장 시 수정 설정은 저장소 루트를 열 때와 `frontend` 폴더를 열 때 모두 적용됩니다.
Tailwind IntelliSense의 `suggestCanonicalClasses`는 같은 내용을 중복 표시하지 않도록 끄고,
ESLint에서 해당 규칙을 오류로 검사합니다.
