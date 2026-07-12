import { PieceIndex, pieceIndexMetadata } from '@/lib/piece'

export function generateMetadata() {
  return pieceIndexMetadata('note')
}

export default function Page() {
  return <PieceIndex type="note" />
}
