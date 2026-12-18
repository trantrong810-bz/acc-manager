// Partition, quyền và user agent cho trang web của tài khoản. CHỈ CLAUDE sửa file này.
import type { Session } from 'electron'

/** Tên partition cố định theo uid của tài khoản (uid không bao giờ đổi). */
export function partitionFor(uid: string): string {
  if (!/^[0-9a-f-]{36}$/i.test(uid)) throw new Error('invalid account uid')
  return `persist:acc-${uid}`
}

/**
 * Bỏ "Electron/x" và tên app khỏi user agent để trang thấy như Chrome thường.
 * Không giả mạo gì thêm (ranh giới "ngoài phạm vi" trong CLAUDE.md).
 */
export function cleanUserAgent(ua: string, appName: string): string {
  const escaped = appName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return ua
    .replace(/ Electron\/\S+/g, '')
    .replace(new RegExp(` ${escaped}\\/\\S+`, 'gi'), '')
    .replace(/\s{2,}/g, ' ')
    .trim()
}

/**
 * Quyền trang web được dùng mà không hỏi. Mọi quyền khác (camera, micro, vị trí, thông báo,
 * MIDI, USB, HID, serial, đọc clipboard…) bị từ chối ở giai đoạn 1; hỏi người dùng để GĐ 2.
 */
const ALLOWED_PERMISSIONS = new Set(['clipboard-sanitized-write', 'fullscreen', 'pointerLock'])

export function isPermissionAllowed(permission: string): boolean {
  return ALLOWED_PERMISSIONS.has(permission)
}

/** Chỉ trang web http/https được mở hoặc điều hướng tới trong tab và popup. */
export function isWebUrl(url: string): boolean {
  try {
    const { protocol } = new URL(url)
    return protocol === 'https:' || protocol === 'http:'
  } catch {
    return false
  }
}

const configured = new WeakSet<Session>()

/** Cài quyền + user agent cho session của một partition (gọi nhiều lần vẫn chỉ cài một lần). */
export function setupAccountSession(ses: Session, appName: string): void {
  if (configured.has(ses)) return
  configured.add(ses)
  ses.setPermissionRequestHandler((_wc, permission, callback) => {
    callback(isPermissionAllowed(permission))
  })
  ses.setPermissionCheckHandler((_wc, permission) => isPermissionAllowed(permission))
  ses.setDevicePermissionHandler(() => false)
  ses.setUserAgent(cleanUserAgent(ses.getUserAgent(), appName))
}
