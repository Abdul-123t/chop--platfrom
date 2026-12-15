import type { ReactNode } from 'react';
import { AlertTriangle, Loader2, type LucideIcon } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { mutedText } from '../../components/ui/styles';

interface ListStateProps {
  loading: boolean;
  error: string | null;
  hasData: boolean;
  isEmpty: boolean;
  onRetry: () => void;
  empty: { icon: LucideIcon; title: string; text: ReactNode; action?: ReactNode };
  loadingLabel?: string;
  children: ReactNode;
}

export function ListState({ loading, error, hasData, isEmpty, onRetry, empty, loadingLabel = 'Loading…', children }: ListStateProps) {
  if (!hasData && loading) {
    return (
      <div className={`flex items-center justify-center gap-2 py-10 text-[13px] ${mutedText}`}>
        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
        {loadingLabel}
      </div>
    );
  }
  if (!hasData && error) {
    return (
      <EmptyState
        icon={AlertTriangle}
        title="Could not load"
        action={
          <Button variant="secondary" onClick={onRetry}>
            Try again
          </Button>
        }
      >
        {error}
      </EmptyState>
    );
  }
  if (isEmpty) {
    return (
      <EmptyState icon={empty.icon} title={empty.title} action={empty.action}>
        {empty.text}
      </EmptyState>
    );
  }
  return <>{children}</>;
}
