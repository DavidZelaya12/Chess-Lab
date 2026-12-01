/** Minúsculas y sin acentos, para búsquedas tolerantes. */
export function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
}

export function matchesQuery(query: string, ...fields: string[]): boolean {
  const needle = normalize(query)
  if (!needle) return true
  return fields.some((field) => normalize(field).includes(needle))
}
