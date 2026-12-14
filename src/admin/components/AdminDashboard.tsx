import { useCallback, useMemo, useState } from 'react';
import { useTheme } from '../../hooks/useTheme';
import { useLiveEvents } from '../../hooks/useLiveEvents';
import { useLocation } from '../../router/navigation';
import { AdminContext } from '../context/AdminContext';
import { useTopicVersions } from '../hooks/useTopicVersions';
import { sectionFromPath } from '../sections';
import { AdminSideNav } from '../shell/AdminSideNav';
import { SectionOutlet } from '../shell/SectionOutlet';
import { navBadges } from '../shell/navBadges';
import { useOverviewQuery } from '../shell/useOverviewQuery';
import { AdminHeader } from './AdminHeader';
import { AdminSidebar } from './AdminSidebar';

interface AdminDashboardProps {
  token: string;
  onLogout: () => void;
}

export function AdminDashboard({ token, onLogout }: AdminDashboardProps) {
  const { theme, toggleTheme } = useTheme();
  const { path } = useLocation();
  const section = sectionFromPath(path);
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const { versions, handleEvent } = useTopicVersions();
  const liveStatus = useLiveEvents('/api/admin/events', token, handleEvent, onLogout);
  const context = useMemo(() => ({ token, onUnauthorized: onLogout, versions }), [token, onLogout, versions]);

  return (
    <AdminContext.Provider value={context}>
      <DashboardBody
        section={section}
        theme={theme}
        onToggleTheme={toggleTheme}
        onLogout={onLogout}
        menuOpen={menuOpen}
        onOpenMenu={() => setMenuOpen(true)}
        onCloseMenu={closeMenu}
        liveStatus={liveStatus}
      />
    </AdminContext.Provider>
  );
}

type BodyProps = {
  section: ReturnType<typeof sectionFromPath>;
  theme: ReturnType<typeof useTheme>['theme'];
  onToggleTheme: () => void;
  onLogout: () => void;
  menuOpen: boolean;
  onOpenMenu: () => void;
  onCloseMenu: () => void;
  liveStatus: ReturnType<typeof useLiveEvents>;
};

function DashboardBody({ section, theme, onToggleTheme, onLogout, menuOpen, onOpenMenu, onCloseMenu, liveStatus }: BodyProps) {
  const overview = useOverviewQuery();
  const badges = navBadges(overview.data);

  return (
    <>
      <AdminHeader
        section={section}
        theme={theme}
        onToggleTheme={onToggleTheme}
        onLogout={onLogout}
        onOpenMenu={onOpenMenu}
        liveStatus={liveStatus}
      />
      <AdminSidebar
        open={menuOpen}
        onClose={onCloseMenu}
        active={section}
        badges={badges}
        liveStatus={liveStatus}
        onLogout={onLogout}
      />
      <div className="flex">
        <AdminSideNav active={section} badges={badges} />
        <main className="flex-1 min-w-0 px-3 sm:px-4 py-4">
          <div className="max-w-[1200px] mx-auto space-y-3">
            <SectionOutlet section={section} overview={overview} />
          </div>
        </main>
      </div>
    </>
  );
}
