import { LogOut, Menu, Moon, Sun } from 'lucide-react';
import type { ThemeMode } from '../../types';
import type { LiveStatus } from '../../hooks/useLiveEvents';
import { confirmSignOut } from '../navigation';
import { ADMIN_SECTIONS, type AdminSection } from '../sections';
import { LiveIndicator } from '../../components/ui/LiveIndicator';
import { Wordmark } from '../../components/ui/Wordmark';

interface AdminHeaderProps {
  section: AdminSection;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onLogout: () => void;
  onOpenMenu: () => void;
  liveStatus: LiveStatus;
}

const iconBase =
  'items-center justify-center w-8 h-8 rounded-full border border-[#0E0D0B]/12 dark:border-white/12 text-[#574F45] dark:text-[#A89F92] hover:text-[#E8772E] hover:border-[#E8772E] transition-colors cursor-pointer';

const iconButton = `inline-flex ${iconBase}`;

export function AdminHeader({ section, theme, onToggleTheme, onLogout, onOpenMenu, liveStatus }: AdminHeaderProps) {
  const current = ADMIN_SECTIONS.find((item) => item.value === section);

  return (
    <header className="sticky top-0 z-30 bg-[#F7F1E8]/90 dark:bg-[#0E0D0B]/90 backdrop-blur-xl border-b border-[#0E0D0B]/10 dark:border-white/[0.08]">
      <div className="px-4 h-14 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button type="button" onClick={onOpenMenu} className={`${iconButton} md:hidden`} aria-label="Open menu">
            <Menu className="w-4 h-4" />
          </button>
          <Wordmark suffix="Admin" />
          {current && (
            <span className="md:hidden text-[13px] font-semibold text-[#574F45] dark:text-[#A89F92] truncate">
              {current.label}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <LiveIndicator status={liveStatus} className="hidden md:inline-flex" />
          <button
            type="button"
            onClick={onToggleTheme}
            className={iconButton}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => confirmSignOut(onLogout)}
            className={`${iconBase} hidden md:inline-flex`}
            aria-label="Sign out"
            title="Sign out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
