/**
 * Mulberry32 — fast, deterministic PRNG with good statistical quality.
 * Takes a 32-bit seed and returns floats in range [0, 1).
 */
export function mulberry32(seed: number): () => number {
  let s = seed >>> 0
  return function () {
    s = (s + 0x6d2b79f5) >>> 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) >>> 0
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Hashes a string to uint32 (djb2 variant).
 */
export function hashString(str: string): number {
  let hash = 5381
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash) ^ str.charCodeAt(i)
  }
  return hash >>> 0
}

/**
 * Creates a seeded random generator from a string seed.
 */
export function createSeededRandom(seed: string): () => number {
  return mulberry32(hashString(seed || 'default'))
}

/**
 * Fisher-Yates shuffle using a provided random generator.
 */
export function shuffleArray<T>(array: T[], rng: () => number): T[] {
  const arr = [...array]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j]!, arr[i]!]
  }
  return arr
}
