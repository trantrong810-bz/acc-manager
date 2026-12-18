import { DatabaseSync } from 'node:sqlite'
import { NotFoundError, type Repository } from '../shared/ipc-contract'
import type { Account, AccountType, AccountTypePatch, NewAccountType } from '../shared/types'

const ACCOUNT_TYPE_COLUMNS = 'id, name, home_url, color, sort_order, mcp_enabled, updated_at'

function mapAccountType(row: Record<string, unknown>): AccountType {
  return {
    id: Number(row.id),
    name: row.name as string,
    homeUrl: row.home_url as string,
    color: (row.color as string | null) ?? null,
    sortOrder: Number(row.sort_order),
    mcpEnabled: Number(row.mcp_enabled) === 1,
    updatedAt: row.updated_at as string,
  }
}

export function createRepository(db: DatabaseSync): Repository {
  function getAccountTypeById(id: number): AccountType | undefined {
    const row = db.prepare(`SELECT ${ACCOUNT_TYPE_COLUMNS} FROM account_types WHERE id = ?`).get(id)
    return row ? mapAccountType(row) : undefined
  }

  return {
    listAccountTypes(): AccountType[] {
      const rows = db
        .prepare(
          `SELECT ${ACCOUNT_TYPE_COLUMNS} FROM account_types WHERE deleted_at IS NULL ORDER BY sort_order, id`,
        )
        .all()
      return rows.map(mapAccountType)
    },

    createAccountType(input: NewAccountType): AccountType {
      const now = new Date().toISOString()
      const maxRow = db
        .prepare('SELECT COALESCE(MAX(sort_order), 0) AS max_order FROM account_types')
        .get()
      const sortOrder = Number(maxRow?.max_order ?? 0) + 1

      const result = db
        .prepare(
          'INSERT INTO account_types (name, home_url, color, sort_order, updated_at) VALUES (?, ?, ?, ?, ?)',
        )
        .run(input.name, input.homeUrl, input.color ?? null, sortOrder, now)

      return getAccountTypeById(Number(result.lastInsertRowid))!
    },

    updateAccountType(id: number, patch: AccountTypePatch): AccountType {
      const now = new Date().toISOString()
      const columnByKey: ReadonlyArray<{
        key: keyof AccountTypePatch
        column: string
      }> = [
        { key: 'name', column: 'name' },
        { key: 'homeUrl', column: 'home_url' },
        { key: 'color', column: 'color' },
      ]

      const setParts: string[] = []
      const values: Array<string | null> = []
      for (const { key, column } of columnByKey) {
        if (key in patch) {
          setParts.push(`${column} = ?`)
          values.push(patch[key] ?? null)
        }
      }
      setParts.push('updated_at = ?')
      values.push(now)

      const result = db
        .prepare(
          `UPDATE account_types SET ${setParts.join(', ')} WHERE id = ? AND deleted_at IS NULL`,
        )
        .run(...values, id)

      if (result.changes === 0) throw new NotFoundError()

      return getAccountTypeById(id)!
    },

    removeAccountType(id: number): void {
      const now = new Date().toISOString()
      db.exec('BEGIN')
      try {
        const typeResult = db
          .prepare(
            'UPDATE account_types SET deleted_at = ?, updated_at = ? WHERE id = ? AND deleted_at IS NULL',
          )
          .run(now, now, id)

        if (typeResult.changes === 0) throw new NotFoundError()

        db.prepare(
          'UPDATE accounts SET deleted_at = ?, updated_at = ? WHERE type_id = ? AND deleted_at IS NULL',
        ).run(now, now, id)

        db.exec('COMMIT')
      } catch (err) {
        db.exec('ROLLBACK')
        throw err
      }
    },

    listAccounts(): Account[] {
      throw new Error('accounts are implemented in a later task')
    },
    searchAccounts(): Account[] {
      throw new Error('accounts are implemented in a later task')
    },
    createAccount(): Account {
      throw new Error('accounts are implemented in a later task')
    },
    updateAccount(): Account {
      throw new Error('accounts are implemented in a later task')
    },
    removeAccount(): void {
      throw new Error('accounts are implemented in a later task')
    },
  }
}
