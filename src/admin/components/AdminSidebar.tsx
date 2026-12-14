import { LiveIndicator } from '../../components/ui/LiveIndicator';
import { NavDrawer } from '../../components/ui/NavDrawer';
import { SignOutButton } from '../../components/ui/SignOutButton';
import type { LiveStatus } from '../../hooks/useLiveEvents';
import { navigate } from '../../router/navigation';
import { confirmSignOut } from '../navigation';
import { ADMIN_SECTIONS, sectionHref, type AdminSection } from '../sections';
import type { NavBadges } from '../shell/navBadges';

interface AdminSidebarProps {
  open: boolean;
  onClose: () => void;
  active: AdminSection;
  badges: NavBadges;
  liveStatus: LiveStatus;
  onLogout: () => void;
}

export function AdminSidebar({ open, onClose, active, badges, liveStatus, onLogout }: AdminSidebarProps) {
  return (
    <NavDrawer
      open={open}
      onClose={onClose}
      title="Admin sections"
      items={ADMIN_SECTIONS.map((item) => ({ ...item, badge: badges[item.value] }))}
      active={active}
      onSelect={(section) => navigate(sectionHref(section))}
      footer={
        <div className="flex items-center justify-between gap-2">
          <LiveIndicator status={liveStatus} className="inline-flex" />
          <SignOutButton onClick={() => confirmSignOut(onLogout)} />
        </div>
      }
    />
  );
}
