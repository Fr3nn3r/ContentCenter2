# Phase 6: UI Core - Research

**Researched:** 2026-01-11
**Domain:** React content management UI with data browsing and form handling
**Confidence:** HIGH

<research_summary>
## Summary

Researched the React ecosystem for building a content management UI with video input, inventory browser, and LinkedIn post preview. The standard approach in 2025 uses **Tailwind CSS v4 + Radix UI + shadcn/ui** for the component layer, **TanStack Table** for data display, **React Hook Form + Zod** for forms, and **Zustand** for client state.

Key finding: The project already has Tailwind v4 with `@tailwindcss/vite` plugin configured (Phase 1 decision). This research validates that stack choice and identifies the ecosystem libraries to complement it. For the inventory browser specifically, TanStack Table is headless and pairs perfectly with Tailwind - don't reach for a heavier solution like AG Grid.

**Primary recommendation:** Use shadcn/ui components (copy into project) + TanStack Table for inventory browser + React Hook Form with Zod resolver for video input. Keep routing simple with React Router v7 data APIs.
</research_summary>

<standard_stack>
## Standard Stack

The established libraries/tools for content management UIs in React:

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| tailwindcss | 4.x | Utility-first CSS | Already configured, 5x faster builds in v4 |
| @tailwindcss/vite | 4.x | Vite integration | Better DX than PostCSS plugin |
| react-router | 7.x | Routing | Stable, data APIs from Remix merger |
| @radix-ui/react-* | latest | Headless primitives | Accessibility built-in, 130M+ monthly downloads |

### Data Layer
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| @tanstack/react-table | 8.x | Data tables | Headless, works with any styling, sorting/filtering built-in |
| @tanstack/react-query | 5.x | Server state | Caching, deduplication, background refetch |
| zustand | 5.x | Client state | Tiny (1.5kb), no boilerplate, TypeScript-first |

### Forms
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| react-hook-form | 7.x | Form handling | Performant, minimal re-renders |
| @hookform/resolvers | 3.x | Zod integration | Project already uses Zod |

### UI Components
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| shadcn/ui | N/A (copy) | Pre-built components | Full control, Radix + Tailwind, editable |
| @radix-ui/react-dialog | 1.x | Modals | Accessible, keyboard support |
| @radix-ui/react-tabs | 1.x | Tab navigation | ARIA compliant |
| lucide-react | latest | Icons | Clean, consistent, tree-shakeable |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @tanstack/react-virtual | 3.x | Virtualization | Lists > 50 rows without pagination |
| tailwindcss-animate | 1.x | Animations | Required for shadcn/ui transitions |
| clsx + tailwind-merge | latest | Class utilities | Conditional styling |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| React Router | TanStack Router | TanStack has better types but steeper learning curve |
| shadcn/ui | Headless UI | Headless UI is lighter but less featured |
| TanStack Table | AG Grid | AG Grid is heavier, more features than needed |
| Zustand | Redux Toolkit | Redux has more boilerplate, overkill for this |

**Installation:**
```bash
npm install react-router @tanstack/react-table @tanstack/react-query zustand react-hook-form @hookform/resolvers lucide-react clsx tailwind-merge
```

**shadcn/ui Setup:**
```bash
npx shadcn@latest init
npx shadcn@latest add button card dialog input label tabs table
```
</standard_stack>

<architecture_patterns>
## Architecture Patterns

### Recommended Project Structure
```
src/
├── components/
│   ├── ui/              # shadcn/ui components (copied, editable)
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── dialog.tsx
│   │   ├── input.tsx
│   │   └── table.tsx
│   ├── video-input/     # Video URL input form
│   ├── inventory/       # Content inventory browser
│   └── post-preview/    # LinkedIn post preview
├── hooks/
│   ├── useVideoInput.ts
│   └── useInventory.ts
├── stores/
│   └── appStore.ts      # Zustand store
├── routes/
│   └── index.tsx        # Route definitions
└── lib/
    └── utils.ts         # cn() helper for Tailwind
```

