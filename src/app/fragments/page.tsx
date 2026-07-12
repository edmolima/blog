import { PieceIndex, pieceIndexMetadata } from '@/lib/piece'

export function generateMetadata() {
  return pieceIndexMetadata('fragment')
}

export default function Page() {
  return <PieceIndex type="fragment" />
}
