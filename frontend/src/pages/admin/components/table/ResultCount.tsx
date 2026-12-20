export function ResultCount({
  total,
  allTotal = total,
}: {
  total: number;
  allTotal?: number;
}) {
  return (
    <p
      className="text-[13px] text-neutral-500"
      aria-live="polite"
      aria-atomic="true"
    >
      총{' '}
      <strong className="font-semibold text-neutral-800">
        {total.toLocaleString('ko-KR')}
      </strong>
      건
      {allTotal !== total && (
        <span className="ml-1.5 text-neutral-500">
          (전체 {allTotal.toLocaleString('ko-KR')}건)
        </span>
      )}
    </p>
  );
}
