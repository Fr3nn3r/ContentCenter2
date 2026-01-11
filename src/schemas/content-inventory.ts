import { z } from 'zod';

/**
 * Content Inventory Schemas for Extraction Pipeline
 *
 * Converted from Python Pydantic schema (scratch/schema.py) to TypeScript Zod.
 * Handles multi-topic content, philosophical/scientific content, and various position types.
 */

// =============================================================================
// ENUMS
// =============================================================================

export const SourceType = z.enum([
  'youtube_transcript',
  'podcast_transcript',
  'github_repo',
  'conversation',
  'lecture',
  'interview',
]).describe('Type of source content');

export type SourceType = z.infer<typeof SourceType>;

export const ContentRichness = z.enum([
  'high',
  'medium',
  'low',
]).describe('Overall content richness level');

export type ContentRichness = z.infer<typeof ContentRichness>;

export const HookType = z.enum([
  'question',
  'bold_claim',
  'story_open',
  'pain_callout',
  'counterintuitive',
  'metaphor',
  'data_hook',
  'mystery',
  'provocative',
]).describe('Type of attention-grabbing hook');

export type HookType = z.infer<typeof HookType>;

export const EmotionTag = z.enum([
  'curiosity',
  'fear',
  'aspiration',
  'surprise',
  'recognition',
  'urgency',
  'wonder',
  'confusion',
  'delight',
]).describe('Emotional response the content evokes');

export type EmotionTag = z.infer<typeof EmotionTag>;

export const EvidenceType = z.enum([
  'quote',
  'metric',
  'study',
  'example',
  'thought_experiment',
  'analogy',
  'historical',
  'personal_experience',
]).describe('Type of supporting evidence');

export type EvidenceType = z.infer<typeof EvidenceType>;

export const PositionType = z.enum([
  'contrarian',
  'synthesis',
  'extension',
  'prediction',
  'interpretation',
  'preference',
  'hypothesis',
]).describe('What kind of position: contrarian challenges convention, synthesis combines ideas, extension builds on existing, prediction claims future, interpretation reads evidence, preference is values-based, hypothesis is speculative');

export type PositionType = z.infer<typeof PositionType>;

// =============================================================================
// EXTRACTION METADATA
// =============================================================================

export const ExtractionMetadata = z.object({
  timestamp: z.string().nullable().optional().describe('Timestamp in transcript (e.g., "15:45")'),
  timestamp_end: z.string().nullable().optional().describe('End timestamp if item spans a range'),
  speaker: z.string().nullable().optional().describe('Speaker name if multi-speaker content'),
  idea_cluster: z.string().nullable().optional().describe('ID linking variants of the same idea'),
}).describe('Traceability metadata for every extracted item');

export type ExtractionMetadata = z.infer<typeof ExtractionMetadata>;

// =============================================================================
// ATTENTION GRABBERS
// =============================================================================

export const Hook = z.object({
  quote: z.string().describe('Verbatim quote that works as a hook'),
  hook_type: HookType,
  emotion: EmotionTag,
  why_it_works: z.string().describe('Brief explanation of why this hooks'),
  meta: ExtractionMetadata,
}).describe('Opening lines that grab attention. Verbatim from source.');

export type Hook = z.infer<typeof Hook>;

export const QuotableLine = z.object({
  quote: z.string().describe('Verbatim quote - must stand alone'),
  context: z.string().describe('What they were discussing'),
  theme: z.string().describe('Topic/theme this relates to'),
  meta: ExtractionMetadata,
}).describe('Standalone quotable lines. Punchy, shareable, verbatim.');

export type QuotableLine = z.infer<typeof QuotableLine>;

// =============================================================================
// NARRATIVE CONTENT
// =============================================================================

export const Story = z.object({
  title: z.string().describe('Short memorable title'),
  setup: z.string().describe('The situation/context'),
  tension: z.string().nullable().optional().describe('The problem/conflict/challenge'),
  turning_point: z.string().nullable().optional().describe('What changed'),
  outcome: z.string().nullable().optional().describe('What happened as a result'),
  lesson_verbatim: z.string().nullable().optional().describe('Verbatim quote of lesson if stated'),
  lesson_implied: z.string().nullable().optional().describe('The takeaway (can be inferred)'),
  meta: ExtractionMetadata,
}).describe('Narrative with setup, tension, and resolution.');

