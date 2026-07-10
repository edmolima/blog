# Editorial post page — *Hard Questions* style

**Date:** 2026-07-10
**Status:** Approved (design)
**Reference:** https://www.anthropic.com/news/hard-questions

## Goal

Redesign the blog post page (`/posts/[slug]`) to have the editorial character of
Anthropic's *Hard Questions* article page: a category eyebrow, a large clean serif
display title, a standfirst/deck, a byline with a divider rule, a warm cream
background, and a wider, airier reading column.

The site already uses a serif typeface (Lora) globally, so this work is about
**layout, hierarchy, spacing, and palette** — not swapping fonts.

## Non-goals

- No new font. Lora (serif) stays.
- No changes to MDX authoring format. Posts are not edited.
- No redesign of the article body's `.prose` internals beyond the wider column.
- No dark-mode palette change (dark stays `#121212` / `#E6E6E6`).
- No unrelated refactoring of nav, footer, RSS, sitemap, or OG route.

## Decisions (from brainstorming)

1. **Scope:** full editorial layout (hero + width + palette), not just typography.
2. **Width:** widen the reading column for **posts only** (~672px); home/tags stay narrow.
3. **Palette:** warm cream background **site-wide in light mode**; dark unchanged.
4. **Hero elements:** eyebrow category, large display title, byline + divider rule,
   and a lead/deck.
5. **Lead source:** use each post's existing `summary` metadata as the deck
   (reliable, every post has one; no MDX changes). Not auto-detected first paragraph.
6. **Tags:** the full tag list moves to the **end of the article**; the header shows
   only the eyebrow (first tag). The current top tag row is removed.

## Design

### Palette (light mode)

- Background: `#F8F8F8` → **`#F5F2E9`** (warm cream).
- Text: unchanged `#2E2E2E`.
- Accent: unchanged coral `rgb(255,111,97)`.
- Update the light `theme-color` meta tag in `layout.tsx` from `#F8F8F8` → `#F5F2E9`.
- Dark mode: unchanged (`#121212` bg, `#E6E6E6` text).

The background lives in the `<html>`/`<body>` className in `layout.tsx`
(`bg-[#F8F8F8] dark:bg-[#121212]`). Only the light token changes.

### Width

Today `max-w-xl` (576px) is hardcoded on `<body>` in `layout.tsx`, constraining
everything (nav, children, footer).

- Remove `max-w-xl` from `<body>`. Give the body a comfortable outer max
  (`max-w-2xl`, ~672px) so nav/footer and post content align to the post width.
- Non-post pages (`app/page.tsx`, `app/tags/page.tsx`, `app/tags/[tag]/page.tsx`)
  wrap their own content in a `max-w-xl` container so lists stay narrow.
- Post page content spans the full `max-w-2xl`.
- Accepted tradeoff: on narrow (non-post) pages the nav sits slightly wider than the
  list content. This is normal in editorial layouts and acceptable.

### Hero header (`app/posts/[slug]/page.tsx`)

Replaces the current title/byline/tags block. Top to bottom:

1. **Eyebrow** — `post.metadata.tags?.[0]`, if present. Uppercase, `text-xs`,
   `tracking-widest`, muted or coral, linked to `/tags/<tag>`. Rendered only when a
   tag exists.
2. **Display title** — `post.metadata.title`. Serif, `clamp(2.25rem, 6vw, 3.5rem)`,
   font-weight ~500, left-aligned, tight leading, `text-wrap: balance`.
   **No coral underline** (removed).
3. **Deck** — `post.metadata.summary`. Larger muted serif (`text-lg md:text-xl`,
   `#555555` / dark `#B3B3B3`), comfortable leading. Rendered only when summary exists.
4. **Byline + rule** — "Edmo Lima · <formatted date>" in `text-sm` muted, followed by a
   thin horizontal rule (`border-b border-black/10 dark:border-white/10`) with vertical
   padding, separating the header from the body.

Date formatting unchanged (`toLocaleString('pt-BR', { month: 'long', year: 'numeric' })`).

### Tags at bottom

After `<article>`, render the full tag list (the block currently at the top):
"tags: tag1, tag2, …", each linked to `/tags/<tag>`, same styling as today, with top
spacing/rule to set it off from the article. `role="list"` / `aria-label` preserved.

### Preserved as-is

- Both JSON-LD `<script>` blocks (BlogPosting + BreadcrumbList).
- `generateStaticParams`, `generateMetadata`.
- `.prose` body styles (the body just inherits the wider column).

### CSS (`app/globals.css`)

Add small utilities as needed for the eyebrow, deck, and display title (letter-spacing,
clamp sizing, weight). Reuse existing serif stack. No changes to `.prose` typography.

## Files touched

| File | Change |
|------|--------|
| `src/app/layout.tsx` | Cream light bg; move `max-w-xl` off body → `max-w-2xl`; update light `theme-color`. |
| `src/app/posts/[slug]/page.tsx` | New editorial hero (eyebrow, title, deck, byline+rule); tags moved to bottom. |
| `src/app/page.tsx` | Wrap content in `max-w-xl`. |
| `src/app/tags/page.tsx` | Wrap content in `max-w-xl`. |
| `src/app/tags/[tag]/page.tsx` | Wrap content in `max-w-xl`. |
| `src/app/globals.css` | Eyebrow/deck/title utilities; cream-related tweaks if needed. |

## Verification

- `npm run build` succeeds; `npm run lint` clean.
- Post page renders: eyebrow (first tag) → large clean title (no underline) → deck
  (summary) → byline + rule → article body → tag list at bottom.
- Light mode shows cream `#F5F2E9`; dark mode unchanged.
- Home and tag pages remain in the narrow `max-w-xl` column.
- A post with no tags hides the eyebrow; a post with no summary hides the deck (verify
  no empty gaps). All current posts have both, but the guards must hold.
- Existing links/underline hover behavior and `.prose` styling still work.

## Edge cases

- **No tags:** eyebrow and bottom tag list are both omitted.
- **No summary:** deck omitted; header collapses to eyebrow + title + byline + rule.
- **Long titles:** `text-wrap: balance` + clamp keep them readable on mobile.
