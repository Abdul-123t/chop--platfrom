import { useAuthorizedAction } from '../../hooks/useAuthorizedAction';
import { useAdmin } from '../context/AdminContext';

export function useAdminAction() {
  const { token, onUnauthorized } = useAdmin();
  const action = useAuthorizedAction(onUnauthorized);
  return { ...action, token };
}
