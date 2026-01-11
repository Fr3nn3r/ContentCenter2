import { Outlet } from 'react-router';
import { Header } from './Header';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAppStore, type AppView } from '@/stores';
import { useNavigate, useLocation } from 'react-router';
import { useEffect } from 'react';
import { ListChecks, Video, Database } from 'lucide-react';

// Queue is first - it's the star per CONTEXT.md
const viewToPath: Record<AppView, string> = {
  queue: '/',
  input: '/input',
  inventory: '/inventory',
};

const pathToView: Record<string, AppView> = {
  '/': 'queue',
  '/input': 'input',
  '/inventory': 'inventory',
};

export function AppShell() {
  const currentView = useAppStore((s) => s.currentView);
  const setCurrentView = useAppStore((s) => s.setCurrentView);
  const selectedVideoId = useAppStore((s) => s.selectedVideoId);
  const navigate = useNavigate();
  const location = useLocation();

  // Sync URL to store on navigation
  useEffect(() => {
    const view = pathToView[location.pathname];
    if (view && view !== currentView) {
      setCurrentView(view);
    }
  }, [location.pathname, currentView, setCurrentView]);

  const handleTabChange = (value: string) => {
    const view = value as AppView;
    setCurrentView(view);
    navigate(viewToPath[view]);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="container mx-auto px-4 py-6">
        <Tabs value={currentView} onValueChange={handleTabChange} className="w-full">
          <div className="flex items-center justify-between mb-6">
            <TabsList>
              <TabsTrigger value="queue" className="gap-2">
                <ListChecks className="h-4 w-4" />
                Post Queue
              </TabsTrigger>
              <TabsTrigger value="input" className="gap-2">
                <Video className="h-4 w-4" />
                Video Input
              </TabsTrigger>
              <TabsTrigger value="inventory" className="gap-2">
                <Database className="h-4 w-4" />
                Inventory
              </TabsTrigger>
            </TabsList>
            {selectedVideoId && (
              <span className="text-sm text-muted-foreground">
                Video: {selectedVideoId}
              </span>
            )}
          </div>
        </Tabs>
        <Outlet />
      </main>
    </div>
  );
}
