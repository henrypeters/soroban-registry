import { rpc, scValToNative } from '@stellar/stellar-sdk';
import type { Store } from './store';
import type { ContractEntry } from './types';

const POLL_INTERVAL_MS = 5000;

export class Indexer {
  private server: rpc.Server;
  private contractId: string;
  private store: Store;
  private running = false;

  constructor(rpcUrl: string, contractId: string, store: Store) {
    this.server = new rpc.Server(rpcUrl);
    this.contractId = contractId;
    this.store = store;
  }

  start() {
    this.running = true;
    console.log(`Indexer started, polling every ${POLL_INTERVAL_MS}ms`);
    this._poll();
  }

  stop() {
    this.running = false;
  }

  private async _poll() {
    while (this.running) {
      try {
        await this._syncLatest();
      } catch (err) {
        console.error('Poll error:', err);
      }
      await new Promise((r) => setTimeout(r, POLL_INTERVAL_MS));
    }
  }

  private async _syncLatest() {
    // TODO: use event streaming (getEvents) instead of polling contract state
    // TODO: track last indexed ledger to avoid re-processing
    // TODO: handle reorgs / ledger rollbacks
    console.log('Syncing latest contract entries...');
  }

  // TODO: implement _fetchEntry(name, version) using server.getContractData()
  // TODO: implement full historical backfill from genesis ledger
}
