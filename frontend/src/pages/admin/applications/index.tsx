import type { ColumnDef } from '@tanstack/react-table';
import PixelLoader from '@/components/pixel/PixelLoader';
import { queryKeys } from '@/lib/query-keys';
import { adminApi, adminDate, type LaunchApplication } from '../api';
import AdminDataTable from '../components/AdminDataTable';
import { Panel } from '../components/ui/Panel';
import { useAdmin } from '../hooks/useAdmin';
import { useAdminQuery } from '../hooks/useAdminQuery';

const columns: ColumnDef<LaunchApplication>[] = [
  { accessorKey: 'nickname', header: '닉네임' },
  { accessorKey: 'age', header: '만 나이' },
  { accessorKey: 'contactEmail', header: '안내 이메일' },
  {
    accessorKey: 'submittedAt',
    header: '접수 일시',
    cell: ({ row }) => adminDate(row.original.submittedAt, true),
  },
];

export default function AdminApplicationsPage() {
  const { username } = useAdmin();
  const applications = useAdminQuery(username, {
    queryKey:
      queryKeys.admin.account(username)._ctx.launchApplications.queryKey,
    queryFn: adminApi.launchApplications,
  });

  return (
    <>
      <div className="mb-6">
        <h1 className="text-xl font-semibold">이용 신청</h1>
      </div>
      {applications.isPending && <PixelLoader label="신청 목록 불러오는 중" />}
      {applications.error && (
        <p className="mb-4 text-sm text-red-700" role="alert">
          {applications.error.message}
        </p>
      )}
      {applications.data && (
        <Panel className="pt-4">
          <AdminDataTable
            data={applications.data}
            columns={columns}
            search=""
            columnFilters={[]}
            caption="접수 목록"
          />
        </Panel>
      )}
    </>
  );
}
