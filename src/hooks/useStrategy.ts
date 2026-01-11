import { useQuery } from '@tanstack/react-query';
import { strategyStorage } from '@/storage';
import { useAppStore, type TriageStatus } from '@/stores';
import type { LinkedInStrategyOutput } from '@/schemas/linkedin-strategy';

/**
 * Hook to load strategy for the selected video.
 */
export function useStrategy() {
  const selectedVideoId = useAppStore((s) => s.selectedVideoId);

  return useQuery({
    queryKey: ['strategy', selectedVideoId],
    queryFn: async () => {
      if (!selectedVideoId) return null;
      const result = await strategyStorage.load(selectedVideoId);
      if (!result.success) {
        throw new Error(result.error.message);
      }
      return result.data as LinkedInStrategyOutput | null;
    },
    enabled: !!selectedVideoId,
  });
}

/**
 * Hook to get post queue items with triage status.
 */
export function usePostQueue() {
  const { data: strategy, ...rest } = useStrategy();
  const triageDecisions = useAppStore((s) => s.triageDecisions);
  const triageFilter = useAppStore((s) => s.triageFilter);

  // Enrich posts with triage status
  const posts = (strategy?.post_queue ?? []).map((post) => ({
    ...post,
    triageStatus: (triageDecisions[post.post_id]?.status ?? 'pending') as TriageStatus,
  }));

  // Apply filter
  const filteredPosts = triageFilter === 'all'
    ? posts
    : posts.filter((post) => post.triageStatus === triageFilter);

  // Sort by priority score (highest first)
  const sortedPosts = [...filteredPosts].sort((a, b) => b.priority_score - a.priority_score);

  // Stats for filter badges
  const stats = {
    total: posts.length,
    pending: posts.filter((p) => p.triageStatus === 'pending').length,
    approved: posts.filter((p) => p.triageStatus === 'approved').length,
    rejected: posts.filter((p) => p.triageStatus === 'rejected').length,
    maybe: posts.filter((p) => p.triageStatus === 'maybe').length,
  };

  return {
    ...rest,
    data: sortedPosts,
    strategy,
    stats,
  };
}
