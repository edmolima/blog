import { ImageResponse } from 'next/og'

export const runtime = 'edge'

export async function GET(request: Request) {
  try {
    const url = new URL(request.url)
    const title = url.searchParams.get('title') || 'Looped by Edmo'

    return new ImageResponse(
      (
        <div
          style={{
            height: '100%',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#F8F8F8',
            fontFamily: 'monospace',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 40,
            }}
          >
            <div
              style={{
                fontSize: 120,
                color: 'rgb(255, 111, 97)',
                fontWeight: 'bold',
              }}
            >
              ∞
            </div>
          </div>
          <div
            style={{
              fontSize: 60,
              color: '#2E2E2E',
              fontWeight: 'bold',
              textAlign: 'center',
              maxWidth: '80%',
              lineHeight: 1.3,
            }}
          >
            {title}
          </div>
        </div>
      ),
      {
        width: 1200,
        height: 630,
      }
    )
  } catch (e: any) {
    console.log(`${e.message}`)
    return new Response(`Failed to generate the image`, {
      status: 500,
    })
  }
}