import { PiecePage, pieceMetadata, pieceStaticParams } from '@/lib/piece'

export function generateStaticParams() {
  return pieceStaticParams('essay')
}

export function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  return pieceMetadata('essay', params)
}

export default function Page({ params }: { params: Promise<{ slug: string }> }) {
  return PiecePage({ type: 'essay', params })
}
