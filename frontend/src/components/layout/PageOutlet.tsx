import { Suspense } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import ErrorBoundary from '@/components/ErrorBoundary';
import PixelLoader from '@/components/pixel/PixelLoader';

const PageOutlet = () => {
  const { pathname } = useLocation();

  return (
    <ErrorBoundary key={pathname}>
      <Suspense fallback={<PixelLoader label="화면을 불러오는 중" />}>
        <Outlet />
      </Suspense>
    </ErrorBoundary>
  );
};

export default PageOutlet;
