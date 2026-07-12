import { PieceIndex, pieceIndexMetadata } from '@/lib/piece'

export function generateMetadata() {
  return pieceIndexMetadata('definition')
}

export default function Page() {
  return <PieceIndex type="definition" />
}
