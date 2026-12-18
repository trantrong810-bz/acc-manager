import { describe, expect, it } from 'vitest'
import { DatabaseSync } from 'node:sqlite'
import { MIGRATIONS, migrate, openDatabase } from './db'

function tableNames(db: DatabaseSync): string[] {
  return db
    .prepare("SELECT name FROM sqlite_master WHERE type = 'table'")
    .all()
    .map((row) => String(row.name))
}

function columnNames(db: DatabaseSync, table: string): string[] {
  return db
    .prepare(`PRAGMA table_info(${table})`)
    .all()
    .map((row) => String(row.name))
}

function indexNames(db: DatabaseSync, table: string): string[] {
  return db
    .prepare(`PRAGMA index_list(${table})`)
    .all()
    .map((row) => String(row.name))
}

function userVersion(db: DatabaseSync): number {
  const row = db.prepare('PRAGMA user_version').get()
  return Number(row?.user_version ?? -1)
}

describe('openDatabase', () => {
  it('applies migration 1 and reports user_version = 1', () => {
    const db = openDatabase(':memory:')
    try {
      expect(tableNames(db)).toEqual(
        expect.arrayContaining(['account_types', 'accounts', 'mcp_audit']),
      )
      expect(userVersion(db)).toBe(1)
    } finally {
      db.close()
    }
  })

  it('enables foreign key enforcement', () => {
    const db = openDatabase(':memory:')
    try {
      const row = db.prepare('PRAGMA foreign_keys').get()
      expect(Number(row?.foreign_keys)).toBe(1)
    } finally {
      db.close()
    }
  })

  it('creates mcp_enabled columns and the accounts indexes', () => {
    const db = openDatabase(':memory:')
    try {
      expect(columnNames(db, 'account_types')).toContain('mcp_enabled')
      expect(columnNames(db, 'accounts')).toContain('mcp_enabled')
      expect(indexNames(db, 'accounts')).toEqual(
        expect.arrayContaining(['idx_accounts_type_id', 'idx_accounts_deleted_at']),
      )
    } finally {
      db.close()
    }
  })
})

describe('migrate', () => {
  it('is idempotent: re-running does not error and keeps the version', () => {
    const db = openDatabase(':memory:')
    try {
      const before = userVersion(db)
      expect(before).toBe(1)
      expect(() => migrate(db)).not.toThrow()
      expect(userVersion(db)).toBe(before)
    } finally {
      db.close()
    }
  })

  it('exposes a non-empty MIGRATIONS array', () => {
    expect(MIGRATIONS.length).toBeGreaterThan(0)
  })
})
