import { cache } from 'react'
import type { CS2Item, Rarity } from '@/types/game'

export const MAX_ITEMS = 64

export const RARITY_ORDER: Rarity[] = [
  'covert',
  'classified',
  'restricted',
  'milspec',
  'industrial',
  'consumer',
  'contraband',
]

export const RARITY_MAP: Record<string, Rarity> = {
  rarity_common_weapon: 'consumer',
  rarity_uncommon_weapon: 'industrial',
  rarity_rare_weapon: 'milspec',
  rarity_mythical_weapon: 'restricted',
  rarity_legendary_weapon: 'classified',
  rarity_ancient_weapon: 'covert',
  rarity_contraband: 'contraband',
}

export interface ByMykelSkin {
  id: string
  name: string
  image: string
  rarity: { id: string; name: string }
}

export type CS2ItemWithWeapon = CS2Item & { weapon: string }

export const KNOWN_WEAPONS = new Set([
  'AK-47',
  'AWP',
  'M4A1-S',
  'M4A4',
  'MP5-SD',
  'MP7',
  'MP9',
  'MAC-10',
  'P90',
  'UMP-45',
  'PP-Bizon',
  'P2000',
  'P250',
  'CZ75-Auto',
  'Five-SeveN',
  'Glock-18',
  'USP-S',
  'Desert Eagle',
  'Dual Berettas',
  'Tec-9',
  'Nova',
  'XM1014',
  'Sawed-Off',
  'MAG-7',
  'Negev',
  'M249',
  'SG 553',
  'Galil AR',
  'FAMAS',
  'AUG',
  'SSG 08',
  'SCAR-20',
  'G3SG1',
])

export function getWeaponName(name: string): string {
  return (name.split(' | ')[0] ?? name).trim()
}

export function isKnownWeapon(name: string): boolean {
  return KNOWN_WEAPONS.has(getWeaponName(name))
}

export function sortItems(a: CS2ItemWithWeapon, b: CS2ItemWithWeapon): number {
  const weaponCompare = a.weapon.localeCompare(b.weapon)
  if (weaponCompare !== 0) return weaponCompare

  const rarityCompare = RARITY_ORDER.indexOf(a.rarity) - RARITY_ORDER.indexOf(b.rarity)
  if (rarityCompare !== 0) return rarityCompare

  return a.name.localeCompare(b.name)
}

export function mapSkins(skins: ByMykelSkin[]): CS2ItemWithWeapon[] {
  return skins
    .filter((skin) => skin.image && skin.rarity?.id && isKnownWeapon(skin.name))
    .map((skin) => ({
      id: skin.id,
      name: skin.name,
      imageUrl: skin.image,
      rarity: RARITY_MAP[skin.rarity.id] ?? 'milspec',
      weapon: getWeaponName(skin.name),
    }))
    .sort(sortItems)
}

export const fetchCS2Items = cache(async (seed = 0): Promise<CS2Item[]> => {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'
  const res = await fetch(`${baseUrl}/api/skins`, { next: { revalidate: 3600 } })
  if (!res.ok) throw new Error(`CS2 proxy failed: ${res.status}`)

  const skins: ByMykelSkin[] = await res.json()
  const weapons = mapSkins(skins)

  const byWeapon = weapons.reduce<Map<string, CS2ItemWithWeapon[]>>((acc, item) => {
    const list = acc.get(item.weapon) ?? []
    list.push(item)
    return acc.set(item.weapon, list)
  }, new Map())

  const weaponEntries = Array.from(byWeapon.entries())
  const startRarityIndex = seed % RARITY_ORDER.length
  const usedIds = new Set<string>()
  const mixed: CS2ItemWithWeapon[] = []

  const addItem = (item: CS2ItemWithWeapon) => {
    if (!usedIds.has(item.id)) {
      mixed.push(item)
      usedIds.add(item.id)
    }
  }

  for (const [index, [, items]] of weaponEntries.entries()) {
    const firstRarity = RARITY_ORDER[(startRarityIndex + index) % RARITY_ORDER.length]
    const secondRarity = RARITY_ORDER[(startRarityIndex + index + 1) % RARITY_ORDER.length]

    const firstMatch = items.find((item) => item.rarity === firstRarity) ?? items[0]
    if (firstMatch) addItem(firstMatch)

    const secondMatch = items.find((item) => item.rarity === secondRarity)
    if (secondMatch) addItem(secondMatch)
  }

  if (mixed.length < MAX_ITEMS) {
    weaponEntries
      .flatMap(([, items]) => items)
      .filter((item) => !usedIds.has(item.id))
      .slice(0, MAX_ITEMS - mixed.length)
      .forEach(addItem)
  }

  return mixed.slice(0, MAX_ITEMS)
})
