import { createContext, useContext } from 'react';
import { INITIAL_VERSIONS, type TopicVersions } from '../live';

export interface AdminContextValue {
  token: string;
  onUnauthorized: () => void;
  versions: TopicVersions;
}

export const AdminContext = createContext<AdminContextValue>({
  token: '',
  onUnauthorized: () => undefined,
  versions: INITIAL_VERSIONS,
});

export function useAdmin(): AdminContextValue {
  return useContext(AdminContext);
}
