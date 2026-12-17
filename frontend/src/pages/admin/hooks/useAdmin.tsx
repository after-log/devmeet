import { createContext, useContext, type ReactNode } from 'react';
import { useAdminState } from './useAdminState';

const AdminContext = createContext<ReturnType<typeof useAdminState> | null>(
  null,
);
export function AdminProvider({ children }: { children: ReactNode }) {
  const value = useAdminState();
  return (
    <AdminContext.Provider value={value}>{children}</AdminContext.Provider>
  );
}
export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (!context)
    throw new Error('관리자 화면은 AdminProvider 안에서 사용해야 합니다.');
  return context;
};
