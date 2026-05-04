import Database from 'better-sqlite3';
import type { ContractEntry } from './types';

export class Store {
  private db: Database.Database;

  constructor(dbPath = './registry.db') {
    this.db = new Database(dbPath);
    this._migrate();
  }

  private _migrate() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS contracts (
        name TEXT NOT NULL,
        version TEXT NOT NULL,
        contract_id TEXT NOT NULL,
        owner TEXT NOT NULL,
        description TEXT,
        abi TEXT,
        source_url TEXT,
        verified INTEGER DEFAULT 0,
        published_ledger INTEGER,
        indexed_at INTEGER,
        PRIMARY KEY (name, version)
      );
      CREATE INDEX IF NOT EXISTS idx_owner ON contracts(owner);
      CREATE INDEX IF NOT EXISTS idx_name ON contracts(name);
    `);
    // TODO: add tags table and contract_tags join table
    // TODO: add migration versioning
  }

  upsert(entry: ContractEntry): void {
    this.db
      .prepare(
        `INSERT OR REPLACE INTO contracts
         (name, version, contract_id, owner, description, abi, source_url, verified, published_ledger, indexed_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        entry.name,
        entry.version,
        entry.contractId,
        entry.owner,
        entry.description,
        entry.abi,
        entry.sourceUrl,
        entry.verified ? 1 : 0,
        entry.publishedLedger,
        entry.indexedAt,
      );
  }

  getByNameVersion(name: string, version: string): ContractEntry | undefined {
    const row = this.db
      .prepare('SELECT * FROM contracts WHERE name = ? AND version = ?')
      .get(name, version) as Record<string, unknown> | undefined;
    return row ? this._toEntry(row) : undefined;
  }

  getVersions(name: string): string[] {
    return (
      this.db
        .prepare('SELECT version FROM contracts WHERE name = ? ORDER BY indexed_at ASC')
        .all(name) as { version: string }[]
    ).map((r) => r.version);
  }

  search(query: string): ContractEntry[] {
    // TODO: replace with FTS5 full-text search for better results
    const rows = this.db
      .prepare(
        `SELECT * FROM contracts WHERE name LIKE ? OR description LIKE ? LIMIT 20`,
      )
      .all(`%${query}%`, `%${query}%`) as Record<string, unknown>[];
    return rows.map(this._toEntry);
  }

  list(limit = 20, offset = 0): ContractEntry[] {
    const rows = this.db
      .prepare('SELECT * FROM contracts ORDER BY indexed_at DESC LIMIT ? OFFSET ?')
      .all(limit, offset) as Record<string, unknown>[];
    return rows.map(this._toEntry);
  }

  // TODO: getByOwner(owner: string): ContractEntry[]
  // TODO: getByTag(tag: string): ContractEntry[]

  private _toEntry(row: Record<string, unknown>): ContractEntry {
    return {
      name: row.name as string,
      version: row.version as string,
      contractId: row.contract_id as string,
      owner: row.owner as string,
      description: row.description as string,
      abi: row.abi as string,
      sourceUrl: row.source_url as string,
      verified: Boolean(row.verified),
      publishedLedger: row.published_ledger as number,
      indexedAt: row.indexed_at as number,
    };
  }
}
