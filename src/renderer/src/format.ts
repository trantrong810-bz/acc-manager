/** KB → "123 MB" (làm tròn, có dấu phân cách nghìn theo ngôn ngữ). */
export function formatMB(kb: number, locale = 'vi'): string {
  return `${Math.round(kb / 1024).toLocaleString(locale)} MB`
}
