# Contributing to Soroban Contract Registry

This project is part of the [Drips Wave Program](https://www.drips.network/wave/stellar).

## Setup

```bash
git clone https://github.com/YOUR_USERNAME/soroban-registry
cd soroban-registry
yarn install
```

## Running Tests

```bash
# Rust contract tests
cargo test

# Indexer tests
cd indexer && yarn test
```

## Issue Labels

| Label | Description |
|-------|-------------|
| `good first issue` | Small, well-scoped |
| `help wanted` | Any experience level |
| `complexity: trivial` | < 1 hour |
| `complexity: low` | 1–4 hours |
| `complexity: medium` | 4–8 hours |
| `complexity: high` | 1–3 days |

## Open Areas

- **Contract**: `yank()`, `transfer_ownership()`, tags, admin key management
- **Indexer**: event streaming, FTS5 search, `getByOwner`, historical backfill
- **Frontend**: contract detail page, ABI viewer, publish form, pagination, tag filters
- **Tests**: API route tests, frontend component tests

## Pull Request Process

1. Fork and branch: `git checkout -b feat/your-feature`
2. Make changes and add tests
3. Run `cargo test` and `yarn test` — both must pass
4. Open a PR with a clear description
