// Xác định URL thuộc giao diện của app. CHỈ CLAUDE sửa file này.
import { pathToFileURL } from 'node:url'

/** true nếu url là trang giao diện app: đúng origin dev server, hoặc đúng file index.html đã build. */
export function isAppUrl(
  url: string,
  rendererUrl: string | undefined,
  rendererFile: string,
): boolean {
  try {
    const target = new URL(url)
    if (rendererUrl) return target.origin === new URL(rendererUrl).origin
    return target.protocol === 'file:' && target.pathname === pathToFileURL(rendererFile).pathname
  } catch {
    return false
  }
}