export type Story = z.infer<typeof Story>;

export const Framework = z.object({
  name: z.string().describe('Memorable name (speaker\'s or extractor-created)'),
  name_source: z.string().describe('"speaker_named" or "extractor_named"'),
  problem_it_solves: z.string().nullable().optional().describe('What problem this addresses'),
  components: z.array(z.string()).describe('The steps/components/elements'),
  components_verbatim: z.boolean().describe('True if verbatim from speaker'),
  origin_quote: z.string().nullable().optional().describe('Verbatim quote about origin/why'),
  meta: ExtractionMetadata,
}).describe('Named process, mental model, or methodology.');

export type Framework = z.infer<typeof Framework>;

// =============================================================================
// POSITIONS AND IDEAS
// =============================================================================

export const Position = z.object({
  position: z.string().describe('The position/argument being made'),
  position_verbatim: z.string().nullable().optional().describe('Verbatim quote if stated cleanly'),
  position_type: PositionType.describe('What kind of position'),
  in_response_to: z.string().nullable().optional().describe('What this is responding to (conventional wisdom, another view, a question)'),
  reasoning: z.string().nullable().optional().describe('Why they hold this position'),
  evidence: z.string().nullable().optional().describe('Supporting evidence'),
  evidence_type: EvidenceType.nullable().optional(),
  conventional_alternative: z.string().nullable().optional().describe('What most people believe (only if position_type is contrarian)'),
  meta: ExtractionMetadata,
}).describe('A stance, argument, or take on something. Contrarian is now just one type.');

export type Position = z.infer<typeof Position>;

export const Idea = z.object({
  idea: z.string().describe('The idea/concept/theory'),
  idea_verbatim: z.string().nullable().optional().describe('Verbatim quote if stated cleanly'),
  domain: z.string().describe('What field/area this belongs to'),
  elaboration: z.string().nullable().optional().describe('How they expand on the idea'),
  implications: z.array(z.string()).nullable().optional().describe('What follows from this idea'),
  connections: z.array(z.string()).nullable().optional().describe('Other ideas this connects to'),
  is_established: z.boolean().describe('True if accepted/established, False if speculative/novel'),
  attributed_to: z.string().nullable().optional().describe('If they credit someone else'),
  meta: ExtractionMetadata,
}).describe('Abstract concept, theory, or philosophical position. For content that isn\'t tactical/actionable.');

export type Idea = z.infer<typeof Idea>;

export const Explanation = z.object({
  what: z.string().describe('What is being explained'),
  explanation: z.string().describe('The explanation'),
  explanation_verbatim: z.string().nullable().optional().describe('Verbatim if stated cleanly'),
  mechanism: z.string().nullable().optional().describe('The causal mechanism if given'),
  analogy_used: z.string().nullable().optional().describe('Analogy they used to explain'),
  meta: ExtractionMetadata,
}).describe('How something works. Mechanisms, causes, processes.');

export type Explanation = z.infer<typeof Explanation>;

export const Distinction = z.object({
  term_a: z.string().describe('First term/concept'),
  term_b: z.string().describe('Second term/concept (often confused with A)'),
  distinction: z.string().describe('How they differ'),
  distinction_verbatim: z.string().nullable().optional().describe('Verbatim if stated cleanly'),
  why_it_matters: z.string().nullable().optional().describe('Why this distinction is important'),
  meta: ExtractionMetadata,
}).describe('"X is not Y" - important clarifications and differentiations.');

export type Distinction = z.infer<typeof Distinction>;

export const OpenQuestion = z.object({
  question: z.string().describe('The open question'),
  question_verbatim: z.string().nullable().optional().describe('Verbatim if asked explicitly'),
  domain: z.string().describe('What field/area this question belongs to'),
  why_unresolved: z.string().nullable().optional().describe('Why we don\'t know the answer yet'),
  candidate_answers: z.array(z.string()).nullable().optional().describe('Possible answers discussed'),
  stakes: z.string().nullable().optional().describe('Why answering this matters'),
  meta: ExtractionMetadata,
}).describe('Unresolved questions, areas of uncertainty, things they don\'t know.');

