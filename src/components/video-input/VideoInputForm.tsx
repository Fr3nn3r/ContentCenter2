import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Video, ArrowRight } from 'lucide-react';

const videoInputSchema = z.object({
  url: z
    .string()
    .min(1, 'Please enter a URL')
    .url('Please enter a valid URL')
    .refine(
      (url) => /youtube\.com\/watch|youtu\.be\/|youtube\.com\/shorts/.test(url),
      'Must be a YouTube video URL'
    ),
});

type VideoInputFormData = z.infer<typeof videoInputSchema>;

interface VideoInputFormProps {
  onSubmit: (url: string) => Promise<void>;
  isLoading?: boolean;
  loadingStage?: string;
  error?: string | null;
}

export function VideoInputForm({ onSubmit, isLoading = false, loadingStage, error }: VideoInputFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<VideoInputFormData>({
    resolver: zodResolver(videoInputSchema),
    defaultValues: { url: '' },
  });

  const handleFormSubmit = async (data: VideoInputFormData) => {
    console.log('[Form] Submitting with URL:', data.url);
    try {
      await onSubmit(data.url);
      console.log('[Form] Submit successful');
    } catch (err) {
      console.error('[Form] Submit error:', err);
      throw err;
    }
    reset();
  };

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Video className="h-5 w-5" />
          Extract Content from Video
        </CardTitle>
        <CardDescription>
          Enter a YouTube video URL to extract content inventory and generate LinkedIn post ideas.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="url">YouTube Video URL</Label>
            <Input
              id="url"
              type="url"
              placeholder="https://www.youtube.com/watch?v=..."
              {...register('url')}
              disabled={isLoading}
              className={errors.url ? 'border-destructive' : ''}
            />
            {errors.url && (
              <p className="text-sm text-destructive">{errors.url.message}</p>
            )}
            {error && (
              <p className="text-sm text-destructive">{error}</p>
            )}
          </div>
          <Button type="submit" disabled={isLoading} className="w-full">
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {loadingStage || 'Processing...'}
              </>
            ) : (
              <>
                Extract & Generate Queue
                <ArrowRight className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>
        </form>
        {isLoading && loadingStage && (
          <div className="mt-4 text-center">
            <p className="text-sm text-muted-foreground">
              This may take a minute for longer videos.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
