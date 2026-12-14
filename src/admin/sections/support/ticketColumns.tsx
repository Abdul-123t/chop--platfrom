import { Badge } from '../../../components/ui/Badge';
import { mutedText } from '../../../components/ui/styles';
import type { SupportTicket } from '../../model/support';
import { CardRow } from '../../shared/CardRow';
import type { Column } from '../../shared/ResponsiveList';
import { formatDateTime } from '../../utils/format';
import { TICKET_STATUS, categoryLabel } from './ticketMeta';

export function TicketStatusBadge({ ticket }: { ticket: SupportTicket }) {
  const meta = TICKET_STATUS[ticket.status];
  return <Badge tone={meta.tone}>{meta.label}</Badge>;
}

export const TICKET_COLUMNS: Column<SupportTicket>[] = [
  {
    header: 'Ticket',
    cell: (ticket) => (
      <>
        <div className="font-semibold tabular-nums">{ticket.code}</div>
        <div className={`text-[12px] whitespace-nowrap ${mutedText}`}>{formatDateTime(ticket.createdAt)}</div>
      </>
    ),
  },
  {
    header: 'From',
    cell: (ticket) => (
      <>
        <div className="font-medium">{ticket.name}</div>
        <div className={`text-[12px] tabular-nums ${mutedText}`}>{ticket.phone}</div>
      </>
    ),
  },
  { header: 'Category', cell: (ticket) => <span className="whitespace-nowrap">{categoryLabel(ticket.category)}</span> },
  {
    header: 'Message',
    className: 'max-w-[320px]',
    cell: (ticket) => <div className="line-clamp-2 break-words">{ticket.message}</div>,
  },
  {
    header: 'Order',
    cell: (ticket) => (
      <>
        <div className="tabular-nums">{ticket.orderCode || '—'}</div>
        {ticket.vendorName && <div className={`text-[12px] ${mutedText}`}>{ticket.vendorName}</div>}
      </>
    ),
  },
  { header: 'Status', cell: (ticket) => <TicketStatusBadge ticket={ticket} /> },
];

export function TicketCard({ ticket }: { ticket: SupportTicket }) {
  return (
    <CardRow
      title={`${ticket.code} · ${ticket.name}`}
      subtitle={`${categoryLabel(ticket.category)}${ticket.orderCode ? ` · ${ticket.orderCode}` : ''}`}
      aside={formatDateTime(ticket.createdAt)}
      badges={<TicketStatusBadge ticket={ticket} />}
      meta={<span className="line-clamp-2 break-words">{ticket.message}</span>}
    />
  );
}
