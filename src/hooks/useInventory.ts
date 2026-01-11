import { useQuery } from '@tanstack/react-query';
import { inventoryStorage } from '@/storage';
import { useAppStore } from '@/stores';

/**
 * Hook to load inventory for the selected video.
 */
export function useInventory() {
  const selectedVideoId = useAppStore((s) => s.selectedVideoId);

  return useQuery({
    queryKey: ['inventory', selectedVideoId],
    queryFn: async () => {
      if (!selectedVideoId) return null;
      const result = await inventoryStorage.load(selectedVideoId);
      if (!result.success) {
        throw new Error(result.error.message);
      }
      return result.data;
    },
    enabled: !!selectedVideoId,
  });
}
