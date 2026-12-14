import React, { useState } from 'react';
import { CheckCircle2, MessageSquareWarning } from 'lucide-react';
import { useStore } from '../../lib/store';
import type { ComplaintCategory, Order } from '../../types';
import { errorBox, inputClass, primaryButton, secondaryButton, successBox } from '../common/styles';

export const ISSUE_OPTIONS: Array<{ value: ComplaintCategory; label: string }> = [
  { value: 'late_delivery', label: 'Delayed preparation / delivery' },
  { value: 'missing_item', label: 'Missing item' },
  { value: 'quality', label: 'Food quality / packaging issue' },
  { value: 'payment', label: 'Payment problem' },
  { value: 'vendor', label: 'Problem with the vendor' },
  { value: 'order_issue', label: 'Something else about this order' },
];

export const ReportIssueForm: React.FC<{ order: Order }> = ({ order }) => {
  const { submitComplaint, currentUser } = useStore();
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState<ComplaintCategory>('late_delivery');
  const [message, setMessage] = useState('');
  const [phone, setPhone] = useState(order.customerPhone || currentUser?.phone || '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [ticketCode, setTicketCode] = useState('');

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    if (message.trim().length < 10) {
      setError('Tell us a bit more (at least 10 characters).');
      return;
    }
    setBusy(true);
    try {
      const ticket = await submitComplaint({
        name: currentUser?.fullName || order.customerName || 'CHOP customer',
        phone,
        email: currentUser?.email,
        category,
        message,
        orderId: order.id,
      });
      setTicketCode(ticket.code);
      setOpen(false);
      setMessage('');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not send your report.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="p-4 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] space-y-2.5 text-xs">
      {ticketCode && (
        <div className={successBox}>
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>Report {ticketCode} sent. CHOP support will follow up on WhatsApp or email.</span>
        </div>
      )}
      {!open ? (
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="font-semibold text-[var(--chop-text)]">Something wrong with this order?</p>
            <p className="text-[11px] text-[var(--chop-muted)]">Report missing items, quality problems or late delivery.</p>
          </div>
          <button type="button" onClick={() => setOpen(true)} className={`${secondaryButton} shrink-0 inline-flex items-center gap-1`}>
            <MessageSquareWarning className="w-3.5 h-3.5 text-[var(--chop-accent)]" />
            Report Issue
          </button>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-bold text-[var(--chop-text)]">Report Order Issue</span>
            <button type="button" onClick={() => setOpen(false)} className="text-[11px] text-[var(--chop-muted)] hover:underline">
              Close
            </button>
          </div>
          {error && <div className={errorBox}>{error}</div>}
          <select aria-label="Issue type" value={category} onChange={(e) => setCategory(e.target.value as ComplaintCategory)} className={inputClass}>
            {ISSUE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <textarea
            aria-label="Describe the issue"
            rows={3}
            maxLength={2000}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Describe what happened so CHOP can step in…"
            className={inputClass}
          />
          <input aria-label="WhatsApp number" type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Your WhatsApp number" className={inputClass} />
          <button type="submit" disabled={busy} className={`${primaryButton} w-full`}>
            {busy ? 'Sending…' : 'Submit Issue Report'}
          </button>
        </form>
      )}
    </div>
  );
};
