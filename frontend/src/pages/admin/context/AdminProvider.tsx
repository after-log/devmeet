import type { ReactNode } from 'react';
import { useAdminState } from '../hooks/useAdminState';
import { AdminContext } from './AdminContext';

export const AdminProvider = ({
  username,
  children,
}: {
  username: string;
  children: ReactNode;
}) => {
  const value = useAdminState(username);
  return (
    <AdminContext.Provider value={value}>{children}</AdminContext.Provider>
  );
};
