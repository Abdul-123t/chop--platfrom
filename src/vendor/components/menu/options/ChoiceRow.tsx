import { ChevronDown, ChevronUp, X } from 'lucide-react';
import { fieldClass, mutedText } from '../../../../components/ui/styles';
import { OPTION_LIMITS, type ChoiceDraft } from '../../../utils/menuOptions';
import { IconButton } from '../../shared/IconButton';

interface ChoiceRowProps {
  choice: ChoiceDraft;
  index: number;
  count: number;
  optionName: string;
  onChange: (patch: Partial<ChoiceDraft>) => void;
  onMove: (offset: number) => void;
  onRemove: () => void;
}

export function ChoiceRow({ choice, index, count, optionName, onChange, onMove, onRemove }: ChoiceRowProps) {
  const label = choice.name.trim() || `choice ${index + 1}`;
  return (
    <li className="flex items-center gap-1.5">
      <input
        aria-label={`${optionName || 'Option'} choice ${index + 1} name`}
        maxLength={OPTION_LIMITS.name}
        value={choice.name}
        onChange={(event) => onChange({ name: event.target.value })}
        placeholder="Choice, e.g. Chicken"
        className={`${fieldClass} min-w-0 flex-1 py-1.5 text-[13px]`}
      />
      <div className="relative w-[84px] shrink-0">
        <span className={`absolute left-2 top-1/2 -translate-y-1/2 text-[12px] font-semibold ${mutedText}`}>+₦</span>
        <input
          aria-label={`Extra price for ${label}`}
          inputMode="numeric"
          value={choice.price}
          onChange={(event) => onChange({ price: event.target.value.replace(/[^\d]/g, '').slice(0, 6) })}
          placeholder="0"
          className={`${fieldClass} py-1.5 pl-7 pr-2 text-[13px] tabular-nums`}
        />
      </div>
      <div className="flex flex-col shrink-0">
        <button
          type="button"
          aria-label={`Move ${label} up`}
          disabled={index === 0}
          onClick={() => onMove(-1)}
          className={`h-3.5 px-1 hover:text-[#E8772E] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed ${mutedText}`}
        >
          <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label={`Move ${label} down`}
          disabled={index === count - 1}
          onClick={() => onMove(1)}
          className={`h-3.5 px-1 hover:text-[#E8772E] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed ${mutedText}`}
        >
          <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
      <IconButton icon={X} label={`Remove ${label}`} danger disabled={count <= 1} onClick={onRemove} />
    </li>
  );
}
