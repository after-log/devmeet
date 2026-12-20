import { useContext } from 'react';
import { AdminContext } from '../context/AdminContext';

export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (!context)
    throw new Error('관리자 화면은 AdminProvider 안에서 사용해야 합니다.');
  return context;
};
