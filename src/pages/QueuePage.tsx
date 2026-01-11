import { Card, CardContent } from '@/components/ui/card';
import { useAppStore } from '@/stores';

export function QueuePage() {
  const selectedVideoId = useAppStore((s) => s.selectedVideoId);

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

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Post Queue</h2>
      <p className="text-muted-foreground">Review and triage strategist recommendations.</p>
      {/* PostQueue component will go here in 06-06 */}
    </div>
  );
}
