# Soroban Contract Registry

A public registry for discovering, publishing, and verifying deployed Soroban smart contracts on the Stellar network — like npm, but for on-chain contracts.

---

## Overview

The Soroban Contract Registry solves a real problem in the Stellar ecosystem: there is no standard way to discover what contracts exist, who deployed them, or whether their source code has been verified. This project provides:

- An **on-chain registry contract** where developers publish contract metadata and ABIs
- An **off-chain indexer** that syncs registry state and exposes a REST API for fast search
- A **frontend** for browsing, searching, and inspecting contracts

---

## Architecture

```
soroban-registry/
├── contracts/registry/   # Soroban smart contract (Rust)
├── indexer/              # Off-chain indexer + REST API (TypeScript, SQLite)
└── frontend/             # Search and discovery UI (React)
```

---

## Registry Contract

Deployed on Stellar Soroban. Stores contract metadata on-chain.

| Function | Description |
|----------|-------------|
| `publish(owner, name, version, contract_id, description, abi, source_url)` | Publish a new contract version |
| `get(name, version)` | Retrieve a contract entry |
| `get_versions(name)` | List all published versions for a name |
| `count()` | Total number of published contracts |
| `verify(admin, name, version)` | Mark a contract as source-verified (admin only) |

Name + version pairs are unique and immutable once published.

---

## Indexer API

The indexer syncs on-chain registry state to a local SQLite database and exposes a REST API.

**Base URL:** `http://localhost:3000`

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/contracts` | List all contracts. Supports `?q=` for search, `?limit=` and `?offset=` for pagination |
| `GET` | `/api/contracts/:name` | Get all versions of a contract by name |
| `GET` | `/api/contracts/:name/:version` | Get a specific contract entry |
| `GET` | `/health` | Health check |

---

## Getting Started

### Prerequisites

- Rust with the `wasm32-unknown-unknown` target: `rustup target add wasm32-unknown-unknown`
- [soroban-cli](https://soroban.stellar.org/docs/getting-started/setup)
- Node.js ≥ 20
- Yarn

### Installation

```bash
git clone https://github.com/YOUR_USERNAME/soroban-registry
cd soroban-registry
yarn install
```

### Build & Test Contracts

```bash
cargo test
cargo build --target wasm32-unknown-unknown --release
```

### Run the Indexer

```bash
cd indexer
yarn install
CONTRACT_ID=<your-deployed-contract-id> yarn dev
```

The API will be available at `http://localhost:3000`.

### Run the Frontend

```bash
cd frontend
yarn install
yarn dev
```

The frontend proxies `/api` requests to the indexer at `http://localhost:3000`.

---

## Roadmap

The following features are planned and tracked as open issues. Contributions are welcome.

- [ ] Event-driven indexer using `getEvents` instead of polling
- [ ] Full-text search (FTS5) in the indexer
- [ ] `yank()` — unpublish a contract version
- [ ] `transfer_ownership()` — transfer a contract entry to a new owner
- [ ] Tags and categories on contract entries
- [ ] `GET /api/contracts/owner/:address` endpoint
- [ ] Historical backfill from genesis ledger
- [ ] Contract detail page with ABI viewer
- [ ] "Publish Contract" form in the frontend
- [ ] Frontend pagination
- [ ] Proper admin key management in the registry contract

See all open issues [here](https://github.com/YOUR_USERNAME/soroban-registry/issues).

---

## Contributing

Contributions are welcome at all experience levels. See [CONTRIBUTING.md](./CONTRIBUTING.md) for setup instructions and issue labels.

---

## License

[MIT](./LICENSE)
