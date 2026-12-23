import { Badge } from '../../../components/ui/Badge';
import { mutedText } from '../../../components/ui/styles';
import { CardRow } from '../../shared/CardRow';
import type { Column } from '../../shared/ResponsiveList';
import type { Subscriber } from '../../types';
import { formatDate } from '../../utils/format';
import { STATUS_META } from '../../utils/status';
import { accountLabel } from './applicationMeta';

function ApplicationBadges({ entry }: { entry: Subscriber }) {
  const account = accountLabel(entry);
  return (
    <div className="flex flex-wrap gap-1">
      <Badge tone={STATUS_META[entry.status].tone}>{STATUS_META[entry.status].label}</Badge>
      <Badge tone={account.tone}>{account.label}</Badge>
    </div>
  );
}

export const APPLICATION_COLUMNS: Column<Subscriber>[] = [
  {
    header: 'Business',
    cell: (entry) => (
      <>
        <div className="font-semibold">{entry.businessName || '—'}</div>
        <div className={`text-[12px] ${mutedText}`}>{entry.vendor?.category || 'No category'}</div>
      </>
    ),
  },
  {
    header: 'Owner',
    cell: (entry) => (
      <>
        <div className="font-medium">{entry.name}</div>
        <div className={`text-[12px] tabular-nums ${mutedText}`}>{entry.whatsapp}</div>
      </>
    ),
  },
  { header: 'Area', cell: (entry) => <span className="whitespace-nowrap">{entry.area || '—'}</span> },
  { header: 'Applied', cell: (entry) => <span className="whitespace-nowrap tabular-nums">{formatDate(entry.joinedAt)}</span> },
  { header: 'Status', cell: (entry) => <ApplicationBadges entry={entry} /> },
];

export function ApplicationCard({ entry }: { entry: Subscriber }) {
  return (
    <CardRow
      title={entry.businessName || entry.name}
      subtitle={`${entry.name} · ${entry.vendor?.category || 'No category'}`}
      aside={formatDate(entry.joinedAt)}
      badges={<ApplicationBadges entry={entry} />}
      meta={`${entry.whatsapp}${entry.area ? ` · ${entry.area}` : ''}`}
    />
  );
}
