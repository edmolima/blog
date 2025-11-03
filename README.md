# Edmo Lima - Blog

Personal blog built with Next.js 15, TypeScript, and Tailwind CSS.

🔗 **Live**: [blog.edmolima.com](https://blog.edmolima.com)

## Features

- ✅ **MDX Blog Posts** - Write posts in Markdown with React components
- ✅ **Dark/Light Mode** - Theme toggle with localStorage persistence
- ✅ **RSS Feed** - Subscribe at `/rss`
- ✅ **Sitemap** - SEO-optimized at `/sitemap.xml`
- ✅ **Type-Safe** - 100% TypeScript with strict mode
- ✅ **Static Generation** - Fast, pre-rendered pages
- ✅ **Syntax Highlighting** - Code blocks with sugar-high

## Getting Started

```bash
# Install dependencies
pnpm install

# Run development server
pnpm dev

# Build for production
pnpm build

# Start production server
pnpm start
```

Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
src/
├── app/
│   ├── blog/[slug]/     # Dynamic blog post pages
│   ├── posts/           # MDX blog posts
│   ├── rss/             # RSS feed generator
│   ├── sitemap.ts       # Sitemap generator
│   └── page.tsx         # Home page
├── components/
│   ├── nav.tsx          # Navigation with theme toggle
│   ├── theme-toggle.tsx # Dark/light mode switch
│   ├── mdx.tsx          # MDX components
│   ├── posts.tsx        # Blog post list
│   └── utils.tsx        # Utility functions
```

## Adding New Posts

Create a new `.mdx` file in `src/app/posts/`:

```mdx
---
title: 'Your Post Title'
publishedAt: '2024-11-03'
summary: 'Brief description of your post'
---

Your content here...
```

## Theme System

The theme toggle:
- Saves preference to `localStorage`
- Respects system preference on first visit
- Applies `.dark` class to `<html>` element
- Works with Tailwind's `dark:` variants

## Deployment

Deployed on [Vercel](https://vercel.com):

1. Push to GitHub
2. Import repository on Vercel
3. Add custom domain: `blog.edmolima.com`
4. Configure DNS (CNAME to `cname.vercel-dns.com`)

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed instructions.

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Content**: MDX with `next-mdx-remote`
- **Syntax**: `sugar-high`
- **Fonts**: Geist Sans & Mono
- **Deployment**: Vercel

## License

MIT
