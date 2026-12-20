import { useEffect, useState } from 'react';

export const useAdminNotice = () => {
  const [notice, setNotice] = useState('');
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(''), 4000);
    return () => window.clearTimeout(timer);
  }, [notice]);
  return { notice, setNotice };
};
