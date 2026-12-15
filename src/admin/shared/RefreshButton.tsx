import { RefreshCw } from 'lucide-react';
import { Button } from '../../components/ui/Button';

export function RefreshButton({ loading, onClick }: { loading: boolean; onClick: () => void }) {
  return (
    <Button
      variant="secondary"
      loading={loading}
      icon={<RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />}
      onClick={onClick}
      className="py-1.5"
    >
      Refresh
    </Button>
  );
}
