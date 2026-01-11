import { Card, CardContent } from '@/components/ui/card';
import { InventorySection } from './InventorySection';
import type { ContentInventory } from '@/schemas/content-inventory';

interface InventoryListProps {
  inventory: ContentInventory | null;
  isLoading?: boolean;
}

function ItemCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-md border bg-muted/30 p-3 text-sm">
      {children}
    </div>
  );
}

export function InventoryList({ inventory, isLoading }: InventoryListProps) {
  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-10 text-center text-muted-foreground">
          Loading inventory...
        </CardContent>
      </Card>
    );
  }

  if (!inventory) {
    return (
      <Card>
        <CardContent className="py-10 text-center text-muted-foreground">
          No inventory found. Extract content from a video first.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Hooks */}
      <InventorySection title="Hooks" count={inventory.hooks?.length ?? 0} defaultOpen>
        {inventory.hooks?.map((hook, i) => (
          <ItemCard key={i}>
            <p className="font-medium">{hook.quote}</p>
            <p className="text-xs text-muted-foreground mt-1">
              {hook.emotion} • {hook.hook_type}
            </p>
          </ItemCard>
        ))}
      </InventorySection>

      {/* Quotable Lines */}
      <InventorySection title="Quotable Lines" count={inventory.quotable_lines?.length ?? 0}>
        {inventory.quotable_lines?.map((quote, i) => (
          <ItemCard key={i}>
            <p className="italic">"{quote.quote}"</p>
            {quote.context && (
              <p className="text-xs text-muted-foreground mt-1">{quote.context}</p>
            )}
          </ItemCard>
        ))}
      </InventorySection>

      {/* Stories */}
      <InventorySection title="Stories" count={inventory.stories?.length ?? 0}>
        {inventory.stories?.map((story, i) => (
          <ItemCard key={i}>
            <p className="font-medium">{story.title || 'Untitled Story'}</p>
            <p className="text-muted-foreground mt-1">{story.setup}</p>
            {story.lesson_implied && (
              <p className="text-xs mt-2">Lesson: {story.lesson_implied}</p>
            )}
          </ItemCard>
        ))}
      </InventorySection>

      {/* Frameworks */}
      <InventorySection title="Frameworks" count={inventory.frameworks?.length ?? 0}>
        {inventory.frameworks?.map((framework, i) => (
          <ItemCard key={i}>
            <p className="font-medium">{framework.name}</p>
            {framework.components && (
              <ol className="list-decimal list-inside mt-1 text-muted-foreground">
                {framework.components.map((step, j) => (
                  <li key={j}>{step}</li>
                ))}
              </ol>
            )}
          </ItemCard>
        ))}
      </InventorySection>

      {/* Positions (includes contrarian takes) */}
      <InventorySection title="Positions" count={inventory.positions?.length ?? 0}>
        {inventory.positions?.map((pos, i) => (
          <ItemCard key={i}>
            {pos.in_response_to && (
              <p className="text-muted-foreground line-through">{pos.in_response_to}</p>
            )}
            <p className="font-medium mt-1">{pos.position}</p>
            <p className="text-xs text-muted-foreground mt-1">{pos.position_type}</p>
          </ItemCard>
        ))}
      </InventorySection>

      {/* Ideas */}
      <InventorySection title="Ideas" count={inventory.ideas?.length ?? 0}>
        {inventory.ideas?.map((idea, i) => (
          <ItemCard key={i}>
            <p className="font-medium">{idea.idea}</p>
            <p className="text-xs text-muted-foreground mt-1">{idea.domain}</p>
          </ItemCard>
        ))}
      </InventorySection>

      {/* Problem Solutions */}
      <InventorySection title="Problems Solved" count={inventory.problem_solutions?.length ?? 0}>
        {inventory.problem_solutions?.map((problem, i) => (
          <ItemCard key={i}>
            <p>{problem.problem}</p>
            {problem.solution && (
              <p className="text-xs text-muted-foreground mt-1">Solution: {problem.solution}</p>
            )}
          </ItemCard>
        ))}
      </InventorySection>

      {/* Data Points */}
      <InventorySection title="Data Points" count={inventory.data_points?.length ?? 0}>
        {inventory.data_points?.map((point, i) => (
          <ItemCard key={i}>
            <p>{point.claim}</p>
            {point.evidence && (
              <p className="text-xs text-muted-foreground mt-1">Evidence: {point.evidence}</p>
            )}
          </ItemCard>
        ))}
      </InventorySection>

      {/* Before/After */}
      <InventorySection title="Before/After" count={inventory.before_afters?.length ?? 0}>
        {inventory.before_afters?.map((ba, i) => (
          <ItemCard key={i}>
            <p className="text-muted-foreground">Before: {ba.before}</p>
            <p className="font-medium mt-1">After: {ba.after}</p>
          </ItemCard>
        ))}
      </InventorySection>

      {/* Lessons */}
      <InventorySection title="Lessons Learned" count={inventory.lessons?.length ?? 0}>
        {inventory.lessons?.map((lesson, i) => (
          <ItemCard key={i}>
            <p>{lesson.lesson}</p>
            {lesson.context && (
              <p className="text-xs text-muted-foreground mt-1">{lesson.context}</p>
            )}
          </ItemCard>
        ))}
      </InventorySection>

      {/* Tactical Advice */}
      <InventorySection title="Tactical Advice" count={inventory.tactical_advice?.length ?? 0}>
        {inventory.tactical_advice?.map((advice, i) => (
          <ItemCard key={i}>
            <p>{advice.advice}</p>
            {advice.context && (
              <p className="text-xs text-muted-foreground mt-1">{advice.context}</p>
            )}
          </ItemCard>
        ))}
      </InventorySection>

      {/* Analogies */}
      <InventorySection title="Analogies" count={inventory.analogies?.length ?? 0}>
        {inventory.analogies?.map((analogy, i) => (
          <ItemCard key={i}>
            <p className="italic">"{analogy.analogy_verbatim}"</p>
            <p className="text-xs text-muted-foreground mt-1">
              Explains: {analogy.concept_explained}
            </p>
          </ItemCard>
        ))}
      </InventorySection>
    </div>
  );
}
