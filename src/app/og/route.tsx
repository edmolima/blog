import { ImageResponse } from 'next/og'

export const runtime = 'edge'

export async function GET(request: Request) {
  try {
    const url = new URL(request.url)
    const title = url.searchParams.get('title') || 'Inference by Edmo Lima'
    const kind = url.searchParams.get('kind') || ''

    return new ImageResponse(
      (
        <div
          style={{
            height: '100%',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            backgroundColor: '#F5F2E9',
            padding: '72px 80px',
            fontFamily: 'monospace',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              {/* The "therefore" (∴) mark, drawn as dots so it renders reliably in satori */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                <div style={{ width: 12, height: 12, borderRadius: 12, backgroundColor: '#002FA7' }} />
                <div style={{ display: 'flex', gap: 8 }}>
                  <div style={{ width: 12, height: 12, borderRadius: 12, backgroundColor: '#002FA7' }} />
                  <div style={{ width: 12, height: 12, borderRadius: 12, backgroundColor: '#002FA7' }} />
                </div>
              </div>
              <span
                style={{
                  fontSize: 26,
                  color: '#141B34',
                  fontWeight: 700,
                  letterSpacing: 7,
                  textTransform: 'uppercase',
                }}
              >
                Inference
              </span>
            </div>
            {kind ? (
              <span
                style={{
                  fontSize: 22,
                  color: '#4C5470',
                  letterSpacing: 4,
                  textTransform: 'uppercase',
                }}
              >
                {kind}
              </span>
            ) : (
              <span style={{ display: 'flex' }} />
            )}
          </div>

          <div
            style={{
              display: 'flex',
              fontSize: 66,
              color: '#141B34',
              fontWeight: 700,
              lineHeight: 1.12,
              letterSpacing: -1,
              maxWidth: '90%',
            }}
          >
            {title}
          </div>

          <div style={{ display: 'flex', fontSize: 24, color: '#4C5470', letterSpacing: 1 }}>
            Edmo Lima · edmolima.com
          </div>
        </div>
      ),
      { width: 1200, height: 630 }
    )
  } catch {
    return new Response('Failed to generate the image', { status: 500 })
  }
}
