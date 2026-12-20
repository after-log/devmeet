import { Link, useNavigate } from 'react-router-dom';
import { useDemoStore } from '@/stores/demo';
import SocialDialog from './SocialDialog';

const secondaryAction =
  'inline-flex min-h-10 items-center rounded-sm text-xs text-fg-3 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-point';

const WelcomeFooter = ({
  localPasswordLogin = false,
}: {
  localPasswordLogin?: boolean;
}) => {
  const navigate = useNavigate();
  const startDemo = () => {
    useDemoStore.getState().startDemo();
    navigate('/today');
  };
  const demoButton = (
    <button
      type="button"
      className={localPasswordLogin ? secondaryAction : 'skip'}
      onClick={startDemo}
    >
      가입 없이 화면 둘러보기
    </button>
  );
  return (
    <>
      {localPasswordLogin ? (
        <div className="mt-3 flex flex-wrap justify-center gap-x-5">
          <Link className={secondaryAction} to="/auth/login">
            이메일로 로그인
          </Link>
          {demoButton}
        </div>
      ) : (
        demoButton
      )}
      <p className="footnote">
        만 19세 이상 이용 가능
        <br />
        <SocialDialog />
      </p>
    </>
  );
};
export default WelcomeFooter;
