# Editorial Post Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign `/posts/[slug]` with an Anthropic *Hard Questions*-style editorial layout — category eyebrow, large clean serif title, summary-as-deck, byline + divider, a warm cream site background (light mode), and a wider reading column for posts only.

**Architecture:** Pure Next.js App Router + Tailwind v4 + a few CSS utilities in `globals.css`. No new dependencies, no font change (Lora serif is already global). Three reviewable units: (1) cream palette, (2) width plumbing, (3) the editorial hero + CSS utilities.

**Tech Stack:** Next.js 16, React 19, Tailwind CSS v4, next-mdx-remote, Geist (variable, unused for display — Lora is the serif). No test runner exists in this repo.

**Verification note:** This repo has no unit-test framework (`package.json` scripts are only `dev`/`build`/`start`/`lint`). Verification per task is therefore: `npm run build` succeeds, `npm run lint` is clean, and a described manual visual check against `npm run dev`. This is the honest verification surface for a CSS/layout change — do not add a test runner for this plan.

## Global Constraints

- Serif typeface stays **Lora** (already global via `globals.css`). No font swap.
- Dark mode palette is **unchanged**: bg `#121212`, text `#E6E6E6`.
- Accent color is coral `rgb(255,111,97)` / `#FF6F61` — reuse it, don't introduce new accents.
- Cream light background token is exactly **`#F5F2E9`**.
- Post reading column is **`max-w-2xl`**; non-post pages stay **`max-w-xl`**.
- Do not touch JSON-LD schema blocks, `generateMetadata`, `generateStaticParams`, RSS, sitemap, or the OG route.
- All accessibility attributes (`role`, `aria-label`, `dateTime`) must be preserved.
- Commit after each task with a clear message.

---

### Task 1: Cream light-mode background

**Files:**
- Modify: `src/app/layout.tsx:74` (html className bg token)
- Modify: `src/app/layout.tsx:83` (light `theme-color` meta)

**Interfaces:**
- Consumes: nothing.
- Produces: the `#F5F2E9` light background that all later visual checks assume.

- [ ] **Step 1: Change the html background token**

In `src/app/layout.tsx`, the `<html>` className string (line ~74) currently reads:

```
'text-[#2E2E2E] bg-[#F8F8F8] dark:text-[#E6E6E6] dark:bg-[#121212]',
```

Change `bg-[#F8F8F8]` → `bg-[#F5F2E9]`. Leave text and dark tokens untouched:

```
'text-[#2E2E2E] bg-[#F5F2E9] dark:text-[#E6E6E6] dark:bg-[#121212]',
```

- [ ] **Step 2: Update the light theme-color meta**

In `src/app/layout.tsx` (line ~83):

```tsx
<meta name="theme-color" content="#F8F8F8" media="(prefers-color-scheme: light)" />
```

Change to:

```tsx
<meta name="theme-color" content="#F5F2E9" media="(prefers-color-scheme: light)" />
```

Leave the dark `theme-color` (`#121212`) unchanged.

- [ ] **Step 3: Build**

Run: `npm run build`
Expected: build completes with no errors.

- [ ] **Step 4: Visual check**

Run: `npm run dev`, open `http://localhost:3000` in light mode.
Expected: page background is warm cream (`#F5F2E9`), not grey. Toggle dark mode → still `#121212`. Text remains readable `#2E2E2E`.

- [ ] **Step 5: Commit**

```bash
git add src/app/layout.tsx
git commit -m "feat: warm cream background in light mode"
```

---

### Task 2: Widen posts, keep other pages narrow

**Files:**
- Modify: `src/app/layout.tsx:107` (body max-width)
- Modify: `src/app/page.tsx:45-74` (wrap content in `max-w-xl`)
- Modify: `src/app/tags/page.tsx:23-47` (wrap content in `max-w-xl`)
- Modify: `src/app/tags/[tag]/page.tsx:50-97` (wrap content in `max-w-xl`)

**Interfaces:**
- Consumes: nothing from Task 1 beyond the same file.
- Produces: `<body>` is `max-w-2xl`; the post route (unwrapped) fills it, while home and both tag pages self-constrain to `max-w-xl`. Task 3's post page relies on the body being `max-w-2xl`.

- [ ] **Step 1: Widen the body container**

In `src/app/layout.tsx` (line ~107):

