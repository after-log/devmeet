import { Navigate, Route, Routes } from 'react-router-dom';
import { AdminProvider } from './context/AdminProvider';
import { useAdminSession } from './hooks/useAdminSession';
import { AdminSurface } from './components/ui/AdminSurface';
import PixelLoader from '@/components/pixel/PixelLoader';
import AdminLayout from './components/AdminLayout';
import AdminLoginPage from './login';
import AdminMembersPage from './members';
import AdminOverviewPage from './overview';
import AdminProfilesPage from './profiles';
import AdminValuesPage from './values';
import AdminMatchingPage from './matching';
import AdminCompanyEmailsPage from './companies';
import AdminApplicationsPage from './applications';

export default function AdminDashboard() {
  const session = useAdminSession();
  if (session.isPending)
    return (
      <AdminSurface className="grid min-h-dvh place-items-center bg-white">
        <PixelLoader label="관리자 세션 확인 중" />
      </AdminSurface>
    );
  if (!session.data?.authenticated)
    return (
      <Routes>
        <Route
          path="login"
          element={
            <AdminLoginPage
              sessionError={session.error?.message}
              onRetry={() => void session.refetch()}
            />
          }
        />
        <Route path="*" element={<Navigate to="/admin/login" replace />} />
      </Routes>
    );
  const { username } = session.data;
  return (
    <AdminProvider key={username} username={username}>
      <Routes>
        <Route
          element={
            <AdminLayout
              sessionError={session.error?.message}
              onRetry={() => void session.refetch()}
            />
          }
        >
          <Route index element={<AdminOverviewPage />} />
          <Route path="applications" element={<AdminApplicationsPage />} />
          <Route path="profiles" element={<AdminProfilesPage />} />
          <Route path="members" element={<AdminMembersPage />} />
          <Route path="companies" element={<AdminCompanyEmailsPage />} />
          <Route path="matching" element={<AdminMatchingPage />} />
          <Route path="values" element={<AdminValuesPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </AdminProvider>
  );
}
