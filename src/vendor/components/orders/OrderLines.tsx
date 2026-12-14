import { mutedText } from '../../../components/ui/styles';
import { formatNaira } from '../../../utils/money';
import type { VendorOrder } from '../../types';

function FeeRow({ label, amount }: { label: string; amount: number }) {
  return (
    <li className={`flex justify-between gap-3 text-[13px] ${mutedText}`}>
      <span>{label}</span>
      <span className="tabular-nums">{formatNaira(amount)}</span>
    </li>
  );
}

export function OrderLines({ order }: { order: VendorOrder }) {
  return (
    <ul className="space-y-1 text-[14px]">
      {order.items.map((item, index) => (
        <li key={`${item.name}-${index}`}>
          <div className="flex justify-between gap-3">
            <span className="min-w-0 break-words">
              <span className="font-bold text-[#E8772E]">{item.quantity}×</span> {item.name}
            </span>
            <span className={`tabular-nums shrink-0 ${mutedText}`}>{formatNaira(item.lineTotal)}</span>
          </div>
          {item.options.length > 0 && (
            <ul className={`pl-5 text-[12px] ${mutedText}`}>
              {item.options.map((chosen) => (
                <li key={chosen.option} className="break-words">
                  <span className="font-semibold">{chosen.option}:</span> {chosen.choices.join(', ')}
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
      {order.deliveryFee > 0 && <FeeRow label="Delivery fee" amount={order.deliveryFee} />}
      {order.serviceFee > 0 && <FeeRow label="CHOP service fee" amount={order.serviceFee} />}
    </ul>
  );
}
