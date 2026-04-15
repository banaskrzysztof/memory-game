export function proxiedImageUrl(originalUrl: string, size = 128): string {
  return `/_next/image?url=${encodeURIComponent(originalUrl)}&w=${size}&q=75`
}
