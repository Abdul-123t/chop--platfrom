import { ListPlus, Plus } from 'lucide-react';
import { labelClass, mutedText } from '../../../../components/ui/styles';
import { blankOption, moveItem, OPTION_LIMITS, type OptionDraft } from '../../../utils/menuOptions';
import { OptionGroupEditor } from './OptionGroupEditor';

interface OptionsBuilderProps {
  options: OptionDraft[];
  showProblems: boolean;
  onChange: (options: OptionDraft[]) => void;
}

export function OptionsBuilder({ options, showProblems, onChange }: OptionsBuilderProps) {
  const full = options.length >= OPTION_LIMITS.options;
  const add = () => onChange([...options, blankOption()]);

  return (
    <div>
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <span className={`${labelClass} mb-0`}>Options</span>
        <span className={`text-[11px] ${mutedText}`}>
          {options.length}/{OPTION_LIMITS.options}
        </span>
      </div>

      {options.length === 0 ? (
        <button
          type="button"
          onClick={add}
          className="w-full flex items-center gap-2.5 rounded-xl border border-dashed border-[#0E0D0B]/20 dark:border-white/15 px-3 py-2.5 text-left hover:border-[#E8772E] cursor-pointer"
        >
          <span className="w-8 h-8 shrink-0 rounded-full bg-[#E8772E]/12 text-[#E8772E] inline-flex items-center justify-center">
            <ListPlus className="w-4 h-4" aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block text-[13px] font-semibold">Add choices like protein or extras</span>
            <span className={`block text-[12px] ${mutedText}`}>Customers pick from them when ordering. Extra prices are added to the dish.</span>
          </span>
        </button>
      ) : (
        <>
          <ul className="space-y-2">
            {options.map((option, index) => (
              <OptionGroupEditor
                key={option.key}
                option={option}
                index={index}
                count={options.length}
                showProblems={showProblems}
                onChange={(next) => onChange(options.map((entry) => (entry.key === option.key ? next : entry)))}
                onMove={(offset) => onChange(moveItem(options, index, offset))}
                onRemove={() => onChange(options.filter((entry) => entry.key !== option.key))}
              />
            ))}
          </ul>
          <button
            type="button"
            disabled={full}
            onClick={add}
            className="mt-2 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-semibold text-[#E8772E] hover:bg-[#E8772E]/10 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            {full ? `Up to ${OPTION_LIMITS.options} options per item` : 'Add option'}
          </button>
        </>
      )}
    </div>
  );
}
