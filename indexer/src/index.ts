import express from 'express';
import { Store } from './store';
import { Indexer } from './indexer';
import { createRouter } from './api';

const PORT = process.env.PORT ?? 3000;
const RPC_URL = process.env.RPC_URL ?? 'https://soroban-testnet.stellar.org';
const CONTRACT_ID = process.env.CONTRACT_ID ?? '';

if (!CONTRACT_ID) {
  console.warn('Warning: CONTRACT_ID not set. Indexer will not sync.');
}

const store = new Store(process.env.DB_PATH ?? './registry.db');
const indexer = new Indexer(RPC_URL, CONTRACT_ID, store);
const app = express();

app.use(express.json());
app.use('/api', createRouter(store));

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

app.listen(PORT, () => {
  console.log(`Registry API running on http://localhost:${PORT}`);
  if (CONTRACT_ID) indexer.start();
});
