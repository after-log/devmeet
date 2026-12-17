import { Navigate, Route, Routes } from 'react-router-dom';
import { AdminProvider } from './hooks/useAdmin';
import AdminLayout from './components/AdminLayout';
import AdminLoginPage from './login';
import AdminMembersPage from './members';
import AdminOverviewPage from './overview';
import AdminProfilesPage from './profiles';
import AdminValuesPage from './values';
import AdminMatchingPage from './matching';
import AdminCompanyEmailsPage from './companies';

export default function AdminDashboard() {
  return (
    <AdminProvider>
      <Routes>
        <Route path="login" element={<AdminLoginPage />} />
        <Route element={<AdminLayout />}>
          <Route index element={<AdminOverviewPage />} />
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
