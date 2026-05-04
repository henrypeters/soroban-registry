import { describe, it, expect, beforeEach } from 'vitest';
import { Store } from '../store';
import type { ContractEntry } from '../types';

function makeEntry(overrides: Partial<ContractEntry> = {}): ContractEntry {
  return {
    name: 'my-token',
    version: '1.0.0',
    contractId: 'CAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABSC4',
    owner: 'GAAZI4TCR3TY5OJHCTJC2A4QSY6CJWJH5IAJTGKIN2ER7LBNVKOCCWN',
    description: 'A test token',
    abi: '{}',
    sourceUrl: 'https://github.com/example/my-token',
    verified: false,
    publishedLedger: 100,
    indexedAt: Date.now(),
    ...overrides,
  };
}

describe('Store', () => {
  let store: Store;

  beforeEach(() => {
    store = new Store(':memory:');
  });

  it('upserts and retrieves an entry', () => {
    store.upsert(makeEntry());
    const entry = store.getByNameVersion('my-token', '1.0.0');
    expect(entry).toBeDefined();
    expect(entry!.name).toBe('my-token');
    expect(entry!.verified).toBe(false);
  });

  it('returns undefined for missing entry', () => {
    expect(store.getByNameVersion('missing', '1.0.0')).toBeUndefined();
  });

  it('lists versions for a name', () => {
    store.upsert(makeEntry({ version: '1.0.0' }));
    store.upsert(makeEntry({ version: '2.0.0' }));
    const versions = store.getVersions('my-token');
    expect(versions).toHaveLength(2);
    expect(versions).toContain('1.0.0');
    expect(versions).toContain('2.0.0');
  });

  it('searches by name', () => {
    store.upsert(makeEntry({ name: 'my-token' }));
    store.upsert(makeEntry({ name: 'other-contract', version: '1.0.0' }));
    const results = store.search('my-token');
    expect(results).toHaveLength(1);
    expect(results[0].name).toBe('my-token');
  });

  it('lists all entries', () => {
    store.upsert(makeEntry({ version: '1.0.0' }));
    store.upsert(makeEntry({ version: '2.0.0' }));
    expect(store.list()).toHaveLength(2);
  });

  // TODO: test search with FTS5 once implemented
  // TODO: test getByOwner once implemented
  // TODO: test getByTag once implemented
});
