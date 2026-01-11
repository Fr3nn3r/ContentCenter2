import { Card, CardContent } from '@/components/ui/card';
import { PostQueueCard } from './PostQueueCard';
import { QueueFilters } from './QueueFilters';
import type { PostQueueItem } from '@/schemas/linkedin-strategy';
import type { TriageStatus } from '@/stores';

interface PostQueueProps {
  posts: (PostQueueItem & { triageStatus: TriageStatus })[];
  stats: {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
    maybe: number;
  };
  isLoading?: boolean;
}

export function PostQueue({ posts, stats, isLoading }: PostQueueProps) {
  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-10 text-center text-muted-foreground">
          Loading post queue...
        </CardContent>
      </Card>
    );
  }

  if (stats.total === 0) {
    return (
      <Card>
        <CardContent className="py-10 text-center text-muted-foreground">
          No posts in queue. Extract content from a video to generate post ideas.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex items-center justify-between">
        <QueueFilters stats={stats} />
        <p className="text-sm text-muted-foreground">
          Sorted by priority score
        </p>
      </div>

      {/* Queue Grid */}
      {posts.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-muted-foreground">
            No posts match the current filter.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {posts.map((post) => (
            <PostQueueCard key={post.post_id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}
