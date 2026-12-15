import { ChevronRight, PartyPopper } from 'lucide-react';
import { EmptyState } from '../../../components/ui/EmptyState';
import { mutedText } from '../../../components/ui/styles';
import { Link } from '../../../router/Link';
import { sectionHref } from '../../sections';
import type { AttentionItem } from './attention';

export function AttentionList({ items }: { items: AttentionItem[] }) {
  if (items.length === 0) {
    return (
      <EmptyState icon={PartyPopper} title="All caught up">
        No open tickets, pending applications, active orders or payouts waiting right now.
      </EmptyState>
    );
  }
  return (
    <ul className="divide-y divide-[#0E0D0B]/[0.06] dark:divide-white/[0.05] -mx-1">
      {items.map((item) => (
        <li key={item.key}>
          <Link
            to={sectionHref(item.section, item.params)}
            className="flex items-center gap-3 px-1 py-2 rounded-lg hover:bg-[#0E0D0B]/[0.03] dark:hover:bg-white/[0.03]"
          >
            <span className="w-2 h-2 rounded-full bg-[#E8772E] shrink-0" aria-hidden="true" />
            <span className="flex-1 min-w-0">
              <span className="block text-[13px] font-semibold">{item.title}</span>
              <span className={`block text-[12px] ${mutedText}`}>{item.detail}</span>
            </span>
            <ChevronRight className={`w-4 h-4 shrink-0 ${mutedText}`} aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
