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

/** Byte → "512 B", "12 KB", "3,4 MB", "1,2 GB" theo ngôn ngữ. */
export function formatBytes(bytes: number, locale = 'vi'): string {
  if (bytes < 1024) return `${bytes.toLocaleString(locale)} B`
  const units = ['KB', 'MB', 'GB', 'TB']
  let value = bytes / 1024
  let unit = 0
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024
    unit++
  }
  const digits = value < 10 && unit > 0 ? 1 : 0
  return `${value.toLocaleString(locale, { maximumFractionDigits: digits, minimumFractionDigits: digits })} ${units[unit]}`
}
