import { Layers } from 'lucide-react';

export function Header() {
  return (
    <header className="border-b border-border bg-background">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center gap-3">
          <Layers className="h-6 w-6 text-primary" />
          <h1 className="text-xl font-semibold">ContentCenter</h1>
        </div>
      </div>
    </header>
  );
}
