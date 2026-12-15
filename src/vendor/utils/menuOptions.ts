import { parseNaira } from '../../utils/money';
import type { MenuOption } from '../types';

export const OPTION_LIMITS = {
  options: 10,
  choices: 20,
  name: 60,
  maxSelections: 10,
  priceDelta: 100_000,
} as const;

export interface ChoiceDraft {
  key: string;
  id?: string;
  name: string;
  price: string;
}

export interface OptionDraft {
  key: string;
  id?: string;
  name: string;
  required: boolean;
  maxSelections: number;
  choices: ChoiceDraft[];
}

let counter = 0;

function nextKey(): string {
  counter += 1;
  return `draft-${counter}`;
}

export function blankChoice(): ChoiceDraft {
  return { key: nextKey(), name: '', price: '' };
}

export function blankOption(): OptionDraft {
  return { key: nextKey(), name: '', required: false, maxSelections: 1, choices: [blankChoice()] };
}

export function toOptionDrafts(options: MenuOption[]): OptionDraft[] {
  return options.map((option) => ({
    key: nextKey(),
    id: option.id,
    name: option.name,
    required: option.required,
    maxSelections: option.maxSelections,
    choices: option.choices.map((choice) => ({
      key: nextKey(),
      id: choice.id,
      name: choice.name,
      price: choice.priceDelta ? String(choice.priceDelta) : '',
    })),
  }));
}

export function fromOptionDrafts(drafts: OptionDraft[]): MenuOption[] {
  return drafts.map((draft) => ({
    ...(draft.id ? { id: draft.id } : {}),
    name: draft.name.trim(),
    required: draft.required,
    maxSelections: draft.maxSelections,
    choices: draft.choices.map((choice) => ({
      ...(choice.id ? { id: choice.id } : {}),
      name: choice.name.trim(),
      priceDelta: parseNaira(choice.price),
    })),
  }));
}

export function optionProblems(draft: OptionDraft): string[] {
  const problems: string[] = [];
  if (!draft.name.trim()) problems.push('Name this option, e.g. Protein.');
  if (draft.choices.length === 0) problems.push('Add at least one choice.');
  if (draft.choices.some((choice) => !choice.name.trim())) problems.push('Name each choice.');
  if (draft.choices.some((choice) => parseNaira(choice.price) > OPTION_LIMITS.priceDelta)) {
    problems.push(`Extra price can be at most ₦${OPTION_LIMITS.priceDelta.toLocaleString('en-NG')}.`);
  }
  if (draft.maxSelections > draft.choices.length && draft.choices.length > 0) {
    problems.push('Max selections cannot exceed the number of choices.');
  }
  return problems;
}

export function optionsValid(drafts: OptionDraft[]): boolean {
  return drafts.length <= OPTION_LIMITS.options && drafts.every((draft) => optionProblems(draft).length === 0);
}

export function moveItem<T>(list: T[], index: number, offset: number): T[] {
  const target = index + offset;
  if (target < 0 || target >= list.length) return list;
  const next = [...list];
  const [entry] = next.splice(index, 1);
  next.splice(target, 0, entry);
  return next;
}

export function selectionRule(option: Pick<MenuOption, 'required' | 'maxSelections'>): string {
  return [option.required ? 'required' : '', option.maxSelections > 1 ? `up to ${option.maxSelections}` : '']
    .filter(Boolean)
    .join(', ');
}

export function optionSummary(options: MenuOption[]): string {
  return options
    .map((option) => {
      const rule = selectionRule(option);
      return rule ? `${option.name} (${rule})` : option.name;
    })
    .join(' · ');
}
