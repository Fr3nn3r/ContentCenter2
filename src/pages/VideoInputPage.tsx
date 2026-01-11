import { VideoInputForm } from '@/components/video-input';
import { useContentPipeline } from '@/hooks';

export function VideoInputPage() {
  const { runPipeline, isPending, error, stageLabel } = useContentPipeline();

  const handleSubmit = async (url: string) => {
    await runPipeline(url);
  };

  return (
    <div className="flex flex-col items-center space-y-6">
      <VideoInputForm
        onSubmit={handleSubmit}
        isLoading={isPending}
        loadingStage={stageLabel}
        error={error?.message ?? null}
      />
      <p className="text-sm text-muted-foreground max-w-md text-center">
        Supported formats: youtube.com/watch?v=..., youtu.be/..., youtube.com/shorts/...
      </p>
    </div>
  );
}
