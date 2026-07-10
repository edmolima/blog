import { PiecePage, pieceMetadata, pieceStaticParams } from '@/lib/piece'

export function generateStaticParams() {
  return pieceStaticParams('note')
}

export function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  return pieceMetadata('note', params)
}

export default function Page({ params }: { params: Promise<{ slug: string }> }) {
  return PiecePage({ type: 'note', params })
}