export type OpenQuestion = z.infer<typeof OpenQuestion>;

export const Debate = z.object({
  topic: z.string().describe('What the debate is about'),
  positions: z.array(z.string()).describe('The competing positions (2+)'),
  position_holders: z.array(z.string()).nullable().optional().describe('Who holds each position (if attributed)'),
  strongest_arguments: z.array(z.object({
    position: z.string().describe('The position'),
    argument: z.string().describe('The strongest argument for this position'),
  })).nullable().optional().describe('Best argument for each position'),
  speaker_stance: z.string().nullable().optional().describe('Which position the speaker favors, if any'),
  unresolved: z.boolean().describe('True if presented as genuinely open'),
  meta: ExtractionMetadata,
}).describe('Tension between positions. Captures both/all sides.');

export type Debate = z.infer<typeof Debate>;

// =============================================================================
// PROBLEM/SOLUTION
// =============================================================================

export const ProblemSolution = z.object({
  problem: z.string().describe('The problem in plain language'),
  problem_technical: z.string().nullable().optional().describe('Technical framing if applicable'),
  solution: z.string().describe('How they solved it'),
  solution_verbatim: z.string().nullable().optional().describe('Verbatim if stated cleanly'),
  why_it_worked: z.string().nullable().optional().describe('Why this worked'),
  meta: ExtractionMetadata,
}).describe('Specific problem and how they solved it.');

export type ProblemSolution = z.infer<typeof ProblemSolution>;

// =============================================================================
// EVIDENCE
// =============================================================================

export const DataPoint = z.object({
  claim: z.string().describe('The claim being made'),
  claim_verbatim: z.string().nullable().optional().describe('Verbatim if stated cleanly'),
  evidence: z.string().describe('The supporting evidence'),
  evidence_type: EvidenceType,
  source_cited: z.string().nullable().optional().describe('External source if cited'),
  meta: ExtractionMetadata,
}).describe('Specific claim backed by evidence.');

export type DataPoint = z.infer<typeof DataPoint>;

// =============================================================================
// TRANSFORMATIONS
// =============================================================================

export const BeforeAfter = z.object({
  before: z.string().describe('The before state'),
  after: z.string().describe('The after state'),
  what_changed: z.string().describe('What changed between before and after'),
  before_verbatim: z.string().nullable().optional().describe('Verbatim quote of before state'),
  after_verbatim: z.string().nullable().optional().describe('Verbatim quote of after state'),
  meta: ExtractionMetadata,
}).describe('Transformation or contrast.');

export type BeforeAfter = z.infer<typeof BeforeAfter>;

// =============================================================================
// WISDOM
// =============================================================================

export const Lesson = z.object({
  lesson: z.string().describe('The lesson or piece of wisdom'),
  lesson_verbatim: z.string().nullable().optional().describe('Verbatim quote if stated'),
  context: z.string().describe('What experience taught them this'),
  meta: ExtractionMetadata,
}).describe('Explicit lesson or piece of wisdom shared.');

export type Lesson = z.infer<typeof Lesson>;

export const TacticalAdvice = z.object({
  advice: z.string().describe('The advice'),
  advice_verbatim: z.string().nullable().optional().describe('Verbatim quote if stated'),
  context: z.string().describe('When/where this applies'),
  prerequisite: z.string().nullable().optional().describe('What needs to be true'),
  meta: ExtractionMetadata,
}).describe('Specific, actionable advice.');

export type TacticalAdvice = z.infer<typeof TacticalAdvice>;

// =============================================================================
// LANGUAGE
// =============================================================================

export const Analogy = z.object({
  analogy_verbatim: z.string().describe('Verbatim quote of the analogy'),
  concept_explained: z.string().describe('What concept this illuminates'),
  why_it_works: z.string().nullable().optional().describe('Why this analogy is effective'),
  meta: ExtractionMetadata,
}).describe('Memorable comparison or metaphor.');

export type Analogy = z.infer<typeof Analogy>;

export const Question = z.object({
  question_verbatim: z.string().describe('Verbatim question posed by speaker'),
  context: z.string().describe('What prompted this question'),
  implicit_answer: z.string().nullable().optional().describe('Answer implied by speaker'),
  meta: ExtractionMetadata,
}).describe('Thought-provoking question posed by speaker.');

