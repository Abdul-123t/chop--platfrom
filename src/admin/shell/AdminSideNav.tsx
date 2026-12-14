import { NavItemBadge } from '../../components/ui/NavDrawer';
import { Link } from '../../router/Link';
import { ADMIN_SECTIONS, sectionHref, type AdminSection } from '../sections';
import type { NavBadges } from './navBadges';

interface AdminSideNavProps {
  active: AdminSection;
  badges: NavBadges;
}

export function AdminSideNav({ active, badges }: AdminSideNavProps) {
  return (
    <nav
      aria-label="Admin sections"
      className="hidden md:block w-52 shrink-0 sticky top-14 h-[calc(100dvh-3.5rem)] overflow-y-auto border-r border-[#0E0D0B]/10 dark:border-white/[0.08] p-2"
    >
      <ul className="space-y-0.5">
        {ADMIN_SECTIONS.map(({ value, label, icon: Icon }) => {
          const selected = value === active;
          return (
            <li key={value}>
              <Link
                to={sectionHref(value)}
                aria-current={selected ? 'page' : undefined}
                className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-semibold transition-colors ${
                  selected
                    ? 'bg-[#E8772E] text-[#0E0D0B]'
                    : 'text-[#574F45] dark:text-[#A89F92] hover:bg-[#0E0D0B]/[0.05] dark:hover:bg-white/[0.05] hover:text-[#0E0D0B] dark:hover:text-[#F7F1E8]'
                }`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                {label}
                <NavItemBadge count={badges[value]} />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
