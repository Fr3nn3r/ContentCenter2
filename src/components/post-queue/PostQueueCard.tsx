import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { TriageButtons } from './TriageButtons';
import { Linkedin } from 'lucide-react';
import type { PostQueueItem } from '@/schemas/linkedin-strategy';
import type { TriageStatus } from '@/stores';
import { cn } from '@/lib/utils';

interface PostQueueCardProps {
  post: PostQueueItem & { triageStatus: TriageStatus };
}

const formatLabels: Record<string, string> = {
  contrarian: 'Contrarian',
  story_lesson: 'Story',
  framework: 'Framework',
  listicle: 'Listicle',
  observation: 'Observation',
  this_vs_that: 'This vs That',
};

const strengthColors: Record<string, string> = {
  high: 'text-green-600 bg-green-50',
  medium: 'text-yellow-600 bg-yellow-50',
  low: 'text-red-600 bg-red-50',
};

export function PostQueueCard({ post }: PostQueueCardProps) {
  const hook = post.hook.primary;

  return (
    <Card className={cn(
      'transition-all',
      post.triageStatus === 'approved' && 'ring-2 ring-green-500 ring-offset-2',
      post.triageStatus === 'rejected' && 'opacity-50',
      post.triageStatus === 'maybe' && 'ring-2 ring-yellow-500 ring-offset-2'
    )}>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          {/* Left: Format + Priority */}
          <div className="flex items-center gap-2">
            <Linkedin className="h-4 w-4 text-[#0A66C2]" />
            <span className="text-sm font-medium">
              {formatLabels[post.format] || post.format}
            </span>
            <span className={cn(
              'rounded-full px-2 py-0.5 text-xs font-medium',
              strengthColors[post.strength]
            )}>
              {post.strength}
            </span>
          </div>

          {/* Right: Priority Score + Triage */}
          <div className="flex items-center gap-3">
            <div className="text-right">
              <span className="text-2xl font-bold text-primary">{post.priority_score}</span>
              <span className="text-xs text-muted-foreground">/10</span>
            </div>
            <TriageButtons postId={post.post_id} currentStatus={post.triageStatus} />
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {/* Hook - THE star of the card */}
        <div className="rounded-md bg-muted/50 p-3">
          <p className="font-medium leading-relaxed">{hook.hook_text}</p>
          <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
            <span className="capitalize">{hook.hook_style.replace('_', ' ')}</span>
            <span>•</span>
            <span>{hook.emotion_triggered}</span>
          </div>
        </div>

        {/* Premise + Payoff */}
        <div className="space-y-1 text-sm">
          <p><span className="font-medium">Premise:</span> {post.post_premise}</p>
          <p><span className="font-medium">Payoff:</span> {post.post_payoff}</p>
        </div>

        {/* Weaknesses (if any) */}
        {post.weaknesses && post.weaknesses.length > 0 && (
          <div className="text-xs text-muted-foreground">
            <span className="font-medium">Watch out:</span>{' '}
            {post.weaknesses.join(', ')}
          </div>
        )}

        {/* Source reference */}
        <div className="text-xs text-muted-foreground border-t pt-2">
          Source: {post.primary_item.ref}
          {post.supporting_items.length > 0 && (
            <span> + {post.supporting_items.length} supporting</span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
