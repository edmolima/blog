// Health / build-info endpoint for uptime monitors and quick "what's live?"
// checks. Dynamic so it reflects the running deployment, not build time.
export const dynamic = 'force-dynamic'

export function GET() {
  return Response.json(
    {
      status: 'ok',
      service: 'inference',
      commit: process.env.VERCEL_GIT_COMMIT_SHA ?? 'local',
      region: process.env.VERCEL_REGION ?? 'local',
      time: new Date().toISOString(),
    },
    { headers: { 'Cache-Control': 'no-store' } }
  )
}
