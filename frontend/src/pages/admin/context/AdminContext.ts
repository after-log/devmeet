import { createContext } from 'react';
import type { useAdminState } from '../hooks/useAdminState';

export const AdminContext = createContext<ReturnType<
  typeof useAdminState
> | null>(null);
