import { useAdminDirectory } from './useAdminDirectory';
import { useAdminAction } from './useAdminAction';
import { useAdminDialogs } from './useAdminDialogs';
import { useAdminLogout } from './useAdminLogout';
import { useAdminNotice } from './useAdminNotice';
import { useInvalidateAdminData } from './useInvalidateAdminData';

export const useAdminState = (username: string) => {
  const directory = useAdminDirectory(username);
  const refresh = useInvalidateAdminData();
  const dialogs = useAdminDialogs();
  const { notice, setNotice } = useAdminNotice();
  const logout = useAdminLogout();
  const action = useAdminAction((message) => {
    dialogs.closeDialog();
    setNotice(message);
  });
  const isPending = action.isPending || logout.isPending;

  return {
    username,
    members: directory.data?.members ?? [],
    reports: directory.data?.reports ?? [],
    questions: directory.data?.questions ?? [],
    categories: directory.data?.categories ?? [],
    loading: directory.isFetching,
    isPending,
    notice,
    error: (action.error ?? logout.error ?? directory.error)?.message ?? '',
    refresh: () => {
      if (action.error) action.reset();
      if (logout.error) logout.reset();
      return refresh();
    },
    logout: () => {
      if (!isPending) logout.mutate();
    },
    ...action.actions,
    ...dialogs,
    closeDialog: () => {
      if (isPending) return;
      action.reset();
      dialogs.closeDialog();
    },
  };
};
