import { InventoryList } from '@/components/inventory';
import { useInventory } from '@/hooks';
import { useAppStore } from '@/stores';
import { Card, CardContent } from '@/components/ui/card';
import { AlertCircle, Info } from 'lucide-react';

export function InventoryPage() {
  const selectedVideoId = useAppStore((s) => s.selectedVideoId);
  const { data: inventory, isLoading, error } = useInventory();

  if (!selectedVideoId) {
    return (
      <Card>
        <CardContent className="py-10 text-center">
          <p className="text-muted-foreground">
            No video selected. Go to <strong>Video Input</strong> to extract content from a YouTube video.
          </p>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="py-10">
          <div className="flex items-center justify-center gap-2 text-destructive">
            <AlertCircle className="h-5 w-5" />
            <p>Error loading inventory: {error.message}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Count total items
  const totalItems = inventory
    ? (inventory.hooks?.length ?? 0) +
      (inventory.quotable_lines?.length ?? 0) +
      (inventory.stories?.length ?? 0) +
      (inventory.frameworks?.length ?? 0) +
      (inventory.positions?.length ?? 0) +
      (inventory.ideas?.length ?? 0) +
      (inventory.problem_solutions?.length ?? 0) +
      (inventory.data_points?.length ?? 0) +
      (inventory.before_afters?.length ?? 0) +
      (inventory.lessons?.length ?? 0) +
      (inventory.tactical_advice?.length ?? 0) +
      (inventory.analogies?.length ?? 0)
    : 0;

  return (
    <div className="space-y-6">
      {/* Header with context */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-lg font-semibold">Raw Content Inventory</h2>
          <p className="text-sm text-muted-foreground">
            {totalItems} items extracted from video
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Info className="h-4 w-4" />
          <span>Reference view — see Post Queue for triage</span>
        </div>
      </div>

      {/* Source info */}
      {inventory?.meta && (
        <Card>
          <CardContent className="py-3">
            <div className="flex items-center gap-4 text-sm">
              <span className="font-medium">{inventory.meta.title || selectedVideoId}</span>
              {inventory.meta.primary_speaker && (
                <span className="text-muted-foreground">by {inventory.meta.primary_speaker}</span>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Inventory list */}
      <InventoryList inventory={inventory ?? null} isLoading={isLoading} />
    </div>
  );
}
