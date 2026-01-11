import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronDown, ChevronRight } from 'lucide-react';

interface InventorySectionProps {
  title: string;
  count: number;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

export function InventorySection({ title, count, children, defaultOpen = false }: InventorySectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  if (count === 0) return null;

  return (
    <Card>
      <CardHeader className="py-3">
        <Button
          variant="ghost"
          className="w-full justify-start p-0 h-auto font-normal hover:bg-transparent"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? (
            <ChevronDown className="h-4 w-4 mr-2" />
          ) : (
            <ChevronRight className="h-4 w-4 mr-2" />
          )}
          <CardTitle className="text-base">
            {title} <span className="text-muted-foreground font-normal">({count})</span>
          </CardTitle>
        </Button>
      </CardHeader>
      {isOpen && (
        <CardContent className="pt-0">
          <div className="space-y-2">
            {children}
          </div>
        </CardContent>
      )}
    </Card>
  );
}
