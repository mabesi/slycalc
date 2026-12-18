import * as SQLite from 'expo-sqlite';

export interface CalculationRow {
  id: number;
  expression: string;
  result: string;
  createdAt: number;
  place: string | null;
  occurredAt: number | null;
  isFavorite: boolean;
  toolId: string | null;
  payload: string | null;
}

export interface CalculationMeta {
  place?: string;
  occurredAt?: number;
  toolId?: string;
  payload?: string;
}

let database: Promise<SQLite.SQLiteDatabase> | null = null;

async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!database) {
    database = (async () => {
      const db = await SQLite.openDatabaseAsync('slycalc.db');
      await db.execAsync(`
        PRAGMA journal_mode = WAL;
        CREATE TABLE IF NOT EXISTS calculations (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          expression TEXT NOT NULL,
          result TEXT NOT NULL,
          created_at INTEGER NOT NULL,
          is_favorite INTEGER NOT NULL DEFAULT 0,
          tool_id TEXT,
          payload TEXT
        );
        CREATE INDEX IF NOT EXISTS idx_calculations_created ON calculations(created_at DESC);
      `);

      const columns = await db.getAllAsync<{ name: string }>('PRAGMA table_info(calculations)');
      const names = new Set(columns.map((column) => column.name));
      if (!names.has('place')) {
        await db.execAsync('ALTER TABLE calculations ADD COLUMN place TEXT');
      }
      if (!names.has('occurred_at')) {
        await db.execAsync('ALTER TABLE calculations ADD COLUMN occurred_at INTEGER');
      }
      if (!names.has('is_favorite')) {
        await db.execAsync(
          'ALTER TABLE calculations ADD COLUMN is_favorite INTEGER NOT NULL DEFAULT 0',
        );
      }
      if (!names.has('tool_id')) {
        await db.execAsync('ALTER TABLE calculations ADD COLUMN tool_id TEXT');
      }
      if (!names.has('payload')) {
        await db.execAsync('ALTER TABLE calculations ADD COLUMN payload TEXT');
      }

      return db;
    })();
  }
  return database;
}

export async function listCalculations(limit = 50): Promise<CalculationRow[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<{
    id: number;
    expression: string;
    result: string;
    created_at: number;
    place: string | null;
    occurred_at: number | null;
    is_favorite: number;
    tool_id: string | null;
    payload: string | null;
  }>(
    'SELECT id, expression, result, created_at, place, occurred_at, is_favorite, tool_id, payload FROM calculations ORDER BY created_at DESC LIMIT ?',
    limit,
  );

  return rows.map((row) => ({
    id: row.id,
    expression: row.expression,
    result: row.result,
    createdAt: row.created_at,
    place: row.place,
    occurredAt: row.occurred_at,
    isFavorite: row.is_favorite === 1,
    toolId: row.tool_id,
    payload: row.payload,
  }));
}

export async function addCalculation(
  expression: string,
  result: string,
  meta: CalculationMeta = {},
): Promise<CalculationRow> {
  const db = await getDatabase();
  const createdAt = Date.now();
  const place = meta.place ?? null;
  const occurredAt = meta.occurredAt ?? null;
  const toolId = meta.toolId ?? null;
  const payload = meta.payload ?? null;
  const inserted = await db.runAsync(
    'INSERT INTO calculations (expression, result, created_at, place, occurred_at, tool_id, payload) VALUES (?, ?, ?, ?, ?, ?, ?)',
    expression,
    result,
    createdAt,
    place,
    occurredAt,
    toolId,
    payload,
  );

  return {
    id: inserted.lastInsertRowId,
    expression,
    result,
    createdAt,
    place,
    occurredAt,
    isFavorite: false,
    toolId,
    payload,
  };
}

/** DATA-010: mantém no máximo `limit` cálculos, descartando os mais antigos não favoritos. */
export async function trimCalculations(limit: number): Promise<void> {
  const db = await getDatabase();
  const safe = Math.max(1, Math.floor(limit));
  await db.runAsync(
    `DELETE FROM calculations
     WHERE is_favorite = 0 AND id IN (
       SELECT id FROM calculations
       WHERE is_favorite = 0
       ORDER BY created_at ASC, id ASC
       LIMIT MAX(0, (SELECT COUNT(*) FROM calculations) - ?)
     )`,
    safe,
  );
}

export async function setCalculationFavorite(id: number, favorite: boolean): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('UPDATE calculations SET is_favorite = ? WHERE id = ?', favorite ? 1 : 0, id);
}

/** Limpa tudo, preservando os favoritos (HIST-010). */
export async function clearNonFavoriteCalculations(): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM calculations WHERE is_favorite = 0');
}

export async function deleteCalculations(ids: number[]): Promise<void> {
  if (ids.length === 0) return;
  const db = await getDatabase();
  await db.withTransactionAsync(async () => {
    for (const id of ids) {
      await db.runAsync('DELETE FROM calculations WHERE id = ?', id);
    }
  });
}

export async function deleteCalculation(id: number): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM calculations WHERE id = ?', id);
}

export async function clearCalculations(): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM calculations');
}

export interface BackupCalculationRow {
  expression: string;
  result: string;
  createdAt: number;
  place: string | null;
  occurredAt: number | null;
  isFavorite: boolean;
  toolId: string | null;
  payload: string | null;
}

async function insertBackupRows(
  db: SQLite.SQLiteDatabase,
  rows: BackupCalculationRow[],
): Promise<void> {
  for (const row of rows) {
    await db.runAsync(
      'INSERT INTO calculations (expression, result, created_at, place, occurred_at, is_favorite, tool_id, payload) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      row.expression,
      row.result,
      row.createdAt,
      row.place,
      row.occurredAt,
      row.isFavorite ? 1 : 0,
      row.toolId,
      row.payload ?? null,
    );
  }
}

export async function replaceAllCalculations(rows: BackupCalculationRow[]): Promise<void> {
  const db = await getDatabase();
  await db.withTransactionAsync(async () => {
    await db.execAsync('DELETE FROM calculations');
    await insertBackupRows(db, rows);
  });
}

export async function mergeCalculations(rows: BackupCalculationRow[]): Promise<void> {
  const db = await getDatabase();
  const existing = await db.getAllAsync<{
    expression: string;
    result: string;
    created_at: number;
  }>('SELECT expression, result, created_at FROM calculations');
  const keys = new Set(existing.map((row) => `${row.expression}\u0000${row.result}\u0000${row.created_at}`));

  await db.withTransactionAsync(async () => {
    for (const row of rows) {
      const key = `${row.expression}\u0000${row.result}\u0000${row.createdAt}`;
      if (keys.has(key)) continue;
      keys.add(key);
      await db.runAsync(
        'INSERT INTO calculations (expression, result, created_at, place, occurred_at, is_favorite, tool_id, payload) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        row.expression,
        row.result,
        row.createdAt,
        row.place,
        row.occurredAt,
        row.isFavorite ? 1 : 0,
        row.toolId,
        row.payload ?? null,
      );
    }
  });
}
