import type { MetadataRoute } from 'next'

// Web app manifest. Next serves this at /manifest.webmanifest and injects the
// <link rel="manifest"> automatically.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Inference by Edmo Lima',
    short_name: 'Inference',
    description:
      "Building software for the age of AI. Notes on AI from a working engineer's view: realistic, mature, and outside the hype.",
    start_url: '/',
    display: 'standalone',
    background_color: '#F5F2E9',
    theme_color: '#F5F2E9',
    lang: 'en-US',
    dir: 'ltr',
    categories: ['technology', 'education', 'productivity'],
    icons: [
      {
        src: '/favicon.svg',
        type: 'image/svg+xml',
        sizes: 'any',
        purpose: 'any',
      },
    ],
  }
}
