import { useState } from 'react';
import { Receipt, Save } from 'lucide-react';
import { Alert } from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import { Segmented } from '../../../components/ui/Segmented';
import { Sheet } from '../../../components/ui/Sheet';
import { labelClass, mutedText } from '../../../components/ui/styles';
import { compactField } from '../../shared/fieldStyles';
import { navigate } from '../../../router/navigation';
import { adminCareApi } from '../../../services/api/adminCare';
import { DetailList } from '../../components/DetailList';
import { useAdminAction } from '../../hooks/useAdminAction';
import type { SupportTicket, TicketStatus, TicketUpdate } from '../../model/support';
import { sectionHref } from '../../sections';
import { CopyRow } from '../../shared/CopyRow';
import { whatsappLink } from '../../utils/contact';
import { formatDateTime } from '../../utils/format';
import { TICKET_STATUS, TICKET_STATUSES, categoryLabel } from './ticketMeta';

interface TicketSheetProps {
  ticket: SupportTicket;
  onClose: () => void;
  onUpdated: (ticket: SupportTicket) => void;
}

export function TicketSheet({ ticket, onClose, onUpdated }: TicketSheetProps) {
  const [status, setStatus] = useState<TicketStatus>(ticket.status);
  const [resolution, setResolution] = useState(ticket.resolution);
  const [saved, setSaved] = useState(false);
  const { run, pending, error, token } = useAdminAction();
  const update: TicketUpdate = {
    ...(status !== ticket.status ? { status } : {}),
    ...(resolution.trim() !== ticket.resolution ? { resolution: resolution.trim() } : {}),
  };
  const dirty = Object.keys(update).length > 0;
  const emailsCustomer = Boolean(ticket.email && update.resolution);

  const save = async () => {
    setSaved(false);
    const result = await run(() => adminCareApi.updateTicket(token, ticket.id, update));
    if (!result) return;
    onUpdated(result.ticket);
    setSaved(true);
  };

  return (
    <Sheet
      title={`Ticket ${ticket.code}`}
      onClose={onClose}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          {ticket.orderCode ? (
            <Button
              variant="ghost"
              icon={<Receipt className="w-3.5 h-3.5" aria-hidden="true" />}
              onClick={() => navigate(sectionHref('orders', { q: ticket.orderCode }))}
            >
              Order {ticket.orderCode}
            </Button>
          ) : (
            <span />
          )}
          <Button icon={<Save className="w-3.5 h-3.5" aria-hidden="true" />} loading={pending} disabled={!dirty} onClick={save}>
            {emailsCustomer ? 'Save and email' : 'Save'}
          </Button>
        </div>
      }
    >
      <div className="space-y-4 text-[13px]">
        <div className="rounded-xl border border-[#0E0D0B]/[0.08] dark:border-white/[0.06] px-3 py-2 whitespace-pre-line break-words">
          {ticket.message}
        </div>
        <DetailList
          rows={[
            ['Category', categoryLabel(ticket.category)],
            ['From', ticket.name],
            [
              'Phone',
              <a key="phone" href={whatsappLink(ticket.phone)} target="_blank" rel="noreferrer" className="text-[#E8772E] hover:underline">
                {ticket.phone}
              </a>,
            ],
            ['Email', ticket.email ? <CopyRow key="email" value={ticket.email} /> : 'Not given'],
            ['Vendor', ticket.vendorName],
            ['Opened', formatDateTime(ticket.createdAt)],
            ['Updated', formatDateTime(ticket.updatedAt)],
          ]}
        />
        <div>
          <span className={labelClass}>Status</span>
          <Segmented<TicketStatus>
            label="Ticket status"
            value={status}
            onChange={setStatus}
            options={TICKET_STATUSES.map((value) => ({ value, label: TICKET_STATUS[value].label }))}
          />
        </div>
        <div>
          <label htmlFor="ticket-resolution" className={labelClass}>
            Resolution
          </label>
          <textarea
            id="ticket-resolution"
            rows={4}
            maxLength={1000}
            value={resolution}
            onChange={(event) => setResolution(event.target.value)}
            placeholder="What did CHOP do about this?"
            className={compactField}
          />
          <div className={`mt-1 text-[12px] ${mutedText}`}>
            {ticket.email
              ? 'Saving a new resolution emails it to the customer.'
              : 'No email on this ticket, so reach the customer on WhatsApp.'}
          </div>
        </div>
        {error && <Alert tone="error">{error}</Alert>}
        {saved && !dirty && <Alert tone="success">Ticket updated.</Alert>}
      </div>
    </Sheet>
  );
}
