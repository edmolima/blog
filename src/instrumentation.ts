import { registerOTel } from '@vercel/otel'

// OpenTelemetry: server-side traces for the dynamic routes (og, rss, sitemap,
// llms.txt, health). On Vercel these surface in the observability dashboard.
export function register() {
  registerOTel({ serviceName: 'inference-blog' })
}
