import PixelLoader from '@/components/pixel/PixelLoader';
import AdminPhoto from '../components/AdminPhoto';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight, Flag, ShieldCheck } from 'lucide-react';
import { useAdmin } from '../hooks/useAdmin';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/table/EmptyState';
import { Panel } from '../components/ui/Panel';
import OverviewStats from './components/OverviewStats';
import { lazy, Suspense } from 'react';

const UserStatistics = lazy(() => import('./components/UserStatistics'));

export default function AdminOverviewPage() {
  const { members, reports, openReview, openReport } = useAdmin();
  const pending = members.filter((m) => m.review === 'PENDING');
  const openReports = reports.filter((r) => r.status === 'OPEN');
  return (
    <>
      <Suspense
        fallback={
          <p className="mb-6 text-sm text-neutral-600">
            <PixelLoader label="통계 화면을 불러오는 중" />
          </p>
        }
      >
        <UserStatistics />
      </Suspense>
      <OverviewStats />
      <div className="my-6.25 flex items-center gap-4.5 rounded-[11px] border border-[#e5e5e5] bg-neutral-100 p-6 max-[900px]:flex-wrap max-[900px]:gap-3 max-[900px]:p-4.75">
        <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-[#e5e5e5] text-neutral-600">
          <ShieldCheck size={26} />
        </div>
        <div className="max-sm:flex-1">
          <h3 className="text-sm font-semibold text-neutral-700 max-xl:text-sm max-sm:leading-relaxed">
            {pending.length
              ? `${pending.length}명의 프로필이 첫 만남을 기다리고 있어요`
              : '대기 중인 프로필 검수를 모두 마쳤어요'}
          </h3>
          <p className="mt-1! text-[13px] text-neutral-600 max-sm:text-[12px]">
            사진을 확인하고 회원들의 새로운 연결을 도와주세요.
          </p>
        </div>
        <Link
          className="ml-auto inline-flex min-h-10.25 items-center justify-center gap-2 rounded-lg border border-[#262626] bg-[#262626] px-3.75 py-2.5 text-sm font-medium whitespace-nowrap text-white hover:bg-[#404040] max-[900px]:ml-15"
          to="/admin/profiles"
        >
          프로필 검수하기 <ArrowRight size={16} />
        </Link>
      </div>
      <div className="grid grid-cols-[1.1fr_1fr] gap-5.75 max-[900px]:grid-cols-1 max-xl:gap-3.75">
        <Panel>
          <div className="flex items-center justify-between border-b border-[#f5f5f5] px-5.75 py-5.25">
            <h2 className="text-[14px] font-semibold">
              최근 검수 대기{' '}
              <span className="ml-1.75 text-[13px] text-neutral-600">
                {pending.length}
              </span>
            </h2>
            <Link
              className="flex items-center gap-0.75 text-[12px] text-neutral-600"
              to="/admin/profiles"
            >
              전체 보기 <ChevronRight size={15} />
            </Link>
          </div>
          {pending.slice(0, 4).map((m) => (
            <button
              className="flex w-full items-center gap-3 border-0 border-b border-[#f5f5f5] bg-white px-5.75 py-4.25 text-left hover:bg-[#fafafa]"
              key={m.id}
              onClick={() => openReview(m)}
            >
              <AdminPhoto
                className="h-11.25 w-10.5 rounded-lg object-cover"
                src={m.photos[0]}
                alt=""
              />
              <div className="flex-1">
                <strong className="block text-sm font-medium">{m.name}</strong>
                <small className="mt-1 block text-[12px] text-neutral-600">
                  {m.role} · {m.age}세
                </small>
              </div>
              <Badge status={m.review} />
              <ChevronRight size={16} className="ml-0.5 text-neutral-600" />
            </button>
          ))}
          {!pending.length && <EmptyState />}
        </Panel>
        <Panel>
          <div className="flex items-center justify-between border-b border-[#f5f5f5] px-5.75 py-5.25">
            <h2 className="text-[14px] font-semibold">
              확인이 필요한 신고{' '}
              <span className="ml-1.75 text-[13px] text-neutral-600">
                {openReports.length}
              </span>
            </h2>
            <Link
              className="flex items-center gap-0.75 text-[12px] text-neutral-600"
              to="/admin/members?tab=reports"
            >
              전체 보기 <ChevronRight size={15} />
            </Link>
          </div>
          {openReports.map((r) => (
            <button
              className="flex w-full items-center gap-3 border-0 border-b border-[#f5f5f5] bg-white px-5.75 py-5.5 text-left hover:bg-[#fafafa]"
              key={r.id}
              onClick={() => openReport(r)}
            >
              <span className="grid size-8.75 place-items-center rounded-xl bg-[#f5f5f5] text-neutral-600">
                <Flag size={17} />
              </span>
              <div className="flex-1">
                <strong className="block text-sm font-medium">
                  {r.reason}
                </strong>
                <small className="mt-1 block text-[12px] text-neutral-600">
                  {r.sender} → {r.target} · {r.date.slice(5, 10)}
                </small>
              </div>
              <Badge status="OPEN" />
            </button>
          ))}
          {!openReports.length && <EmptyState />}
          <div className="mx-5.75 my-4.25 flex items-center gap-1.75 text-[12px] text-neutral-600">
            <ShieldCheck size={15} /> 신고 내용은 검토 후 신중하게 처리해
            주세요.
          </div>
        </Panel>
      </div>
      <div className="mt-7 text-center text-[12px] text-neutral-600">
        작은 확인이 더 안전한 만남을 만듭니다.{' '}
        <span className="block font-mono text-[12px] leading-loose tracking-[0.7px] text-neutral-500">
          찌릿 관리
        </span>
      </div>
    </>
  );
}
