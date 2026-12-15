import type { MenuItem, MenuItemOption, SelectedOption } from '../../types';

export function toggleChoice(current: SelectedOption[], option: MenuItemOption, choiceId: string): SelectedOption[] {
  const choice = option.choices.find((entry) => entry.id === choiceId);
  if (!choice) return current;
  const inOption = current.filter((entry) => entry.optionId === option.id);
  const already = inOption.some((entry) => entry.choiceId === choiceId);
  if (already) return current.filter((entry) => !(entry.optionId === option.id && entry.choiceId === choiceId));
  const next: SelectedOption = { optionId: option.id, optionName: option.name, choiceId: choice.id, choiceName: choice.name, priceDelta: choice.priceDelta };
  if (option.maxSelections <= 1) return [...current.filter((entry) => entry.optionId !== option.id), next];
  if (inOption.length >= option.maxSelections) return current;
  return [...current, next];
}

export function missingRequired(item: MenuItem, selected: SelectedOption[]): MenuItemOption[] {
  return item.options.filter((option) => option.isRequired && !selected.some((entry) => entry.optionId === option.id));
}

export function optionsTotal(selected: SelectedOption[]): number {
  return selected.reduce((sum, entry) => sum + entry.priceDelta, 0);
}
