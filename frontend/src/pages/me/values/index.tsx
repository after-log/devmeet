import PixelLoader from '@/components/pixel/PixelLoader';
import { useDemoStore } from '@/stores/demo';
import { Link } from 'react-router-dom';
import { useValueCatalog } from '@/hooks/useValueCatalog';
import ValuesEditor from './components/ValuesEditor';

const ValuesPage = () => {
  const demo = useDemoStore((s) => s.demo);
  const catalog = useValueCatalog(demo);
  const total = catalog.sections.reduce(
    (sum, section) => sum + section.questions.length,
    0,
  );
  if (catalog.error && !total)
    return (
      <div role="alert">
        <p>{catalog.error}</p>
        <button className="btn" onClick={() => void catalog.refresh()}>
          다시 불러오기
        </button>
      </div>
    );
  if (catalog.isPending && !total)
    return (
      <p>
        <PixelLoader label="가치관 문항을 불러오는 중" />
      </p>
    );
  if (!total)
    return (
      <>
        <p>현재 활성화된 가치관 문항이 없어요.</p>
        <Link className="back" to="/me">
          내 프로필로 돌아가기
        </Link>
      </>
    );
  return (
    <>
      {catalog.error && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-danger p-3 text-xs text-danger"
        >
          {catalog.error}
          <button
            className="ml-2 underline"
            onClick={() => void catalog.refresh()}
          >
            다시 불러오기
          </button>
        </div>
      )}
      <ValuesEditor sections={catalog.sections} />
    </>
  );
};

export default ValuesPage;