### Pattern 1: TanStack Table with Tailwind
**What:** Headless table with custom styling via Tailwind
**When to use:** Any data display (inventory browser)
**Example:**
```typescript
// Source: TanStack Table docs
import { useReactTable, getCoreRowModel, flexRender } from '@tanstack/react-table'

const columns = [
  { accessorKey: 'title', header: 'Title' },
  { accessorKey: 'type', header: 'Type' },
  { accessorKey: 'timestamp', header: 'Timestamp' },
]

function InventoryTable({ data }) {
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  })

  return (
    <table className="w-full border-collapse">
      <thead>
        {table.getHeaderGroups().map(headerGroup => (
          <tr key={headerGroup.id} className="border-b">
            {headerGroup.headers.map(header => (
              <th key={header.id} className="px-4 py-2 text-left">
                {flexRender(header.column.columnDef.header, header.getContext())}
              </th>
            ))}
          </tr>
        ))}
      </thead>
      <tbody>
        {table.getRowModel().rows.map(row => (
          <tr key={row.id} className="border-b hover:bg-muted/50">
            {row.getVisibleCells().map(cell => (
              <td key={cell.id} className="px-4 py-2">
                {flexRender(cell.column.columnDef.cell, cell.getContext())}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
```

### Pattern 2: React Hook Form with Zod
**What:** Type-safe forms with Zod validation (project already uses Zod)
**When to use:** Any form (video URL input)
**Example:**
```typescript
// Source: React Hook Form docs
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const videoInputSchema = z.object({
  url: z.string().url('Invalid URL').regex(/youtube\.com|youtu\.be/, 'Must be YouTube URL'),
})

type VideoInput = z.infer<typeof videoInputSchema>

function VideoInputForm({ onSubmit }) {
  const { register, handleSubmit, formState: { errors } } = useForm<VideoInput>({
    resolver: zodResolver(videoInputSchema),
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input {...register('url')} placeholder="Paste YouTube URL" />
      {errors.url && <span>{errors.url.message}</span>}
      <button type="submit">Extract Content</button>
    </form>
  )
}
```

### Pattern 3: Zustand Store for UI State
**What:** Simple client state without boilerplate
**When to use:** UI state that persists across components (selected video, current tab)
**Example:**
```typescript
// Source: Zustand docs
import { create } from 'zustand'

interface AppState {
  selectedVideoId: string | null
  activeTab: 'inventory' | 'preview'
  setSelectedVideo: (id: string | null) => void
  setActiveTab: (tab: 'inventory' | 'preview') => void
}

export const useAppStore = create<AppState>((set) => ({
  selectedVideoId: null,
  activeTab: 'inventory',
  setSelectedVideo: (id) => set({ selectedVideoId: id }),
  setActiveTab: (tab) => set({ activeTab: tab }),
}))
```

### Pattern 4: React Router Data APIs
**What:** Loaders/actions for data fetching at route level
**When to use:** Page-level data requirements
**Example:**
```typescript
// Source: React Router v7 docs
import { createBrowserRouter, RouterProvider, useLoaderData } from 'react-router'

const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      {
        index: true,
        element: <VideoInput />,
      },
      {
        path: 'inventory/:videoId',
        element: <InventoryBrowser />,
        loader: async ({ params }) => {
          return fetchInventory(params.videoId)
        },
      },
    ],
  },
])
```

### Anti-Patterns to Avoid
- **Prop drilling UI state:** Use Zustand for shared UI state instead of passing through 5 components
- **Custom table implementation:** TanStack Table handles sorting, filtering, pagination - don't reinvent
- **Form state in useState:** React Hook Form handles form state more efficiently
- **Heavy component libraries:** MUI/Chakra add runtime CSS-in-JS overhead, stick with Tailwind
- **Client-side data fetching in useEffect:** Use TanStack Query or router loaders for caching/deduplication
</architecture_patterns>

<dont_hand_roll>
## Don't Hand-Roll

Problems that look simple but have existing solutions:

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Data table sorting/filtering | Custom sort functions | TanStack Table | Column types, multi-sort, filter functions are complex |
| Form validation | Custom validation hooks | React Hook Form + Zod | Re-render optimization, async validation, error handling |
| Modal dialogs | Custom portal + focus trap | Radix Dialog | Focus management, escape key, click-outside are tricky |
| Dropdown menus | Custom select | Radix Select/DropdownMenu | Keyboard navigation, ARIA, positioning |
| Tab navigation | Custom tab state | Radix Tabs | Keyboard arrows, ARIA roles |
| Server state caching | Manual fetch + useState | TanStack Query | Deduplication, background refetch, stale-while-revalidate |
| Virtualized lists | Manual windowing | TanStack Virtual | Smooth scrolling, variable heights, overscan |
| Toast notifications | Custom toast system | sonner or react-hot-toast | Queue management, animations, accessibility |

