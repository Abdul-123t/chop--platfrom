import { fieldClass } from '../../components/ui/styles';

const base = fieldClass.replace('w-full ', '');

export const compactField = `${base} w-full min-h-0! py-1.5 lg:text-[13px]!`;

export const compactSelect = `${base} flex-1 sm:flex-none w-auto min-w-0 max-w-full min-h-0! py-1.5 pr-8 lg:text-[13px]! font-semibold`;

export const formField = `${base} w-full min-h-10!`;
