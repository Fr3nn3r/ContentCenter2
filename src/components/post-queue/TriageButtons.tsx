import { Button } from '@/components/ui/button';
import { Check, X, Clock } from 'lucide-react';
import { useAppStore, type TriageStatus } from '@/stores';
import { cn } from '@/lib/utils';

interface TriageButtonsProps {
  postId: string;
  currentStatus: TriageStatus;
}

export function TriageButtons({ postId, currentStatus }: TriageButtonsProps) {
  const setTriageStatus = useAppStore((s) => s.setTriageStatus);

  const handleTriage = (status: TriageStatus) => {
    // Toggle off if clicking same status
    if (currentStatus === status) {
      setTriageStatus(postId, 'pending');
    } else {
      setTriageStatus(postId, status);
    }
  };

  return (
    <div className="flex items-center gap-1">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleTriage('approved')}
        className={cn(
          'h-8 w-8 p-0',
          currentStatus === 'approved' && 'bg-green-100 text-green-700 hover:bg-green-200'
        )}
        title="Approve"
      >
        <Check className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleTriage('maybe')}
        className={cn(
          'h-8 w-8 p-0',
          currentStatus === 'maybe' && 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'
        )}
        title="Maybe"
      >
        <Clock className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleTriage('rejected')}
        className={cn(
          'h-8 w-8 p-0',
          currentStatus === 'rejected' && 'bg-red-100 text-red-700 hover:bg-red-200'
        )}
        title="Reject"
      >
        <X className="h-4 w-4" />
      </Button>
    </div>
  );
}
