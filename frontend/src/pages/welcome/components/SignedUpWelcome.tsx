import { useNavigate } from 'react-router-dom';
import { useLogout } from '@/hooks/queries/session/useLogout';
import PageScene from '@/components/pixel/PageScene';
import PixelLoader from '@/components/pixel/PixelLoader';
import WelcomeFooter from './WelcomeFooter';

const SignedUpWelcome = () => {
  const navigate = useNavigate();
  const { mutate: logout, isPending, error } = useLogout();
  return (
    <>
      <h2 className="onboard-hero">
        프로필을
        <br />
        완성해 주세요.
      </h2>
      <p className="onboard-lead">
        어떤 데이트를 좋아하는지 알려 주세요.
        <br />잘 맞는 분을 찾는 데 도움이 돼요.
      </p>
      <PageScene name="welcome" className="mt-6" />
      <ul className="checks">
        <li>
          <b>01</b>매일 세 명씩 새로 소개해 드려요
        </li>
        <li>
          <b>02</b>연락과 데이트 빈도가 비슷한 분부터 소개해요
        </li>
        <li>
          <b>03</b>서로 좋아요를 보내면 채팅이 열려요
        </li>
      </ul>
      <div className="mt-4 space-y-2">
        <button
          type="button"
          className="btn full"
          onClick={() => navigate('/onboarding')}
        >
          프로필 이어서 만들기
        </button>
        <button
          type="button"
          className="btn secondary full"
          disabled={isPending}
          onClick={() => logout()}
        >
          {isPending ? <PixelLoader label="로그아웃 중" /> : '로그아웃'}
        </button>
      </div>
      {error && (
        <p role="alert" className="error">
          {error.message}
        </p>
      )}
      <WelcomeFooter />
    </>
  );
};
export default SignedUpWelcome;
