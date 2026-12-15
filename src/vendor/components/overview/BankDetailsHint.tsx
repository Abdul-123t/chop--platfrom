import { ArrowRight, Landmark } from 'lucide-react';
import { cardClass, mutedText } from '../../../components/ui/styles';

export function BankDetailsHint({ onOpen }: { onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className={`${cardClass} w-full flex items-center gap-3 px-3 py-2.5 text-left cursor-pointer hover:border-[#E8772E] transition-colors`}
    >
      <span className="w-8 h-8 shrink-0 rounded-full bg-[#E8772E]/12 text-[#E8772E] inline-flex items-center justify-center">
        <Landmark className="w-4 h-4" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[13px] font-semibold">Add your bank details</span>
        <span className={`block text-[12px] ${mutedText}`}>So CHOP can pay you for orders customers pay online.</span>
      </span>
      <ArrowRight className={`w-4 h-4 shrink-0 ${mutedText}`} aria-hidden="true" />
    </button>
  );
}
