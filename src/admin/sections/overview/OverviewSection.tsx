import { LayoutDashboard } from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { ListState } from '../../shared/ListState';
import { RefreshButton } from '../../shared/RefreshButton';
import type { OverviewQuery } from '../../shell/useOverviewQuery';
import { AttentionList } from './AttentionList';
import { KpiTiles } from './KpiTiles';
import { attentionItems } from './attention';

export function OverviewSection({ overview }: { overview: OverviewQuery }) {
  const { data, loading, error, reload } = overview;

  return (
    <ListState
      loading={loading}
      error={error}
      hasData={Boolean(data)}
      isEmpty={false}
      onRetry={reload}
      loadingLabel="Loading overview…"
      empty={{ icon: LayoutDashboard, title: '', text: '' }}
    >
      {data && (
        <>
          <KpiTiles overview={data} />
          <Card title="Needs attention" actions={<RefreshButton loading={loading} onClick={reload} />}>
            <AttentionList items={attentionItems(data)} />
          </Card>
        </>
      )}
    </ListState>
  );
}
