import { PiecePage, pieceMetadata, pieceStaticParams } from '@/lib/piece'

export function generateStaticParams() {
  return pieceStaticParams('fragment')
}

export function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  return pieceMetadata('fragment', params)
}

export default function Page({ params }: { params: Promise<{ slug: string }> }) {
  return PiecePage({ type: 'fragment', params })
}
