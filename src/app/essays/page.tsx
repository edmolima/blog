import { PieceIndex, pieceIndexMetadata } from '@/lib/piece'

export function generateMetadata() {
  return pieceIndexMetadata('essay')
}

export default function Page() {
  return <PieceIndex type="essay" />
}
