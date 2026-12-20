import { useState } from 'react';
import type { Member, Report } from '../types';

type AdminDialog =
  | { type: 'profile'; member: Member }
  | { type: 'member'; member: Member }
  | { type: 'report'; report: Report }
  | { type: 'question' }
  | null;

export const useAdminDialogs = () => {
  const [dialog, setDialog] = useState<AdminDialog>(null);
  return {
    dialog,
    closeDialog: () => setDialog(null),
    openReview: (member: Member) => {
      if (member.hasProfile) setDialog({ type: 'profile', member });
    },
    openMember: (member: Member) => setDialog({ type: 'member', member }),
    openReport: (report: Report) => setDialog({ type: 'report', report }),
    openQuestion: () => setDialog({ type: 'question' }),
  };
};
