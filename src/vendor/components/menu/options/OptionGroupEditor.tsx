import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { fieldClass, mutedText } from '../../../../components/ui/styles';
import {
  blankChoice,
  moveItem,
  OPTION_LIMITS,
  optionProblems,
  type ChoiceDraft,
  type OptionDraft,
} from '../../../utils/menuOptions';
import { IconButton } from '../../shared/IconButton';
import { ChoiceRow } from './ChoiceRow';

interface OptionGroupEditorProps {
  option: OptionDraft;
  index: number;
  count: number;
  showProblems: boolean;
  onChange: (next: OptionDraft) => void;
  onMove: (offset: number) => void;
  onRemove: () => void;
}

export function OptionGroupEditor({ option, index, count, showProblems, onChange, onMove, onRemove }: OptionGroupEditorProps) {
  const problems = showProblems ? optionProblems(option) : [];
  const label = option.name.trim() || `option ${index + 1}`;
  const maxChoices = Math.max(1, Math.min(OPTION_LIMITS.maxSelections, option.choices.length));

  const patch = (update: Partial<OptionDraft>) => onChange({ ...option, ...update });

  const setChoices = (choices: ChoiceDraft[]) =>
    patch({ choices, maxSelections: Math.min(option.maxSelections, Math.max(1, choices.length)) });

  const updateChoice = (key: string, update: Partial<ChoiceDraft>) =>
    patch({ choices: option.choices.map((choice) => (choice.key === key ? { ...choice, ...update } : choice)) });

  return (
    <li className="rounded-xl border border-[#0E0D0B]/10 dark:border-white/[0.08] bg-[#0E0D0B]/[0.02] dark:bg-white/[0.02] p-2.5 space-y-2">
      <div className="flex items-center gap-1">
        <input
          aria-label={`Option ${index + 1} name`}
          maxLength={OPTION_LIMITS.name}
          value={option.name}
          onChange={(event) => patch({ name: event.target.value })}
          placeholder="Option name, e.g. Protein"
          className={`${fieldClass} min-w-0 flex-1 py-1.5 text-[13px] font-semibold`}
        />
        <IconButton icon={ArrowUp} label={`Move ${label} up`} disabled={index === 0} onClick={() => onMove(-1)} />
        <IconButton icon={ArrowDown} label={`Move ${label} down`} disabled={index === count - 1} onClick={() => onMove(1)} />
        <IconButton icon={Trash2} label={`Remove ${label}`} danger onClick={onRemove} />
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] font-semibold">
        <label className="inline-flex items-center gap-1.5 cursor-pointer">
          <input
            type="checkbox"
            checked={option.required}
            onChange={(event) => patch({ required: event.target.checked })}
            className="accent-[#E8772E] w-4 h-4"
          />
          Required
        </label>
        <label className="inline-flex items-center gap-1.5">
          <span className={mutedText}>Max picks</span>
          <select
            aria-label={`Max selections for ${label}`}
            value={Math.min(option.maxSelections, maxChoices)}
            onChange={(event) => patch({ maxSelections: Number(event.target.value) })}
            className={`${fieldClass} w-auto py-1 px-2 text-[12px]`}
          >
            {Array.from({ length: maxChoices }, (_, value) => value + 1).map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
      </div>

      <ul className="space-y-1.5">
        {option.choices.map((choice, choiceIndex) => (
          <ChoiceRow
            key={choice.key}
            choice={choice}
            index={choiceIndex}
            count={option.choices.length}
            optionName={option.name}
            onChange={(update) => updateChoice(choice.key, update)}
            onMove={(offset) => setChoices(moveItem(option.choices, choiceIndex, offset))}
            onRemove={() => setChoices(option.choices.filter((entry) => entry.key !== choice.key))}
          />
        ))}
      </ul>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          disabled={option.choices.length >= OPTION_LIMITS.choices}
          onClick={() => setChoices([...option.choices, blankChoice()])}
          className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[12px] font-semibold text-[#E8772E] hover:bg-[#E8772E]/10 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          Add choice
        </button>
        <span className={`text-[11px] ${mutedText}`}>
          {option.choices.length}/{OPTION_LIMITS.choices} choices
        </span>
      </div>

      {problems.length > 0 && (
        <ul className="space-y-0.5 text-[12px] font-medium text-[#B91C1C] dark:text-[#F87171]">
          {problems.map((problem) => (
            <li key={problem}>{problem}</li>
          ))}
        </ul>
      )}
    </li>
  );
}
