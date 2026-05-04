import { useState, useEffect } from 'react';

interface ContractEntry {
  name: string;
  version: string;
  contractId: string;
  owner: string;
  description: string;
  verified: boolean;
}

export default function App() {
  const [contracts, setContracts] = useState<ContractEntry[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchContracts();
  }, []);

  async function fetchContracts(q?: string) {
    setLoading(true);
    setError(null);
    try {
      const url = q ? `/api/contracts?q=${encodeURIComponent(q)}` : '/api/contracts';
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setContracts(data.results);
    } catch (e) {
      setError('Failed to load contracts. Is the indexer running?');
    } finally {
      setLoading(false);
    }
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    fetchContracts(query);
  }

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '2rem', fontFamily: 'sans-serif' }}>
      <h1>Soroban Contract Registry</h1>
      <p style={{ color: '#666' }}>Discover and verify deployed Soroban smart contracts.</p>

      <form onSubmit={handleSearch} style={{ display: 'flex', gap: 8, marginBottom: '1.5rem' }}>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search contracts..."
          style={{ flex: 1, padding: '0.5rem', fontSize: '1rem' }}
        />
        <button type="submit" style={{ padding: '0.5rem 1rem' }}>Search</button>
      </form>

      {/* TODO: add tag filter buttons */}
      {/* TODO: add "Publish Contract" form */}
      {/* TODO: add contract detail page / modal with ABI viewer */}
      {/* TODO: add pagination controls */}

      {loading && <p>Loading...</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}

      {!loading && contracts.length === 0 && <p>No contracts found.</p>}

      <ul style={{ listStyle: 'none', padding: 0 }}>
        {contracts.map((c) => (
          <li
            key={`${c.name}@${c.version}`}
            style={{ border: '1px solid #ddd', borderRadius: 6, padding: '1rem', marginBottom: '0.75rem' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong>{c.name}</strong>
              <span style={{ fontSize: '0.85rem', color: '#888' }}>v{c.version}</span>
            </div>
            <p style={{ margin: '0.25rem 0', color: '#444' }}>{c.description}</p>
            <code style={{ fontSize: '0.75rem', color: '#666' }}>{c.contractId}</code>
            {c.verified && (
              <span style={{ marginLeft: 8, color: 'green', fontSize: '0.8rem' }}>✓ Verified</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