export type Question = z.infer<typeof Question>;

// =============================================================================
// META SCHEMAS
// =============================================================================

export const SourceMeta = z.object({
  source_type: SourceType,
  title: z.string().nullable().optional().describe('Title of the source content'),
  speakers: z.array(z.string()).nullable().optional().describe('All speakers (for multi-speaker)'),
  primary_speaker: z.string().nullable().optional().describe('Main speaker if there is one'),
  speaker_context: z.string().nullable().optional().describe('Who are these people (1-2 sentences)'),
  url: z.string().nullable().optional().describe('URL of the source content'),
  duration_minutes: z.number().nullable().optional().describe('Duration in minutes'),
  topics: z.array(z.string()).describe('All major topics covered'),
  primary_topic: z.string().nullable().optional().describe('Main topic if there is one'),
  tone: z.string().describe('"tactical" | "philosophical" | "storytelling" | "debate" | "educational" | "exploratory" | "technical"'),
  content_richness: ContentRichness,
  richness_notes: z.string().nullable().optional().describe('Notes on content richness assessment'),
}).describe('Metadata about the source content.');

export type SourceMeta = z.infer<typeof SourceMeta>;

export const CentralArgument = z.object({
  argument: z.string().describe('One-sentence summary'),
  argument_verbatim: z.string().nullable().optional().describe('Verbatim if stated explicitly'),
  scope: z.string().nullable().optional().describe('What portion of content this covers'),
  meta: ExtractionMetadata,
}).describe('A central argument or thesis (if one exists). Optional and can be multiple.');

export type CentralArgument = z.infer<typeof CentralArgument>;

// =============================================================================
// COMPLETE INVENTORY
// =============================================================================

export const ContentInventory = z.object({
  // Meta
  meta: SourceMeta.describe('Source metadata'),

  // Central arguments (optional, can be empty, can be multiple)
  central_arguments: z.array(CentralArgument).default([]).describe('Central arguments or theses'),

  // Attention grabbers
  hooks: z.array(Hook).default([]).describe('Opening lines that grab attention'),
  quotable_lines: z.array(QuotableLine).default([]).describe('Standalone quotable lines'),

  // Narrative content
  stories: z.array(Story).default([]).describe('Narratives with setup, tension, resolution'),

  // Structured thinking
  frameworks: z.array(Framework).default([]).describe('Named processes, mental models, methodologies'),

  // Positions and ideas
  positions: z.array(Position).default([]).describe('Stances, arguments, takes'),
  ideas: z.array(Idea).default([]).describe('Abstract concepts, theories, philosophical positions'),
  explanations: z.array(Explanation).default([]).describe('How things work'),
  distinctions: z.array(Distinction).default([]).describe('Important clarifications and differentiations'),
  debates: z.array(Debate).default([]).describe('Tensions between positions'),
  open_questions: z.array(OpenQuestion).default([]).describe('Unresolved questions'),

  // Problem/solution
  problem_solutions: z.array(ProblemSolution).default([]).describe('Problems and their solutions'),

  // Evidence and data
  data_points: z.array(DataPoint).default([]).describe('Claims backed by evidence'),

  // Transformations
  before_afters: z.array(BeforeAfter).default([]).describe('Transformations and contrasts'),

  // Wisdom and advice
  lessons: z.array(Lesson).default([]).describe('Explicit lessons and wisdom'),
  tactical_advice: z.array(TacticalAdvice).default([]).describe('Specific, actionable advice'),

  // Language and framing
  analogies: z.array(Analogy).default([]).describe('Memorable comparisons and metaphors'),
  questions: z.array(Question).default([]).describe('Thought-provoking questions posed'),

  // Variant tracking
  idea_clusters: z.array(z.object({
    cluster_id: z.string().describe('The cluster identifier'),
    item_refs: z.array(z.string()).describe('List of item references in this cluster'),
  })).nullable().optional().describe('Groups of related items by cluster ID'),

  // Quality signals
  extraction_notes: z.string().nullable().optional().describe('Notes about the extraction process'),
}).describe('Complete content inventory extracted from a single source. Universal interface between extraction and generation.');

export type ContentInventory = z.infer<typeof ContentInventory>;
