import { useSessionUser } from '@/hooks/queries/session/useSessionUser';
import { useDemoStore } from '@/stores/demo';
import type { ReactNode } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from '@/components/layout/AppLayout';
import WelcomePage from './pages/welcome';
import ApplyPage from './pages/apply';
import AuthPage from './pages/auth';
import RecoveryPage from './pages/auth/verify';
import OnboardingPage from './pages/onboarding';
import TodayPage from './pages/today';
import PersonPage from './pages/people/detail';
import MatchPage from './pages/match/detail';
import LikesPage from './pages/likes';
import LikeDetailPage from './pages/likes/detail';
import ChatsPage from './pages/chat';
import ChatPage from './pages/chat/detail';
import MePage from './pages/me';
import ProfileEditPage from './pages/me/edit';
import ProfileFieldPage from './pages/me/edit/field';
import VerificationPage from './pages/me/verification';
import CompanyVerificationPage from './pages/me/verification/company';
import GithubVerificationPage from './pages/me/verification/github';
import ValuesPage from './pages/me/values';
import AdminDashboard from './pages/admin';
import NotFoundPage from './pages/not-found';

/** 프로필을 만든 회원 또는 둘러보기 중일 때만 들어갈 수 있는 화면 */
const Member = ({ children }: { children: ReactNode }) => {
  const user = useSessionUser();
  const demo = useDemoStore((s) => s.demo);
  if (demo) return children;
  if (!user) return <Navigate to="/" replace />;
  if (!user.profile) return <Navigate to="/onboarding" replace />;
  return children;
};

const App = () => (
  <Routes>
    <Route path="admin/*" element={<AdminDashboard />} />
    <Route element={<AppLayout />}>
      <Route index element={<WelcomePage />} />
      <Route path="apply" element={<ApplyPage />} />
      <Route path="auth/:mode" element={<AuthPage />} />
      <Route
        path="auth/forgot"
        element={<Navigate to="/auth/login" replace />}
      />
      <Route
        path="auth/reset"
        element={<Navigate to="/auth/login" replace />}
      />
      <Route path="auth/verify" element={<RecoveryPage />} />
      <Route path="onboarding" element={<OnboardingPage />} />
      <Route
        path="today"
        element={
          <Member>
            <TodayPage />
          </Member>
        }
      />
      <Route
        path="people/:id"
        element={
          <Member>
            <PersonPage />
          </Member>
        }
      />
      <Route
        path="match/:id"
        element={
          <Member>
            <MatchPage />
          </Member>
        }
      />
      <Route
        path="likes"
        element={
          <Member>
            <LikesPage />
          </Member>
        }
      />
      <Route
        path="likes/:profileId"
        element={
          <Member>
            <LikeDetailPage />
          </Member>
        }
      />
      <Route
        path="chat"
        element={
          <Member>
            <ChatsPage />
          </Member>
        }
      />
      <Route
        path="chat/:profileId"
        element={
          <Member>
            <ChatPage />
          </Member>
        }
      />
      <Route
        path="me"
        element={
          <Member>
            <MePage />
          </Member>
        }
      />
      <Route
        path="me/edit"
        element={
          <Member>
            <ProfileEditPage />
          </Member>
        }
      />
      <Route
        path="me/edit/:field"
        element={
          <Member>
            <ProfileFieldPage />
          </Member>
        }
      />
      <Route
        path="me/verification"
        element={
          <Member>
            <VerificationPage />
          </Member>
        }
      />
      <Route
        path="me/verification/company"
        element={
          <Member>
            <CompanyVerificationPage />
          </Member>
        }
      />
      <Route
        path="me/verification/github"
        element={
          <Member>
            <GithubVerificationPage />
          </Member>
        }
      />
      <Route
        path="me/values"
        element={
          <Member>
            <ValuesPage />
          </Member>
        }
      />
      {/* 예전 주소 호환 */}
      <Route
        path="me/work-email"
        element={<Navigate to="/me/verification/company" replace />}
      />
      <Route path="discover" element={<Navigate to="/today" replace />} />
      <Route path="signup" element={<Navigate to="/" replace />} />
      <Route path="*" element={<NotFoundPage />} />
    </Route>
  </Routes>
);
export default App;
