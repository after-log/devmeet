import { queryKeys } from '@/lib/query-keys';
import { useQuery } from '@tanstack/react-query';
import { adminApi, adminDate } from '../api';

export const useAdminDirectory = (username: string, authenticated: boolean) =>
  useQuery({
    queryKey: queryKeys.admin.account(username)._ctx.directory.queryKey,
    enabled: authenticated,
    queryFn: async () => {
      const [members, reports, catalog] = await Promise.all([
        adminApi.members(),
        adminApi.reports(),
        adminApi.questions(),
      ]);
      return {
        members: members.map((member) => ({
          ...member,
          joined: adminDate(member.joined),
        })),
        reports: reports.map((report) => ({
          ...report,
          date: adminDate(report.date, true),
        })),
        questions: catalog.questions,
        categories: catalog.sections.map(({ id, label }) => ({ id, label })),
      };
    },
  });
