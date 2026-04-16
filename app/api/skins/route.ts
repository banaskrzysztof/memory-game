import { NextResponse } from 'next/server'
import { isKnownWeapon, type ByMykelSkin } from '@/services/cs2Api'

export const revalidate = 3600

export async function GET() {
  const url = process.env.NEXT_PUBLIC_CS2_API_URL
  if (!url) return NextResponse.json({ error: 'Missing NEXT_PUBLIC_CS2_API_URL' }, { status: 500 })

  const res = await fetch(url, { cache: 'no-store' })
  if (!res.ok) return NextResponse.json({ error: 'Upstream failed' }, { status: 502 })

  const skins: ByMykelSkin[] = await res.json()

  const filtered = skins
    .filter((s) => s.image && s.rarity?.id && isKnownWeapon(s.name))
    .map((s) => ({
      id: s.id,
      name: s.name,
      image: s.image,
      rarity: s.rarity,
    }))

  return NextResponse.json(filtered)
}
