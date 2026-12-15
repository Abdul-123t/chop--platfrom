import { useCallback, useState } from 'react';
import { LifeBuoy } from 'lucide-react';
import { Alert } from '../../../components/ui/Alert';
import { Card } from '../../../components/ui/Card';
import { Segmented } from '../../../components/ui/Segmented';
import { adminCareApi } from '../../../services/api/adminCare';
import { useAdminQuery } from '../../hooks/useAdminQuery';
import type { SupportTicket, TicketStatus } from '../../model/support';
import { ListState } from '../../shared/ListState';
import { RefreshButton } from '../../shared/RefreshButton';
import { ResponsiveList } from '../../shared/ResponsiveList';
import { TicketSheet } from './TicketSheet';
import { TICKET_COLUMNS, TicketCard } from './ticketColumns';
import { TICKET_STATUS, TICKET_STATUSES } from './ticketMeta';

type StatusFilter = TicketStatus | 'all';

const FILTERS: Array<{ value: StatusFilter; label: string }> = [
  { value: 'all', label: 'All' },
  ...TICKET_STATUSES.map((value) => ({ value, label: TICKET_STATUS[value].label })),
];

export function SupportSection() {
  const [status, setStatus] = useState<StatusFilter>('all');
  const [openId, setOpenId] = useState<string | null>(null);
  const loader = useCallback(
    (token: string, signal: AbortSignal) => adminCareApi.tickets(token, status, signal).then((result) => result.tickets),
    [status]
  );
  const tickets = useAdminQuery(loader, 'tickets');
  const list = tickets.data ?? [];
  const open = list.find((ticket) => ticket.id === openId) ?? null;

  const handleUpdated = (updated: SupportTicket) => {
    tickets.setData((current) => current?.map((ticket) => (ticket.id === updated.id ? updated : ticket)) ?? current);
  };

  return (
    <>
      <Card title="Support tickets" actions={<RefreshButton loading={tickets.loading} onClick={tickets.reload} />}>
        <div className="space-y-3">
          <Segmented<StatusFilter> label="Filter tickets by status" value={status} onChange={setStatus} options={FILTERS} />
          {tickets.data && tickets.error && <Alert tone="error">{tickets.error}</Alert>}
          <ListState
            loading={tickets.loading}
            error={tickets.error}
            hasData={Boolean(tickets.data)}
            isEmpty={list.length === 0}
            onRetry={tickets.reload}
            loadingLabel="Loading tickets…"
            empty={{
              icon: LifeBuoy,
              title: status === 'all' ? 'No support tickets yet' : `No ${TICKET_STATUS[status].label.toLowerCase()} tickets`,
              text:
                status === 'all'
                  ? 'Requests customers send from the help form appear here.'
                  : 'Pick another status to see the rest.',
            }}
          >
            <ResponsiveList
              label="Support tickets"
              items={list}
              columns={TICKET_COLUMNS}
              getKey={(ticket) => ticket.id}
              renderCard={(ticket) => <TicketCard ticket={ticket} />}
              onOpen={(ticket) => setOpenId(ticket.id)}
            />
          </ListState>
        </div>
      </Card>
      {open && <TicketSheet key={open.id} ticket={open} onClose={() => setOpenId(null)} onUpdated={handleUpdated} />}
    </>
  );
}