**Key insight:** Every piece of UI interaction has accessibility requirements (keyboard navigation, screen readers, focus management). Radix primitives implement these correctly. Custom implementations almost always miss edge cases.
</dont_hand_roll>

<common_pitfalls>
## Common Pitfalls

### Pitfall 1: TanStack Table Column Memoization
**What goes wrong:** Table re-renders on every state change, performance degrades
**Why it happens:** Column definitions recreated on each render
**How to avoid:** Wrap column definitions in useMemo
**Warning signs:** Slow typing in filter inputs, laggy sorting

```typescript
// WRONG - columns recreated every render
const columns = [{ accessorKey: 'title', header: 'Title' }]

// RIGHT - columns memoized
const columns = useMemo(() => [
  { accessorKey: 'title', header: 'Title' }
], [])
```

### Pitfall 2: Premature Virtualization
**What goes wrong:** Added complexity for no performance gain
**Why it happens:** Adding virtualization before hitting actual performance issues
**How to avoid:** Only virtualize when > 50 rows without pagination, or measured performance problem
**Warning signs:** Complex code for lists under 100 items

### Pitfall 3: Zustand Store Over-Subscription
**What goes wrong:** Components re-render when unrelated state changes
**Why it happens:** Selecting entire store instead of specific slices
**How to avoid:** Select only needed state with selector function
**Warning signs:** Components re-render when they shouldn't

```typescript
// WRONG - re-renders on ANY store change
const state = useAppStore()

// RIGHT - only re-renders when selectedVideoId changes
const selectedVideoId = useAppStore((state) => state.selectedVideoId)
```

### Pitfall 4: shadcn/ui Tailwind Plugin Missing
**What goes wrong:** Animations don't work, components look broken
**Why it happens:** Forgot to add tailwindcss-animate plugin
**How to avoid:** Run `npx shadcn@latest init` which configures it, or manually add plugin
**Warning signs:** Dialog transitions don't animate, missing hover states

### Pitfall 5: React Hook Form + Controlled Components
**What goes wrong:** Form doesn't update, validation doesn't trigger
**Why it happens:** Mixing controlled inputs with register()
**How to avoid:** Use Controller for complex components, register for native inputs
**Warning signs:** Input value doesn't match form state

```typescript
// For native inputs - use register
<input {...register('name')} />

// For complex components (Select, DatePicker) - use Controller
<Controller
  name="status"
  control={control}
  render={({ field }) => <Select {...field} options={options} />}
/>
```

### Pitfall 6: Dark Mode Variable Mismatch
**What goes wrong:** Colors look wrong in dark mode
**Why it happens:** CSS variables not defined for both light and dark
**How to avoid:** Define dark variants early when adding custom colors
**Warning signs:** Elements invisible or wrong color in dark mode
</common_pitfalls>

<code_examples>
## Code Examples

Verified patterns from official sources:

### shadcn/ui cn() Utility
```typescript
// Source: shadcn/ui setup
// src/lib/utils.ts
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

### TanStack Query Setup
```typescript
// Source: TanStack Query quick-start
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      gcTime: 1000 * 60 * 60, // 1 hour
    },
  },
})

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
}
```

### Radix Dialog with Tailwind
```typescript
// Source: Radix UI + shadcn/ui patterns
import * as Dialog from '@radix-ui/react-dialog'

function Modal({ open, onOpenChange, children }) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50" />
        <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-lg bg-white p-6 shadow-lg">
          {children}
          <Dialog.Close className="absolute right-4 top-4">
            <X className="h-4 w-4" />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
