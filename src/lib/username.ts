export function suggestUsername(fullName: string): string {
  const base = fullName
    .toLowerCase()
    .replace(/[^a-z0-9\s]/gi, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .join('.')
  const suffix = Math.floor(100 + Math.random() * 900)
  return base ? `${base}${suffix}` : `user${suffix}`
}
