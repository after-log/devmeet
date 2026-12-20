import { Navigate } from 'react-router-dom';
import { useSessionUser } from '@/hooks/queries/session/useSessionUser';
import IntroSlides from './components/IntroSlides';
import SignedUpWelcome from './components/SignedUpWelcome';

const WelcomePage = () => {
  const user = useSessionUser();
  if (user?.profile) return <Navigate to="/today" replace />;
  // 로그인했지만 프로필이 없는 회원은 소개 없이 바로 이어서 만들기 화면을 본다
  return user ? <SignedUpWelcome /> : <IntroSlides />;
};

export default WelcomePage;
