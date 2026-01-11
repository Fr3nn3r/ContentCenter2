import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { getTranscript } from '@/services';
import { extractContent } from '@/lib/extraction';
import { runStrategist } from '@/lib/strategist';
import { useAppStore } from '@/stores';
import { useNavigate } from 'react-router';
import { strategyStorage } from '@/storage';

type PipelineStage = 'idle' | 'transcript' | 'extraction' | 'strategist' | 'saving' | 'complete';

const stageLabels: Record<PipelineStage, string> = {
  idle: '',
  transcript: 'Fetching transcript...',
  extraction: 'Extracting content inventory...',
  strategist: 'Generating post queue...',
  saving: 'Saving results...',
  complete: 'Complete!',
};

export function useContentPipeline() {
  const [stage, setStage] = useState<PipelineStage>('idle');
  const queryClient = useQueryClient();
  const setSelectedVideoId = useAppStore((s) => s.setSelectedVideoId);
  const setCurrentView = useAppStore((s) => s.setCurrentView);
  const clearTriageDecisions = useAppStore((s) => s.clearTriageDecisions);
  const navigate = useNavigate();

  const mutation = useMutation({
    mutationFn: async (url: string) => {
      console.log('[Pipeline] Starting with URL:', url);

      // Stage 1: Fetch transcript
      setStage('transcript');
      console.log('[Pipeline] Fetching transcript...');
      const transcriptResult = await getTranscript(url);
      console.log('[Pipeline] Transcript result:', transcriptResult.success);
      if (!transcriptResult.success) {
        throw new Error(transcriptResult.error.message);
      }
      const transcript = transcriptResult.data;

      // Concatenate segments into full transcript text
      const transcriptText = transcript.segments.map((s) => s.text).join(' ');

      // Stage 2: Extract content inventory
      setStage('extraction');
      const extractionResult = await extractContent({
        transcript: transcriptText,
        url,
      });
      if (!extractionResult.success) {
        throw new Error(extractionResult.error.message);
      }
      const { inventory } = extractionResult.data;

      // Stage 3: Run strategist to generate post queue
      setStage('strategist');
      const strategyResult = await runStrategist(inventory);
      if (!strategyResult.success) {
        throw new Error(strategyResult.error); // StrategistResult.error is a string
      }
      const strategy = strategyResult.data;

      // Stage 4: Save strategy output
      setStage('saving');
      await strategyStorage.save(transcript.videoId, strategy);

      setStage('complete');
      return { videoId: transcript.videoId, strategy };
    },
    onSuccess: ({ videoId }) => {
      // Clear previous triage decisions for fresh start
      clearTriageDecisions();

      // Update selected video
      setSelectedVideoId(videoId);

      // Invalidate queries
      queryClient.invalidateQueries({ queryKey: ['strategy'] });

      // Navigate to Queue (the star of the show)
      setCurrentView('queue');
      navigate('/');
    },
    onSettled: () => {
      setStage('idle');
    },
  });

  return {
    runPipeline: mutation.mutateAsync,
    isPending: mutation.isPending,
    error: mutation.error,
    stage,
    stageLabel: stageLabels[stage],
  };
}
