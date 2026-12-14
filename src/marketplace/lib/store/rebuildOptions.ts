import type { MenuItem, SelectedOption } from '../../types';

export function rebuildOptions(item: MenuItem, chosen: Array<{ option: string; choices: string[] }>): SelectedOption[] | null {
  const selected: SelectedOption[] = [];
  for (const entry of chosen) {
    const option = item.options.find((candidate) => candidate.name === entry.option);
    if (!option) return null;
    for (const choiceName of entry.choices) {
      const choice = option.choices.find((candidate) => candidate.name === choiceName);
      if (!choice) return null;
      selected.push({ optionId: option.id, optionName: option.name, choiceId: choice.id, choiceName: choice.name, priceDelta: choice.priceDelta });
    }
  }
  const missing = item.options.some((option) => option.isRequired && !selected.some((entry) => entry.optionId === option.id));
  return missing ? null : selected;
}