```

### Video Input Form Complete Example
```typescript
// Combines React Hook Form + Zod + shadcn/ui
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const schema = z.object({
  url: z.string()
    .url('Please enter a valid URL')
    .regex(/youtube\.com\/watch|youtu\.be\//, 'Must be a YouTube video URL'),
})

type FormData = z.infer<typeof schema>

export function VideoInputForm({ onSubmit }: { onSubmit: (url: string) => void }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  return (
    <form onSubmit={handleSubmit((data) => onSubmit(data.url))} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="url">YouTube Video URL</Label>
        <Input
          id="url"
          placeholder="https://youtube.com/watch?v=..."
          {...register('url')}
        />
        {errors.url && (
          <p className="text-sm text-destructive">{errors.url.message}</p>
        )}
      </div>
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Extracting...' : 'Extract Content'}
      </Button>
    </form>
  )
}
```
</code_examples>

<sota_updates>
## State of the Art (2025-2026)

What's changed recently:

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Tailwind v3 JS config | Tailwind v4 CSS-first config | Jan 2025 | `@import "tailwindcss"` replaces `@tailwind` directives |
| React Router v6 | React Router v7 | Nov 2024 | Remix merger brought data APIs (loaders/actions) |
| TanStack Query v4 | TanStack Query v5 | 2024 | Simplified API, better TypeScript |
| CSS-in-JS (Emotion/styled) | Tailwind + CSS variables | 2024-2025 | Zero runtime, better performance |
| MUI/Chakra | Radix + shadcn/ui | 2024-2025 | Lighter, more customizable, copy-paste model |

**New tools/patterns to consider:**
- **React 19 hooks:** `useTransition` for non-blocking updates, `useOptimistic` for instant feedback
- **shadcn/ui with Base UI:** New option to use Base UI instead of Radix as primitive layer
- **TanStack Start:** Full-stack framework option if project grows beyond SPA

**Deprecated/outdated:**
- **react-virtualized:** Use TanStack Virtual or react-window instead
- **Redux for client state:** Zustand or Jotai for simpler cases
- **Create React App:** Vite is the standard (project already uses Vite)
- **Tailwind v3 config format:** Migrate to v4 CSS-first
</sota_updates>

<open_questions>
## Open Questions

Things that couldn't be fully resolved:

1. **Routing granularity**
   - What we know: React Router v7 supports both simple and data-loaded routes
   - What's unclear: How many distinct routes does the UI need? (single page vs multi-page)
   - Recommendation: Start with single-page layout, add routes if navigation patterns emerge

2. **LinkedIn preview complexity**
   - What we know: Need to display post variations
   - What's unclear: How interactive should preview be? (read-only vs editable)
   - Recommendation: Start read-only, add editing based on usage patterns
</open_questions>

<sources>
## Sources

### Primary (HIGH confidence)
- /websites/react_dev - React 19 hooks, state management patterns
- /websites/tanstack_table - Table setup, sorting, filtering, column definitions
- /react-hook-form/documentation - Form setup with Zod resolver
- /pmndrs/zustand - Store setup, persist middleware, TypeScript patterns
- /websites/headlessui_com - Dialog, Menu, Tabs components
- /websites/radix-ui-primitives - Accessible component primitives
- /remix-run/react-router - React Router v7 data APIs, nested routes

### Secondary (MEDIUM confidence)
- [shadcn/ui vs Radix UI comparison 2025](https://javascript.plainenglish.io/shadcn-ui-vs-radix-ui-vs-tailwind-ui-which-should-you-choose-in-2025-b8b4cadeaa25) - Stack recommendation
- [React UI libraries 2025](https://makersden.io/blog/react-ui-libs-2025-comparing-shadcn-radix-mantine-mui-chakra) - Library comparison
- [React 19 features](https://react.dev/blog/2024/12/05/react-19) - New hooks documentation
- [Tailwind CSS v4](https://tailwindcss.com/blog/tailwindcss-v4) - v4 changes and migration
- [TanStack Router vs React Router](https://betterstack.com/community/comparisons/tanstack-router-vs-react-router/) - Routing comparison

### Tertiary (LOW confidence - needs validation)
- None - all findings verified with official sources
</sources>

<metadata>
## Metadata

**Research scope:**
- Core technology: React + TypeScript + Tailwind v4
- Ecosystem: TanStack (Table, Query), Radix UI, shadcn/ui, Zustand, React Hook Form
- Patterns: Data tables, forms, modals, state management, routing
- Pitfalls: Performance, accessibility, TypeScript integration

**Confidence breakdown:**
- Standard stack: HIGH - verified with Context7, widely used in 2025
- Architecture: HIGH - from official examples and docs
- Pitfalls: HIGH - documented in library docs and community
- Code examples: HIGH - from Context7/official sources

**Research date:** 2026-01-11
**Valid until:** 2026-02-11 (30 days - React ecosystem stable)
</metadata>

---

*Phase: 06-ui-core*
*Research completed: 2026-01-11*
*Ready for planning: yes*
