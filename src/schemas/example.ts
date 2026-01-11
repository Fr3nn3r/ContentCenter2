import { z } from 'zod';

/**
 * Example schema demonstrating the Zod + structured output pattern.
 * This will be used to verify the schema registry and prompt system work together.
 */

export const ExampleOutput = z.object({
  /** A brief summary of the analyzed content */
  summary: z.string().describe('A brief summary of the analyzed content'),

  /** Key points extracted from the content */
  keyPoints: z.array(z.string()).describe('List of key points extracted'),

  /** Overall sentiment of the content */
  sentiment: z.enum(['positive', 'negative', 'neutral']).describe('Overall sentiment'),
});

export type ExampleOutput = z.infer<typeof ExampleOutput>;
