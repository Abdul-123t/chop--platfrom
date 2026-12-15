import { mutedText } from '../../../components/ui/styles';
import type { AdminOrder } from '../../model/orders';
import { naira } from '../../utils/money';

function TotalRow({ label, value, strong }: { label: string; value: number; strong?: boolean }) {
  return (
    <div className={`flex justify-between gap-3 ${strong ? 'font-bold text-[14px]' : mutedText}`}>
      <span>{label}</span>
      <span className="tabular-nums">{naira(value)}</span>
    </div>
  );
}

export function OrderLines({ order }: { order: AdminOrder }) {
  return (
    <div className="space-y-2 text-[13px]">
      <ul className="space-y-1.5">
        {order.items.map((line, index) => (
          <li key={`${line.menuItemId}-${index}`} className="flex justify-between gap-3">
            <div className="min-w-0">
              <div className="font-medium">
                {line.quantity} × {line.name}
              </div>
              {line.options.map((entry) => (
                <div key={entry.option} className={`text-[12px] ${mutedText}`}>
                  {entry.option}: {entry.choices.join(', ')}
                </div>
              ))}
            </div>
            <span className="tabular-nums whitespace-nowrap">{naira(line.lineTotal)}</span>
          </li>
        ))}
      </ul>
      <div className="border-t border-[#0E0D0B]/10 dark:border-white/[0.08] pt-2 space-y-0.5">
        <TotalRow label="Subtotal" value={order.subtotal} />
        {order.fulfilment === 'DELIVERY' && <TotalRow label="Delivery fee" value={order.deliveryFee} />}
        <TotalRow label="Service fee" value={order.serviceFee} />
        <TotalRow label="Total" value={order.total} strong />
      </div>
    </div>
  );
}
