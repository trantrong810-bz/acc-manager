// Hợp đồng IPC giữa renderer và main. CHỈ CLAUDE sửa file này.
import type {
  Account,
  AccountPatch,
  AccountType,
  AccountTypePatch,
  NewAccount,
  NewAccountType,
} from './types'

export const IPC = {
  accountTypesList: 'accountTypes:list',
  accountTypesCreate: 'accountTypes:create',
  accountTypesUpdate: 'accountTypes:update',
  accountTypesRemove: 'accountTypes:remove',
  accountsList: 'accounts:list',
  accountsSearch: 'accounts:search',
  accountsCreate: 'accounts:create',
  accountsUpdate: 'accounts:update',
  accountsRemove: 'accounts:remove',
} as const

/**
 * Thao tác dữ liệu, chạy đồng bộ trong main (src/main/db.ts hiện thực).
 * Mọi hàm chỉ thấy bản ghi chưa xóa mềm (deleted_at IS NULL).
 */
export interface Repository {
  listAccountTypes(): AccountType[]
  createAccountType(input: NewAccountType): AccountType
  /** Ném NotFoundError nếu không có hoặc đã xóa. */
  updateAccountType(id: number, patch: AccountTypePatch): AccountType
  /** Xóa mềm loại và mọi tài khoản của nó. Ném NotFoundError nếu không có. */
  removeAccountType(id: number): void
  /** Không truyền typeId thì trả mọi tài khoản. Sắp theo sort_order rồi id. */
  listAccounts(typeId?: number): Account[]
  /** Tìm không phân biệt hoa thường, có dấu hay không dấu, trong label và username. */
  searchAccounts(query: string): Account[]
  /** Ném NotFoundError nếu typeId không có hoặc đã xóa. */
  createAccount(input: NewAccount): Account
  updateAccount(id: number, patch: AccountPatch): Account
  removeAccount(id: number): void
}

/** API renderer gọi qua `window.api` (preload). Giống Repository nhưng bất đồng bộ. */
export type AccApi = {
  [K in keyof Repository]: (
    ...args: Parameters<Repository[K]>
  ) => Promise<ReturnType<Repository[K]>>
}

export class NotFoundError extends Error {
  override name = 'NotFoundError'
}
