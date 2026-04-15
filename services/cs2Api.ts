import { cache } from 'react'
import type { CS2Item, Rarity } from '@/types/game'

const API_URL = process.env.NEXT_PUBLIC_CS2_API_URL!

interface ByMykelSkin {
  id: string
  name: string
  image: string
  rarity: {
    id: string
    name: string
  }
}

type CS2ItemWithWeapon = CS2Item & {
  weapon: string
}

const RARITY_MAP: Record<string, Rarity> = {
  rarity_common_weapon: 'consumer',
  rarity_uncommon_weapon: 'industrial',
  rarity_rare_weapon: 'milspec',
  rarity_mythical_weapon: 'restricted',
  rarity_legendary_weapon: 'classified',
  rarity_ancient_weapon: 'covert',
  rarity_contraband: 'contraband',
}

const RARITY_ORDER: Rarity[] = [
  'covert',
  'classified',
  'restricted',
  'milspec',
  'industrial',
  'consumer',
  'contraband',
]

const WEAPON_REGEX =
  /^(AK-47|AWP|M4A1-S|M4A4|MP5-SD|MP7|MP9|MAC-10|P90|UMP-45|PP-Bizon|P2000|P250|CZ75-Auto|Five-SeveN|Glock-18|USP-S|Desert Eagle|Dual Berettas|Tec-9|Nova|XM1014|Sawed-Off|MAG-7|Negev|M249|SG 553|Galil AR|FAMAS|AUG|SSG 08|SCAR-20|G3SG1)/

function getWeaponName(name: string): string {
  const weapon = name.split(' | ')[0]
  return weapon ?? name
}

function sortItems(a: CS2ItemWithWeapon, b: CS2ItemWithWeapon): number {
  const weaponCompare = a.weapon.localeCompare(b.weapon)
  if (weaponCompare !== 0) return weaponCompare

  const rarityCompare = RARITY_ORDER.indexOf(a.rarity) - RARITY_ORDER.indexOf(b.rarity)
  if (rarityCompare !== 0) return rarityCompare

  return a.name.localeCompare(b.name)
}

export const fetchCS2Items = cache(async (seed = 0): Promise<CS2Item[]> => {
  const res = await fetch(API_URL, { cache: 'no-store' })
  if (!res.ok) throw new Error(`CS2 API failed: ${res.status}`)

  const skins: ByMykelSkin[] = await res.json()

  const weapons: CS2ItemWithWeapon[] = skins
    .filter((skin) => skin.image && skin.rarity?.id)
    .filter((skin) => WEAPON_REGEX.test(skin.name))
    .map((skin) => ({
      id: skin.id,
      name: skin.name,
      imageUrl: skin.image,
      rarity: RARITY_MAP[skin.rarity.id] ?? 'milspec',
      weapon: getWeaponName(skin.name),
    }))

  const byWeapon = new Map<string, CS2ItemWithWeapon[]>()
  weapons.forEach((item) => {
    const list = byWeapon.get(item.weapon) ?? []
    list.push(item)
    byWeapon.set(item.weapon, list)
  })

  const weaponEntries = Array.from(byWeapon.entries()).sort(([a], [b]) => a.localeCompare(b))
  const startRarityIndex = seed % RARITY_ORDER.length
  const mixed: CS2ItemWithWeapon[] = []
  const usedIds = new Set<string>()

  const addItem = (item: CS2ItemWithWeapon) => {
    if (!usedIds.has(item.id)) {
      mixed.push(item)
      usedIds.add(item.id)
    }
  }

  weaponEntries.forEach(([, items], index) => {
    const sortedItems = [...items].sort(sortItems)
    const firstRarity = RARITY_ORDER[(startRarityIndex + index) % RARITY_ORDER.length]
    const secondRarity = RARITY_ORDER[(startRarityIndex + index + 1) % RARITY_ORDER.length]

    const firstMatch = sortedItems.find((item) => item.rarity === firstRarity)
    if (firstMatch) {
      addItem(firstMatch)
    } else {
      const fallback = sortedItems[0]
      if (fallback) addItem(fallback)
    }

    const secondMatch = sortedItems.find((item) => item.rarity === secondRarity)
    if (secondMatch) addItem(secondMatch)
  })

  if (mixed.length < 64) {
    for (const [, items] of weaponEntries) {
      if (mixed.length >= 64) break
      const sortedItems = [...items].sort(sortItems)
      for (const item of sortedItems) {
        if (mixed.length >= 64) break
        addItem(item)
      }
    }
  }

  return mixed.slice(0, 64)
})
