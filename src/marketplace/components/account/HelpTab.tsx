import React, { useState } from 'react';
import { LifeBuoy, Mail, MessageCircle, WifiOff } from 'lucide-react';
import { whatsappLink } from '../../../utils/whatsapp';
import { useCustomerTickets } from '../../api/useAccountActivity';
import { useStore } from '../../lib/store';
import type { ComplaintCategory, SupportTicket } from '../../types';
import { StatePanel } from '../common/StatePanel';
import { cardClass, errorBox, inputClass, labelClass, primaryButton, sectionLabel, successBox } from '../common/styles';

const CATEGORIES: Array<{ value: ComplaintCategory; label: string }> = [
  { value: 'order_issue', label: 'Order problem' },
  { value: 'payment', label: 'Payment' },
  { value: 'account', label: 'My account' },
  { value: 'vendor', label: 'A vendor' },
  { value: 'other', label: 'Something else' },
];

const STATUS_TONE: Record<SupportTicket['status'], string> = {
  OPEN: 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300',
  IN_PROGRESS: 'bg-[var(--chop-surface)] text-[var(--chop-text)]',
  RESOLVED: 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300',
  CLOSED: 'bg-[var(--chop-surface)] text-[var(--chop-muted)]',
};

export const HelpTab: React.FC = () => {
  const { authToken, currentUser, submitComplaint, config } = useStore();
  const tickets = useCustomerTickets(authToken);
  const [category, setCategory] = useState<ComplaintCategory>('order_issue');
  const [message, setMessage] = useState('');
  const [phone, setPhone] = useState(currentUser?.phone ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState('');

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (message.trim().length < 10) {
      setError('Tell us a bit more (at least 10 characters).');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const ticket = await submitComplaint({ name: currentUser?.fullName || 'CHOP customer', phone, email: currentUser?.email, category, message });
      setSent(`Request ${ticket.code} sent. We reply on WhatsApp or email.`);
      setMessage('');
      tickets.reload();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not send your request.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      <form onSubmit={submit} className={`${cardClass} space-y-2.5 text-xs`} noValidate>
        <div className="flex items-center justify-between gap-2">
          <h4 className="flex items-center gap-1.5 font-display font-bold text-sm text-[var(--chop-text)]">
            <LifeBuoy className="w-4 h-4 text-[#C45B3A]" />
            Contact CHOP Support
          </h4>
          <div className="flex items-center gap-3">
            {config.supportWhatsapp && (
              <a href={whatsappLink(config.supportWhatsapp, 'Hi CHOP support')} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 hover:underline">
                <MessageCircle className="w-3.5 h-3.5" />
                WhatsApp us
              </a>
            )}
            {config.supportEmail && (
              <a href={`mailto:${config.supportEmail}`} className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#C45B3A] hover:underline">
                <Mail className="w-3.5 h-3.5" />
                Email us
              </a>
            )}
          </div>
        </div>
        {sent && <div className={successBox}>{sent}</div>}
        {error && <div className={errorBox}>{error}</div>}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div>
            <label className={labelClass} htmlFor="help-category">
              Topic
            </label>
            <select id="help-category" value={category} onChange={(e) => setCategory(e.target.value as ComplaintCategory)} className={inputClass}>
              {CATEGORIES.map((entry) => (
                <option key={entry.value} value={entry.value}>
                  {entry.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass} htmlFor="help-phone">
              WhatsApp number
            </label>
            <input id="help-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className={inputClass} />
          </div>
        </div>
        <div>
          <label className={labelClass} htmlFor="help-message">
            Message
          </label>
          <textarea id="help-message" rows={3} maxLength={2000} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="How can we help?" className={inputClass} />
        </div>
        <button type="submit" disabled={busy} className={primaryButton}>
          {busy ? 'Sending…' : 'Send request'}
        </button>
      </form>

      <section className="space-y-2">
        <h4 className={sectionLabel}>My Requests ({tickets.items.length})</h4>
        {tickets.loading && tickets.items.length === 0 ? (
          <StatePanel loading title="Loading requests…" compact />
        ) : tickets.error ? (
          <StatePanel tone="error" icon={WifiOff} title="Could not load requests" text={tickets.error} action={{ label: 'Try again', onClick: tickets.reload }} compact />
        ) : tickets.items.length === 0 ? (
          <StatePanel icon={LifeBuoy} title="No support requests" text="Issues you report from an order or this form show up here with their status." compact />
        ) : (
          tickets.items.map((ticket) => (
            <article key={ticket.id} className="p-3 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] text-xs space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[var(--chop-text)]">
                  {ticket.code} · {ticket.category.replace(/_/g, ' ')}
                </span>
                <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${STATUS_TONE[ticket.status]}`}>{ticket.status.replace('_', ' ')}</span>
              </div>
              {(ticket.orderCode || ticket.vendorName) && (
                <p className="text-[11px] text-[var(--chop-muted)]">{[ticket.orderCode && `Order ${ticket.orderCode}`, ticket.vendorName].filter(Boolean).join(' · ')}</p>
              )}
              <p className="text-[var(--chop-text-body)] line-clamp-3">{ticket.message}</p>
              {ticket.resolution && <p className="text-[11px] text-emerald-700 dark:text-emerald-400">CHOP: {ticket.resolution}</p>}
              <p className="text-[10px] text-[var(--chop-muted)]">{new Date(ticket.createdAt).toLocaleString('en-NG')}</p>
            </article>
          ))
        )}
      </section>
    </div>
  );
};
