import { useDemoStore } from '@/stores/demo';
import { toast } from 'sonner';
import { DialogTitle } from '@/components/ui/dialog';
import {
  useSafetyMutations,
  useBlockedPeople,
} from '@/hooks/queries/useSafety';

const BlockedContent = () => {
  const demo = useDemoStore((s) => s.demo);
  const safety = useSafetyMutations();
  const blocked = useBlockedPeople();
  const people = demo
    ? []
    : (blocked.data?.people ?? (blocked.isPending ? null : []));

  const unblock = async (id: string) => {
    try {
      await safety.block(id, true);
      toast('차단을 해제했어요.');
    } catch (err) {
      toast((err as Error).message);
    }
  };
  return (
    <>
      <DialogTitle>차단한 프로필</DialogTitle>
      {blocked.error && (
        <p role="alert" className="text-danger">
          {blocked.error.message}
        </p>
      )}
      {people === null ? (
        <p className="muted">불러오는 중…</p>
      ) : people.length ? (
        people.map((p) => (
          <div className="settings-row items-center" key={p.id}>
            {p.name}, {p.age}
            <button className="tag" onClick={() => unblock(p.id)}>
              차단 해제
            </button>
          </div>
        ))
      ) : (
        <p className="muted">차단한 프로필이 없어요.</p>
      )}
    </>
  );
};

export default BlockedContent;
