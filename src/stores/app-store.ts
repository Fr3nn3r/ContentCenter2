import { create } from 'zustand';

export type AppView = 'queue' | 'input' | 'inventory';

export type TriageStatus = 'pending' | 'approved' | 'rejected' | 'maybe';

interface TriageDecision {
  postId: string;
  status: TriageStatus;
  decidedAt: string;
}

interface AppState {
  // Current view/tab - Queue is default (front and center per CONTEXT.md)
  currentView: AppView;
  setCurrentView: (view: AppView) => void;

  // Selected video for workflow context
  selectedVideoId: string | null;
  setSelectedVideoId: (id: string | null) => void;

  // Triage state - the core workflow per CONTEXT.md
  triageDecisions: Record<string, TriageDecision>;
  setTriageStatus: (postId: string, status: TriageStatus) => void;
  getTriageStatus: (postId: string) => TriageStatus;
  clearTriageDecisions: () => void;

  // Filter for queue view
  triageFilter: TriageStatus | 'all';
  setTriageFilter: (filter: TriageStatus | 'all') => void;

  // Loading states
  isProcessing: boolean;
  setIsProcessing: (loading: boolean) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  // View state - Queue is default
  currentView: 'queue',
  setCurrentView: (view) => set({ currentView: view }),

  // Video state
  selectedVideoId: null,
  setSelectedVideoId: (id) => set({ selectedVideoId: id }),

  // Triage state
  triageDecisions: {},
  setTriageStatus: (postId, status) =>
    set((state) => ({
      triageDecisions: {
        ...state.triageDecisions,
        [postId]: {
          postId,
          status,
          decidedAt: new Date().toISOString(),
        },
      },
    })),
  getTriageStatus: (postId) => {
    const decision = get().triageDecisions[postId];
    return decision?.status ?? 'pending';
  },
  clearTriageDecisions: () => set({ triageDecisions: {} }),

  // Filter state
  triageFilter: 'all',
  setTriageFilter: (filter) => set({ triageFilter: filter }),

  // Loading state
  isProcessing: false,
  setIsProcessing: (loading) => set({ isProcessing: loading }),
}));
