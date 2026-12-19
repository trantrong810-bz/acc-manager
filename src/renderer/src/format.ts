/** KB → "123 MB" (làm tròn, có dấu phân cách nghìn theo ngôn ngữ). */
export function formatMB(kb: number, locale = 'vi'): string {
  return `${Math.round(kb / 1024).toLocaleString(locale)} MB`
}

/** KB → "850 MB" hoặc "1,4 GB" (từ 1024 MB trở lên, một số lẻ) theo ngôn ngữ. */
export function formatMemory(kb: number, locale = 'vi'): string {
  const mb = kb / 1024
  if (mb < 1024) return `${Math.round(mb).toLocaleString(locale)} MB`
  return `${(mb / 1024).toLocaleString(locale, { maximumFractionDigits: 1, minimumFractionDigits: 1 })} GB`
}
