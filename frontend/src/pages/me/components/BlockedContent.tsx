import PixelLoader from '@/components/pixel/PixelLoader';
import { useBlockedPeople } from '@/hooks/queries/safety/useBlockedPeople';
import { useBlock } from '@/hooks/queries/safety/useBlock';
import { useDemoStore } from '@/stores/demo';
import { toast } from 'sonner';
import { DialogTitle } from '@/components/ui/dialog';

const BlockedContent = () => {
  const demo = useDemoStore((s) => s.demo);
  const { mutateAsync: changeBlock } = useBlock();
  const blocked = useBlockedPeople();
  const people = demo
    ? []
    : (blocked.data?.people ?? (blocked.isPending ? null : []));

  const unblock = async (id: string) => {
    try {
      await changeBlock({ id, remove: true });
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
        <p className="muted">
          <PixelLoader label="불러오는 중" />
        </p>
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
        !blocked.error && <p className="muted">차단한 프로필이 없어요.</p>
      )}
    </>
  );
};

export default BlockedContent;
