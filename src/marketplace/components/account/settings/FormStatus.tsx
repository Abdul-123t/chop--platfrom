import React from 'react';
import { AlertCircle, Check } from 'lucide-react';

export interface Status {
  tone: 'ok' | 'error';
  text: string;
}

export const FormStatus: React.FC<{ status: Status | null }> = ({ status }) =>
  status ? (
    <p role={status.tone === 'error' ? 'alert' : 'status'} className={`text-[11px] flex items-center gap-1.5 ${status.tone === 'error' ? 'text-red-600 dark:text-red-400' : 'text-emerald-700 dark:text-emerald-400'}`}>
      {status.tone === 'error' ? <AlertCircle className="w-3.5 h-3.5 shrink-0" /> : <Check className="w-3.5 h-3.5 shrink-0" />}
      <span>{status.text}</span>
    </p>
  ) : null;
