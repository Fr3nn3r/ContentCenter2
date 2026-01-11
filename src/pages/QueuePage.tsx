import { PostQueue } from '@/components/post-queue';
import { usePostQueue } from '@/hooks';
import { useAppStore } from '@/stores';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertCircle, Video, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router';

export function QueuePage() {
  const selectedVideoId = useAppStore((s) => s.selectedVideoId);
  const setCurrentView = useAppStore((s) => s.setCurrentView);
  const navigate = useNavigate();
  const { data: posts, stats, isLoading, error, strategy } = usePostQueue();

  const handleGoToInput = () => {
    setCurrentView('input');
    navigate('/input');
  };

  // No video selected
  if (!selectedVideoId) {
    return (
      <Card>
        <CardContent className="py-10 text-center space-y-4">
          <Video className="h-12 w-12 mx-auto text-muted-foreground" />
          <div>
            <p className="font-medium">No video selected</p>
            <p className="text-sm text-muted-foreground mt-1">
              Extract content from a YouTube video to generate post ideas.
            </p>
          </div>
          <Button onClick={handleGoToInput}>
            Go to Video Input
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </CardContent>
      </Card>
    );
  }

  // Error state
  if (error) {
    return (
      <Card>
        <CardContent className="py-10">
          <div className="flex items-center justify-center gap-2 text-destructive">
            <AlertCircle className="h-5 w-5" />
            <p>Error loading post queue: {error.message}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with summary */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-lg font-semibold">Post Queue</h2>
          <p className="text-sm text-muted-foreground">
            Review and triage {stats.total} post ideas • {stats.pending} pending decisions
          </p>
        </div>
        {strategy && (
          <div className="text-right text-sm">
            <p className="font-medium">{strategy.source_summary}</p>
            <p className="text-muted-foreground">
              {strategy.total_items_reviewed} inventory items reviewed
            </p>
          </div>
        )}
      </div>

      {/* Top opportunities callout */}
      {strategy?.top_opportunities && strategy.top_opportunities.length > 0 && (
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="py-3">
            <p className="text-sm font-medium text-primary">Top Opportunities</p>
            <ul className="mt-1 space-y-1">
              {strategy.top_opportunities.map((opp, i) => (
                <li key={i} className="text-sm text-muted-foreground">• {opp}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* The main queue */}
      <PostQueue posts={posts} stats={stats} isLoading={isLoading} />

      {/* Dropped items summary */}
      {strategy?.dropped_items && strategy.dropped_items.length > 0 && (
        <details className="text-sm">
          <summary className="cursor-pointer text-muted-foreground hover:text-foreground">
            {strategy.dropped_items.length} items didn't make the cut
          </summary>
          <div className="mt-2 space-y-1 pl-4">
            {strategy.dropped_items.map((item, i) => (
              <p key={i} className="text-muted-foreground">
                • {item.item_ref}: {item.reason_detail}
              </p>
            ))}
          </div>
        </details>
      )}
    </div>
  );
}
