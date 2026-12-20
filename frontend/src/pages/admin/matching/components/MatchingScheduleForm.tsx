import PixelLoader from '@/components/pixel/PixelLoader';
import { useState } from 'react';
import { adminDate } from '../../api';
import { AdminButton } from '../../components/ui/AdminButton';
import { Panel } from '../../components/ui/Panel';

export default function MatchingScheduleForm({
  time,
  nextRefreshAt,
  isPending,
  error,
  saved,
  onSave,
}: {
  time: string;
  nextRefreshAt: string;
  isPending: boolean;
  error: string;
  saved: boolean;
  onSave: (time: string, onSaved: () => void) => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const value = draft ?? time;
  return (
    <Panel className="mb-6 p-5">
      <h2 className="text-base font-semibold">일일 추천 갱신</h2>
      <p className="mt-2! text-sm text-neutral-600">
        다음 갱신은 {adminDate(nextRefreshAt, true)} (한국 시간)입니다. 갱신 시
        추천과 좋아요 한도가 함께 초기화됩니다.
      </p>
      <form
        className="mt-4 flex flex-wrap items-end gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          if (!isPending && value && value !== time)
            onSave(value, () => setDraft(null));
        }}
      >
        <label className="text-sm font-medium">
          매일 갱신 시간 (한국 시간)
          <input
            type="time"
            required
            value={value}
            disabled={isPending}
            onChange={(event) => setDraft(event.target.value)}
            className="mt-1 block w-auto rounded-lg border border-neutral-200 bg-white p-2 text-neutral-900"
          />
        </label>
        <AdminButton
          type="submit"
          variant="primary"
          disabled={isPending || !value || value === time}
        >
          {isPending ? <PixelLoader label="저장 중" /> : '시간 저장'}
        </AdminButton>
      </form>
      {error && (
        <p role="alert" className="mt-3! text-sm text-red-800">
          {error}
        </p>
      )}
      {saved && value === time && (
        <p role="status" className="mt-3! text-sm text-emerald-800">
          갱신 시간을 저장했어요.
        </p>
      )}
    </Panel>
  );
}
