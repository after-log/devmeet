import { useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAdmin } from '../hooks/useAdmin';
import { AdminButton } from '../components/ui/AdminButton';
import { Panel } from '../components/ui/Panel';
import { StatusTabs } from '../components/table/StatusTabs';
import { Tabs } from '../components/table/Tabs';
import { Toolbar } from '../components/table/Toolbar';
import MockMembersDialog from './dialogs/MockMembersDialog';
import MembersTable from './components/MembersTable';
import ReportsTable from './components/ReportsTable';

function MemberRecords({ isReports }: { isReports: boolean }) {
  const { members, reports, openMember, openReport } = useAdmin();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('ALL');
  const [showMockMembers, setShowMockMembers] = useState(false);
  const mockMembersButton = useRef<HTMLButtonElement>(null);
  const options = isReports
    ? [
        { value: 'ALL', label: '전체', count: reports.length },
        ...['OPEN', 'VALID', 'DISMISSED'].map((value) => ({
          value,
          label: (
            { OPEN: '미처리', VALID: '처리 완료', DISMISSED: '기각' } as Record<
              string,
              string
            >
          )[value],
          count: reports.filter((report) => report.status === value).length,
        })),
      ]
    : [
        { value: 'ALL', label: '전체', count: members.length },
        {
          value: 'NORMAL',
          label: '정상',
          count: members.filter((member) => !member.suspended).length,
        },
        {
          value: 'SUSPENDED',
          label: '이용 제한',
          count: members.filter((member) => member.suspended).length,
        },
      ];
  return (
    <>
      <Toolbar
        inset
        search={search}
        onSearch={setSearch}
        placeholder={
          isReports
            ? '신고자, 대상 회원 또는 신고 사유 검색'
            : '이름, 이메일 또는 회원 ID 검색'
        }
      >
        <StatusTabs options={options} value={status} onChange={setStatus} />
        {!isReports && (
          <AdminButton
            ref={mockMembersButton}
            onClick={() => setShowMockMembers(true)}
          >
            테스트 계정 관리
          </AdminButton>
        )}
      </Toolbar>
      {isReports ? (
        <ReportsTable
          reports={reports}
          onDetail={openReport}
          search={search}
          status={status}
        />
      ) : (
        <MembersTable
          members={members}
          onDetail={openMember}
          search={search}
          status={status}
        />
      )}
      {showMockMembers && (
        <MockMembersDialog
          close={() => setShowMockMembers(false)}
          restoreFocus={() => mockMembersButton.current?.focus()}
        />
      )}
    </>
  );
}
export default function AdminMembersPage() {
  const { members, reports } = useAdmin();
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'reports' ? 'reports' : 'members';
  return (
    <>
      <Panel>
        <Tabs
          inset
          options={[
            { value: 'members', label: '가입 유저', count: members.length },
            { value: 'reports', label: '신고 내역', count: reports.length },
          ]}
          value={tab}
          onChange={(value) =>
            setParams(value === 'reports' ? { tab: 'reports' } : {})
          }
        />
        <MemberRecords key={tab} isReports={tab === 'reports'} />
      </Panel>
    </>
  );
}
