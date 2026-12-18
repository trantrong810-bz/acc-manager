// Đăng ký kênh IPC. Kiểm tra người gửi + dữ liệu vào ở đây. CHỈ CLAUDE sửa file này.
import type { IpcMain, IpcMainInvokeEvent } from 'electron'
import { IPC, type Repository } from '../shared/ipc-contract'
import {
  validateAccountPatch,
  validateAccountTypePatch,
  validateId,
  validateNewAccount,
  validateNewAccountType,
  validateOptionalTypeId,
  validateQuery,
} from '../shared/validation'

export class UntrustedSenderError extends Error {
  override name = 'UntrustedSenderError'
}

/**
 * Chỉ trang giao diện của app được gọi IPC; trang web trong tab tài khoản (đợt 3) không có preload,
 * nhưng vẫn kiểm tra người gửi để chặn nếu sau này có lỗi cấu hình.
 */
export function registerIpc(
  ipcMain: Pick<IpcMain, 'handle'>,
  repo: Repository,
  isTrustedUrl: (url: string) => boolean,
): void {
  const handle = (channel: string, fn: (...args: unknown[]) => unknown): void => {
    ipcMain.handle(channel, (event: IpcMainInvokeEvent, ...args: unknown[]) => {
      const url = event.senderFrame?.url
      if (!url || !isTrustedUrl(url))
        throw new UntrustedSenderError(`untrusted sender for ${channel}`)
      return fn(...args)
    })
  }

  handle(IPC.accountTypesList, () => repo.listAccountTypes())
  handle(IPC.accountTypesCreate, (input) => repo.createAccountType(validateNewAccountType(input)))
  handle(IPC.accountTypesUpdate, (id, patch) =>
    repo.updateAccountType(validateId(id), validateAccountTypePatch(patch)),
  )
  handle(IPC.accountTypesRemove, (id) => repo.removeAccountType(validateId(id)))
  handle(IPC.accountsList, (typeId) => repo.listAccounts(validateOptionalTypeId(typeId)))
  handle(IPC.accountsSearch, (query) => repo.searchAccounts(validateQuery(query)))
  handle(IPC.accountsCreate, (input) => repo.createAccount(validateNewAccount(input)))
  handle(IPC.accountsUpdate, (id, patch) =>
    repo.updateAccount(validateId(id), validateAccountPatch(patch)),
  )
  handle(IPC.accountsRemove, (id) => repo.removeAccount(validateId(id)))
}
