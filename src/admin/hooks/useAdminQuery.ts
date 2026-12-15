import { useEffect, useRef } from 'react';
import { useTokenQuery } from '../../hooks/useTokenQuery';
import { useAdmin } from '../context/AdminContext';
import type { LiveTopic } from '../live';

type Loader<T> = (token: string, signal: AbortSignal) => Promise<T>;

export function useAdminQuery<T>(loader: Loader<T>, topic?: LiveTopic) {
  const { token, onUnauthorized, versions } = useAdmin();
  const query = useTokenQuery(token, loader, onUnauthorized);
  const version = topic ? versions[topic] : 0;
  const seen = useRef(version);
  const { reload } = query;

  useEffect(() => {
    if (seen.current === version) return;
    seen.current = version;
    reload();
  }, [version, reload]);

  return query;
}
