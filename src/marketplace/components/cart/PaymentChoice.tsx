import React from 'react';
import { CreditCard, Wallet } from 'lucide-react';

export type PaymentChoiceValue = 'pay_on_delivery' | 'online';

interface Props {
  value: PaymentChoiceValue;
  onChange: (value: PaymentChoiceValue) => void;
  payOnDelivery: boolean;
  online: boolean;
}

export const PaymentChoice: React.FC<Props> = ({ value, onChange, payOnDelivery, online }) => {
  const options = [
    payOnDelivery && {
      value: 'pay_on_delivery' as const,
      icon: Wallet,
      title: 'Pay on delivery',
      text: 'Cash or transfer when the kitchen confirms.',
    },
    online && { value: 'online' as const, icon: CreditCard, title: 'Pay online', text: 'Card, transfer or USSD via secure checkout.' },
  ].filter((option): option is Exclude<typeof option, false> => Boolean(option));

  if (options.length === 0) {
    return <p className="text-xs text-red-600 dark:text-red-400">Payments are unavailable right now. Please try again soon.</p>;
  }

  return (
    <fieldset>
      <legend className="block text-[11px] font-bold uppercase tracking-wider text-[var(--chop-muted)] mb-1">Payment</legend>
      <div className={`grid gap-2 ${options.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
        {options.map((option) => {
          const active = value === option.value;
          const Icon = option.icon;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(option.value)}
              className={`p-2.5 rounded-xl text-left text-xs border transition-all ${
                active
                  ? 'bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] border-[var(--chop-btn-primary-bg)]'
                  : 'bg-[var(--chop-card)] text-[var(--chop-text-body)] border-[var(--chop-border)]'
              }`}
            >
              <span className="flex items-center gap-1.5 font-semibold">
                <Icon className="w-3.5 h-3.5 text-[#C45B3A]" />
                {option.title}
              </span>
              <span className="block text-[10px] opacity-80 mt-0.5">{option.text}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
};
