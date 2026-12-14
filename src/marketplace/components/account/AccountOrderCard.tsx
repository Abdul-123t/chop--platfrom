import React, { useState } from 'react';
import { CreditCard, MessageCircle, RotateCcw, Star } from 'lucide-react';
import { whatsappLink } from '../../../utils/whatsapp';
import { needsPayment } from '../../api/orderMapper';
import { formatNaira } from '../../lib/constants';
import type { Order, Review } from '../../types';
import { paymentLabel, STATUS_LABEL, statusTone } from '../orders/orderSteps';
import { smallButton } from '../common/styles';
import { ReviewForm } from './ReviewForm';
import { StarRating } from './StarRating';

interface Props {
  order: Order;
  review?: Review;
  onTrack: () => void;
  onReorder: () => void;
  onPay: () => void;
  onReview: (rating: number, comment: string) => Promise<void>;
}

export const AccountOrderCard: React.FC<Props> = ({ order, review, onTrack, onReorder, onPay, onReview }) => {
  const [reviewing, setReviewing] = useState(false);
  const canReview = order.status === 'completed' && !review;

  return (
    <article className="p-3.5 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] space-y-2 text-xs">
      <div className="flex justify-between items-start gap-2">
        <div className="min-w-0">
          <span className="font-display font-bold text-sm text-[var(--chop-text)] block truncate">{order.vendorName}</span>
          <p className="text-[11px] text-[var(--chop-muted)]">
            #{order.orderNumber} &bull; {new Date(order.createdAt).toLocaleDateString('en-NG')} &bull; {paymentLabel(order)}
          </p>
        </div>
        <span className={`text-[10px] font-bold uppercase tracking-wider py-1 px-2 rounded-full shrink-0 ${statusTone(order)}`}>{STATUS_LABEL[order.status]}</span>
      </div>
      <p className="text-[11px] text-[var(--chop-text-body)] line-clamp-2">
        {order.items.map((item) => `${item.quantity}x ${item.name}${item.options.length ? ` (${item.options.flatMap((o) => o.choices).join(', ')})` : ''}`).join(', ')}
      </p>
      {review && (
        <div className="flex items-center gap-2 text-[11px] text-[var(--chop-muted)]">
          <StarRating value={review.rating} size="w-3 h-3" />
          <span className="truncate">{review.comment || 'You rated this order.'}</span>
        </div>
      )}
      <div className="flex flex-wrap justify-between items-center gap-2 pt-2 border-t border-[var(--chop-border)]">
        <span className="font-bold text-[var(--chop-accent)]">{formatNaira(order.total)}</span>
        <div className="flex flex-wrap items-center gap-1.5">
          {order.vendorPhone && (
            <a href={whatsappLink(order.vendorPhone, `Hi ${order.vendorName}, about my CHOP order ${order.orderNumber}`)} target="_blank" rel="noreferrer" className={smallButton} aria-label={`WhatsApp ${order.vendorName}`}>
              <MessageCircle className="w-3 h-3 text-emerald-600" />
              <span>WhatsApp</span>
            </a>
          )}
          {canReview && !reviewing && (
            <button type="button" onClick={() => setReviewing(true)} className={smallButton}>
              <Star className="w-3 h-3 text-amber-500" />
              <span>Rate</span>
            </button>
          )}
          {order.status !== 'awaiting_payment' && (
            <button type="button" onClick={onReorder} className={smallButton}>
              <RotateCcw className="w-3 h-3" />
              <span>Order Again</span>
            </button>
          )}
          {needsPayment(order) && (
            <button type="button" onClick={onPay} className={smallButton}>
              <CreditCard className="w-3 h-3 text-[#C45B3A]" />
              <span>Pay now</span>
            </button>
          )}
          <button type="button" onClick={onTrack} className="py-1 px-3 rounded-lg bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-[11px] font-semibold hover:opacity-90">
            {order.status === 'completed' || order.status === 'cancelled' ? 'Details' : 'Track'}
          </button>
        </div>
      </div>
      {reviewing && (
        <ReviewForm
          vendorName={order.vendorName}
          onCancel={() => setReviewing(false)}
          onSubmit={async (rating, comment) => {
            await onReview(rating, comment);
            setReviewing(false);
          }}
        />
      )}
    </article>
  );
};
