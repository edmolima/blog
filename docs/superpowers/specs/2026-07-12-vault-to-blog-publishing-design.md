# Vault → Blog Publishing (`pnpm sync`) — Design

**Goal:** Write articles as plain markdown in an Obsidian vault, mark them
`publish: true`, and run one command to import them into the blog's `content/`
as ready-to-render MDX — then deploy.

**Architecture:** A standalone Node ESM script (`scripts/sync.mjs`, no build
step) scans the vault for notes flagged for publishing, transforms each into the
blog's MDX + frontmatter format, and writes it to `content/<slug>.mdx`. The blog
already renders `content/*.mdx` unchanged; the script only produces those files.

**Tech stack:** Node ESM script; `gray-matter` (parse vault frontmatter),
`image-size` (read hero image dimensions from `public/`). Both are devDependencies
(tooling only, not shipped to the client).

## Global Constraints

- **English only.** The blog is single-language; the vault holds PT and EN. The
  user marks `publish: true` only on English notes. No i18n work here.
- **Output must match the blog's existing frontmatter parser** in
  `src/components/utils.tsx` (line-based `key: value`, quotes stripped, `tags`
  as `[a, b, c]`). The script writes single-line fields in exactly that shape.
- **No em-dashes** in any generated copy or comments.
- **Images are manual.** The vault contains no image files; the user drops the
  hero image into `public/` themselves. The script wires the reference and warns
  if the file is absent. It never fails on a missing image.
- **The blog's runtime parser is not changed.** Only new tooling + `package.json`
  scripts are added.
- **The script lives in `scripts/`** (`scripts/sync.mjs`).
- **The vault path is an environment variable** (`VAULT_DIR`), never hardcoded in
  the repo. Documented in `.env.example`; the script errors clearly if it is unset.

---

## A. Vault frontmatter contract (author-supplied)

Each note the user wants live gets a small YAML block at the top:

```yaml
---
publish: true
type: essay          # essay | note | fragment | definition   (required)
summary: "Capable and reliable are not the same thing..."      # required
tags: [ai, trust, reliability]                                  # required
image: brutalist-essay.jpg   # optional; hero image filename
imageAlt: "..."              # optional
date: 2026-07-10             # optional; defaults to the sync run date
title: "..."                 # optional; defaults to the file name
slug: the-age-of-trust       # optional; defaults to slugified file name
---
```

Derived automatically (author does not type these):
- **title** ← file name without `.md` (`The Age of Trust.md` → "The Age of Trust")
  unless `title:` overrides.
- **slug** ← slugified title/file name (`the-age-of-trust`) unless `slug:` overrides.
- **publishedAt** ← `date:` if present, else the day sync runs (`YYYY-MM-DD`).
- **imageWidth/imageHeight** ← read from `public/<image>` if the file exists
  (fixes OG/layout dimensions automatically); omitted with a warning if absent.

Required fields are `type`, `summary`, `tags`. A note missing any is **skipped
with a warning** (never write incomplete frontmatter).

Any other frontmatter field the blog already recognizes passes through as-is:
`imageCaption`, `imageWidth`/`imageHeight` (author override), and `pos` (part of
speech, used by `definition` pieces, e.g. `pos: noun`).

## B. What `pnpm sync` does

1. **Discover.** Recursively read `*.md` under `VAULT_DIR`; keep those whose
   frontmatter has `publish: true`.
2. **Parse** each note's frontmatter with `gray-matter`; validate required fields.
3. **Derive** title, slug, publishedAt, and image dimensions (per section A).
4. **Transform the body:**
   - Strip a leading `![[image.ext]]` embed (it becomes the hero via `image:`).
   - Convert remaining inline `![[x.ext]]` → `![](/x.ext)` (+ warn to add to `public/`).
   - Convert Obsidian wikilinks: `[[Page|Label]]` → `Label`, `[[Page]]` → `Page`
     (plain text; the blog has no wiki resolution).
   - Strip `%%comment%%` blocks.
   - Leave standard markdown (headings, lists, quotes, code, tables) untouched.
5. **Emit** `content/<slug>.mdx` with blog-compatible single-line frontmatter
   (`title`, `publishedAt`, `summary`, `tags`, `slug`, `type`, and image fields
   when present), followed by the transformed body.
6. **Update in place.** An existing `content/<slug>.mdx` is overwritten
   (re-publishing an edit is just running sync again). The script does **not**
   delete files (unpublish is manual for v1).
7. **Report.** Print a summary: created / updated / skipped (with reasons) and
   warnings (missing image in `public/`, missing dimensions, unresolved embeds).

## C. Images

The hero image is referenced by `image:` (or the leading `![[ ]]` embed's file
name). The script:
- Writes `image: '/<filename>'` into the MDX frontmatter.
- If `public/<filename>` exists, reads its real width/height via `image-size` and
  writes `imageWidth`/`imageHeight` (so OG cards and the layout get correct dims).
- If it does not exist, writes the reference anyway and prints:
  `warning: place <filename> in public/`.

Automatic copying from the vault is a non-goal (the vault stores no image files).

## D. CLI + deploy (both modes delivered)

`package.json` gets one script; a flag selects the mode:

```json
"scripts": { "sync": "node scripts/sync.mjs" }
```

- `pnpm sync` → transforms + writes to `content/`, prints the report, stops.
  The user reviews the git diff and commits/pushes manually. (Recommended: see
  the changes before they go live.)
- `pnpm sync --push` → same, then `git add content/`, commit
  (`content: publish/update <titles>`), and `git push` (hands-off).
- `pnpm sync --dry` → prints what would be written (paths + frontmatter) without
  touching disk. For safe first runs.

`VAULT_DIR` is a **required environment variable** (no hardcoded default in the
repo). It is loaded from `.env.local` (documented in `.env.example` with the
example value `/Users/edmolima/Documents/Dataqore/afpar/Projetos/edmolima.com/Inference`).
If it is unset or the directory does not exist, the script exits non-zero with a
clear message telling the user to set `VAULT_DIR`.

## Error handling

- No `publish: true` notes → print "nothing to publish" and exit 0.
- Missing required field / unknown `type` → skip that note, warn, continue.
- Missing hero image in `public/` → warn, still write (blog degrades gracefully).
- `VAULT_DIR` unset or the directory does not exist → exit non-zero with a clear
  message telling the user to set `VAULT_DIR` in `.env.local`.
- `--push` with no changes → skip the commit, say so.

## Testing

- `--dry` run against the real vault: confirms discovery + correct frontmatter
  output for the notes marked `publish: true`, without writing.
- Small unit checks for the two pure helpers: `slugify(title)` and the
  frontmatter emitter (round-trips through the blog's parser shape).
- Manual acceptance: mark one vault note `publish: true`, run `pnpm sync`,
  confirm `content/<slug>.mdx` builds (`pnpm build`) and renders.

## Non-goals (v1)

- Bilingual / i18n (PT + EN on the blog) — separate future project.
- Automatic image copy from the vault.
- Pruning/unpublish (deleting `content/` files when a note is unflagged).
- Obsidian callouts (`> [!note]`) and `==highlight==` — passed through as-is for
  now; can be added later if used.
