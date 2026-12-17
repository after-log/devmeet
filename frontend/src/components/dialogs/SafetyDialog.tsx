import { useBlock } from '@/hooks/queries/safety/useBlock';
import { useDemoStore } from '@/stores/demo';
import { useState, type ReactElement } from 'react';
import ReportForm from './ReportForm';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';

const SafetyMenu = ({
  id,
  close,
  onReport,
}: {
  id: string;
  close: () => void;
  onReport: () => void;
}) => {
  const { mutateAsync: changeBlock } = useBlock();
  const navigate = useNavigate();
  const block = async () => {
    try {
      const { demo, demoBlock } = useDemoStore.getState();
      if (demo) demoBlock(id);
      else {
        await changeBlock({ id });
      }
      close();
      navigate('/chat');
      toast('차단했어요. 추천과 대화 목록에서 서로 보이지 않아요.');
    } catch (err) {
      toast((err as Error).message);
    }
  };
  return (
    <>
      <DialogTitle>대화 · 프로필 관리</DialogTitle>
      <DialogDescription>
        개인 연락처와 금융 정보는 신중하게 공유해 주세요.
      </DialogDescription>
      <button className="btn secondary full" onClick={onReport}>
        신고하기
      </button>
      <button className="btn secondary mt-2.5 w-full" onClick={block}>
        차단하기
      </button>
      <p className="footnote">
        차단하면 추천과 대화 목록에서 서로 보이지 않아요.
      </p>
    </>
  );
};

const SafetyDialog = ({
  id,
  children,
}: {
  id: string;
  children: ReactElement;
}) => {
  const [view, setView] = useState<'menu' | 'report' | null>(null);
  const close = () => setView(null);
  return (
    <Dialog
      open={view !== null}
      onOpenChange={(open) => setView(open ? 'menu' : null)}
    >
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        {view === 'report' ? (
          <ReportForm id={id} close={close} />
        ) : (
          <SafetyMenu
            id={id}
            close={close}
            onReport={() => setView('report')}
          />
        )}
      </DialogContent>
    </Dialog>
  );
};
export default SafetyDialog;
