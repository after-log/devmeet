import { useSessionUser } from '@/hooks/queries/session/useSessionUser';
import { useDemoStore } from '@/stores/demo';
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import SocialButtons from '@/components/SocialButtons';

const SocialContent = () => {
  const user = useSessionUser();
  const demo = useDemoStore((s) => s.demo);
  return (
    <>
      <DialogTitle>개발자 인증</DialogTitle>
      <DialogDescription>
        GitHub 인증으로 본인 소유의 계정인지 확인해요. 개발 경력이나 재직 여부를
        증명하지는 않아요.
      </DialogDescription>
      {demo ? (
        <p className="muted">
          GitHub 인증은 둘러보기를 종료하고 카카오로 로그인한 뒤 이용해 주세요.
        </p>
      ) : user?.verification?.github ? (
        <p className="text-sm text-point" role="status">
          GitHub 인증 완료
        </p>
      ) : user ? (
        <SocialButtons link />
      ) : (
        <p className="muted">
          카카오로 로그인한 뒤 GitHub 인증을 진행해 주세요.
        </p>
      )}
    </>
  );
};

const SocialDialog = () => (
  <Dialog>
    <DialogTrigger className="underline underline-offset-2">
      카카오 로그인 안내
    </DialogTrigger>
    <DialogContent>
      <SocialContent />
    </DialogContent>
  </Dialog>
);
export default SocialDialog;
