import express from 'express';
import type { Store } from './store';

export function createRouter(store: Store) {
  const router = express.Router();

  // GET /contracts?q=&limit=&offset=
  router.get('/contracts', (req, res) => {
    const q = req.query.q as string | undefined;
    const limit = Math.min(parseInt(req.query.limit as string) || 20, 100);
    const offset = parseInt(req.query.offset as string) || 0;

    const results = q ? store.search(q) : store.list(limit, offset);
    res.json({ results, count: results.length });
  });

  // GET /contracts/:name
  router.get('/contracts/:name', (req, res) => {
    const versions = store.getVersions(req.params.name);
    if (!versions.length) return res.status(404).json({ error: 'not found' });
    res.json({ name: req.params.name, versions });
  });

  // GET /contracts/:name/:version
  router.get('/contracts/:name/:version', (req, res) => {
    const entry = store.getByNameVersion(req.params.name, req.params.version);
    if (!entry) return res.status(404).json({ error: 'not found' });
    res.json(entry);
  });

  // TODO: GET /contracts/owner/:address
  // TODO: GET /contracts/tag/:tag
  // TODO: POST /contracts/:name/:version/report  (report malicious contract)

  return router;
}
