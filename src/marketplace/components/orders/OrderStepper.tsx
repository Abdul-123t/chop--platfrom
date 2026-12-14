import React from 'react';
import type { Order } from '../../types';
import { stepsFor } from './orderSteps';

export const OrderStepper: React.FC<{ order: Order }> = ({ order }) => {
  if (order.status === 'cancelled' || order.status === 'awaiting_payment') return null;
  const steps = stepsFor(order);
  const current = Math.max(0, steps.findIndex((step) => step.key === order.status));

  return (
    <div className="p-4 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)]">
      <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--chop-muted)] block mb-3">Order Lifecycle</span>
      <ol className="space-y-3">
        {steps.map((step, index) => {
          const isDone = current >= index;
          const isCurrent = current === index;
          return (
            <li key={step.key} className="flex items-start gap-3">
              <div className="flex flex-col items-center">
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                    isCurrent
                      ? 'bg-[var(--chop-accent)] text-white ring-4 ring-[var(--chop-accent)]/20'
                      : isDone
                        ? 'bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)]'
                        : 'bg-[var(--chop-surface)] text-[var(--chop-muted)]'
                  }`}
                >
                  {isDone ? '✓' : index + 1}
                </div>
                {index < steps.length - 1 && (
                  <div className={`w-0.5 h-4 mt-1 ${current > index ? 'bg-[var(--chop-btn-primary-bg)]' : 'bg-[var(--chop-border)]'}`} />
                )}
              </div>
              <div className="pt-0.5">
                <p
                  className={`text-xs font-bold ${
                    isCurrent ? 'text-[var(--chop-accent)]' : isDone ? 'text-[var(--chop-text)]' : 'text-[var(--chop-muted)]'
                  }`}
                >
                  {step.label}
                </p>
                <p className="text-[11px] text-[var(--chop-muted)]">{step.description}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
};
