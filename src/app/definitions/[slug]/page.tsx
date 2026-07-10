import { PiecePage, pieceMetadata, pieceStaticParams } from '@/lib/piece'

export function generateStaticParams() {
  return pieceStaticParams('definition')
}

export function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  return pieceMetadata('definition', params)
}

export default function Page({ params }: { params: Promise<{ slug: string }> }) {
  return PiecePage({ type: 'definition', params })
}
