import type { ReactNode } from 'react';
import { mutedText } from '../../components/ui/styles';

export function SectionNote({ children }: { children: ReactNode }) {
  return <div className={`text-[12px] ${mutedText}`}>{children}</div>;
}