```tsx
<body className="antialiased max-w-xl mx-4 mt-4 md:mt-8 lg:mx-auto">
```

Change `max-w-xl` → `max-w-2xl`:

```tsx
<body className="antialiased max-w-2xl mx-4 mt-4 md:mt-8 lg:mx-auto">
```

- [ ] **Step 2: Constrain the home page**

In `src/app/page.tsx`, wrap the visible `<section aria-label="Main content">…</section>` (lines ~61-73) in a `max-w-xl` div. Leave the two JSON-LD `<script>` blocks outside the wrapper. Result:

```tsx
      <div className="max-w-xl">
        <section aria-label="Main content">
          <h1 className="mb-6 md:mb-8 font-semibold tracking-wide" style={{ color: '#FF6F61', fontSize: '4rem' }}>
            Looped by Edmo
          </h1>
          <p className="mb-4 text-base md:text-lg leading-relaxed">
            {`What I'm learning, what I know, and what I'm learning again.
            Essays on timeless fundamentals and evolving ideas in software engineering.`}
          </p>
          <div className="my-6 md:my-8">
            <h2 className="mb-3 md:mb-4 text-xl md:text-2xl underline decoration-black dark:decoration-white decoration-1 underline-offset-5" style={{ color: '#FF6F61' }}>Articles</h2>
            <BlogPosts />
          </div>
        </section>
      </div>
```

- [ ] **Step 3: Constrain the tags index page**

In `src/app/tags/page.tsx`, change the outer `<section>` opening tag (line ~24) to add the width class:

```tsx
    <section className="max-w-xl">
```

(The section currently has no className; the closing `</section>` is unchanged.)

- [ ] **Step 4: Constrain the single-tag page**

In `src/app/tags/[tag]/page.tsx`, change the outer `<section>` opening tag (line ~51) to add the width class:

```tsx
    <section className="max-w-xl">
```

- [ ] **Step 5: Build**

Run: `npm run build`
Expected: build completes with no errors.

- [ ] **Step 6: Visual check**

Run `npm run dev`. Verify:
- A post page (`/posts/micro-commits`) content spans the wider `max-w-2xl` column.
- Home (`/`), `/tags`, and a tag page (`/tags/...`) keep the narrow `max-w-xl` measure, left-aligned under the nav.
- Nav and footer sit at `max-w-2xl` (slightly wider than list content on narrow pages — expected and accepted).

- [ ] **Step 7: Commit**

```bash
git add src/app/layout.tsx src/app/page.tsx src/app/tags/page.tsx "src/app/tags/[tag]/page.tsx"
git commit -m "feat: wider reading column for posts, narrow for other pages"
```

---

### Task 3: Editorial hero header + tags at bottom

**Files:**
- Modify: `src/app/posts/[slug]/page.tsx:145-177` (replace title/byline/tags block)
- Modify: `src/app/globals.css` (add `.eyebrow`, `.post-title`, `.deck` utilities near `.title` at line ~451)

**Interfaces:**
- Consumes: `post.metadata` fields `title` (string), `summary` (string), `publishedAt` (ISO string), `tags` (string[] | undefined) — already provided by `getBlogPosts()`.
- Produces: final post layout. No downstream tasks.

- [ ] **Step 1: Add CSS utilities**

In `src/app/globals.css`, immediately after the existing `.title { text-wrap: balance; }` rule (line ~451-453), add:

```css
.eyebrow {
  display: inline-block;
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.15em;
  font-weight: 600;
}

.post-title {
  font-size: clamp(2.25rem, 6vw, 3.5rem);
  line-height: 1.1;
}

.deck {
  font-size: 1.125rem;
  line-height: 1.6;
}

@media (min-width: 768px) {
  .deck {
    font-size: 1.25rem;
  }
}
```

Do not modify the existing `.title` font-family rule (line ~456) — `.post-title` is used alongside `.title`, which already supplies the Lora serif stack and `text-wrap: balance`.

- [ ] **Step 2: Replace the header block in the post page**

In `src/app/posts/[slug]/page.tsx`, replace the current block from the `<h1 …>` (line ~145) through the closing `</article>` (line ~177) — i.e. the title, the byline `<div>`, the tags `<div>`, and the `<article>` — with this. Note the tag list now lives **after** `</article>`:

