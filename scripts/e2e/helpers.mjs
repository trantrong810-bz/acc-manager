// Dùng chung cho các e2e (GĐ 2): đường dẫn Electron theo hệ điều hành và bước qua màn khóa.
import { join } from 'node:path'

/** Mật khẩu chính dùng trong e2e (thư mục dữ liệu tạm, không phải dữ liệu thật). */
export const E2E_MASTER = 'e2e-mat-khau-chinh'

export function electronPath(repo) {
  return join(
    repo,
    process.platform === 'win32'
      ? 'node_modules/electron/dist/electron.exe'
      : 'node_modules/electron/dist/electron',
  )
}

/** Lần đầu thì tạo mật khẩu chính, sau đó nhập để mở khóa; chờ tới khi thấy thanh bên. */
export async function passVault(page, password = E2E_MASTER) {
  const form = page.locator('.lock-form')
  await form.waitFor()
  const setup = (await form.getByLabel('Nhập lại mật khẩu chính').count()) > 0
  await form.getByLabel('Mật khẩu chính', { exact: true }).fill(password)
  if (setup) await form.getByLabel('Nhập lại mật khẩu chính').fill(password)
  await form.getByRole('button').click()
  await page.waitForSelector('.sidebar-content')
}

/** Chromium trên Linux chạy bằng root (máy chủ thử) cần --no-sandbox; Windows không cần gì thêm. */
export const SANDBOX_ARGS =
  process.platform === 'linux' && process.getuid?.() === 0 ? ['--no-sandbox'] : []
