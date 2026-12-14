import { KeyRound, Trash2 } from 'lucide-react';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { mutedText } from '../../../components/ui/styles';
import type { AdminUser } from '../../model/settings';
import { formatDateTime } from '../../utils/format';

interface AdminUserRowProps {
  admin: AdminUser;
  isSelf: boolean;
  onReset: (admin: AdminUser) => void;
  onRemove: (admin: AdminUser) => void;
}

export function AdminUserRow({ admin, isSelf, onReset, onRemove }: AdminUserRowProps) {
  return (
    <li className="flex flex-col sm:flex-row sm:items-center gap-x-3 gap-y-1.5 py-2">
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-1.5 text-[13px] font-semibold">
          <span className="[overflow-wrap:anywhere]">{admin.name || admin.email}</span>
          {isSelf && <Badge tone="orange">You</Badge>}
        </div>
        <div className={`text-[12px] ${mutedText}`}>
          {admin.name && <span className="[overflow-wrap:anywhere]">{admin.email} · </span>}
          {admin.lastLoginAt ? `Last login ${formatDateTime(admin.lastLoginAt)}` : 'Never signed in'}
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <Button variant="secondary" className="py-1 px-2.5 text-[12px]" icon={<KeyRound className="w-3.5 h-3.5" aria-hidden="true" />} onClick={() => onReset(admin)}>
          Reset password
        </Button>
        {!isSelf && (
          <Button variant="secondary" className="py-1 px-2.5 text-[12px]" icon={<Trash2 className="w-3.5 h-3.5" aria-hidden="true" />} onClick={() => onRemove(admin)}>
            Remove
          </Button>
        )}
      </div>
    </li>
  );
}