```tsx
      <header className="mb-8 md:mb-10">
        {post.metadata.tags && post.metadata.tags.length > 0 && (
          <Link
            href={`/tags/${post.metadata.tags[0]}`}
            className="no-underline eyebrow text-[#FF6F61]"
            aria-label={`View posts tagged with ${post.metadata.tags[0]}`}
          >
            {post.metadata.tags[0]}
          </Link>
        )}
        <h1 className="title post-title font-medium tracking-tight mt-2 mb-4">
          {post.metadata.title}
        </h1>
        {post.metadata.summary && (
          <p className="deck text-[#555555] dark:text-[#B3B3B3]">
            {post.metadata.summary}
          </p>
        )}
        <div className="mt-5 md:mt-6 pb-4 border-b border-black/10 dark:border-white/10 text-sm text-[#555555] dark:text-[#B3B3B3]">
          <span>Edmo Lima</span>
          <span aria-hidden="true"> · </span>
          <time dateTime={post.metadata.publishedAt}>
            {new Date(post.metadata.publishedAt).toLocaleString('pt-BR', { month: 'long', year: 'numeric' })}
          </time>
        </div>
      </header>
      <article className="prose">
        <CustomMDX source={post.content} />
      </article>
      {post.metadata.tags && post.metadata.tags.length > 0 && (
        <div className="mt-10 pt-6 border-t border-black/10 dark:border-white/10 text-sm" role="list" aria-label="Post tags">
          <span className="text-[#555555] dark:text-[#B3B3B3]">tags: </span>
          {post.metadata.tags.map((tag, index) => (
            <span key={tag} role="listitem">
              <Link
                href={`/tags/${tag}`}
                className="text-[#2E2E2E] dark:text-[#E6E6E6] hover:underline hover:decoration-[rgb(255,111,97)]"
                aria-label={`View posts tagged with ${tag}`}
              >
                {tag}
              </Link>
              {index < (post.metadata.tags?.length ?? 0) - 1 && <span className="text-[#555555] dark:text-[#B3B3B3]">, </span>}
            </span>
          ))}
        </div>
      )}
```

The `<section>` wrapper and the two JSON-LD `<script>` blocks above line 145 stay exactly as they are. `Link` is already imported (line 4).

- [ ] **Step 3: Build**

Run: `npm run build`
Expected: build completes with no errors and no TypeScript complaints.

- [ ] **Step 4: Lint**

Run: `npm run lint`
Expected: no errors.

- [ ] **Step 5: Visual check**

Run `npm run dev`, open `/posts/micro-commits` (has tags + summary). Verify top-to-bottom:
1. Small uppercase coral eyebrow = the first tag, links to its tag page.
2. Large clean serif title (`clamp` scales with viewport), **no coral underline**.
3. Deck = the post summary, larger and muted.
4. Byline "Edmo Lima · <month year>" with a thin rule below it.
5. Article body in the wider column.
6. Full tag list at the very bottom, above the footer, separated by a top rule.

Resize to mobile width: title stays readable, no horizontal scroll.

- [ ] **Step 6: Commit**

```bash
git add "src/app/posts/[slug]/page.tsx" src/app/globals.css
git commit -m "feat: editorial hero header for post pages, tags at bottom"
```

---

## Self-Review

**Spec coverage:**
- Cream site-wide (light) → Task 1. ✓
- Wider posts, narrow others, width off body → Task 2. ✓
- Eyebrow (first tag) → Task 3 header. ✓
- Display title, no underline → Task 3 `.post-title` + removed underline. ✓
- Deck from `summary` → Task 3, guarded by `post.metadata.summary`. ✓
- Byline + divider rule → Task 3 byline `<div>` with `border-b`. ✓
- Tags moved to bottom → Task 3, after `</article>`. ✓
- JSON-LD / metadata untouched → not modified in any task. ✓
- Edge cases (no tags → no eyebrow/no bottom list; no summary → no deck) → guarded in Task 3. ✓

**Placeholder scan:** No TBD/TODO; every code step shows full code. ✓

**Type consistency:** All references use `post.metadata.{title,summary,publishedAt,tags}` consistently; `tags` guarded with `&&` and optional chaining everywhere it's read. Class names `.eyebrow`, `.post-title`, `.deck` defined in Task 3 Step 1 and used in Step 2 with identical spelling. ✓
