import { Button } from '@/components/ui/button';
import { useAppStore, type TriageStatus } from '@/stores';
import { cn } from '@/lib/utils';

interface QueueFiltersProps {
  stats: {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
    maybe: number;
  };
}

type FilterOption = TriageStatus | 'all';

const filterConfig: { value: FilterOption; label: string; color?: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending', color: 'text-muted-foreground' },
  { value: 'approved', label: 'Approved', color: 'text-green-600' },
  { value: 'maybe', label: 'Maybe', color: 'text-yellow-600' },
  { value: 'rejected', label: 'Rejected', color: 'text-red-600' },
];

export function QueueFilters({ stats }: QueueFiltersProps) {
  const triageFilter = useAppStore((s) => s.triageFilter);
  const setTriageFilter = useAppStore((s) => s.setTriageFilter);

  const getCount = (filter: FilterOption) => {
    if (filter === 'all') return stats.total;
    return stats[filter];
  };

  return (
    <div className="flex items-center gap-1 rounded-lg border bg-muted/30 p-1">
      {filterConfig.map(({ value, label, color }) => (
        <Button
          key={value}
          variant={triageFilter === value ? 'default' : 'ghost'}
          size="sm"
          onClick={() => setTriageFilter(value)}
          className={cn(
            'gap-1.5',
            triageFilter !== value && color
          )}
        >
          {label}
          <span className={cn(
            'rounded-full px-1.5 py-0.5 text-xs',
            triageFilter === value ? 'bg-primary-foreground/20' : 'bg-muted'
          )}>
            {getCount(value)}
          </span>
        </Button>
      ))}
    </div>
  );
}
