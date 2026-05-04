export interface ContractEntry {
  name: string;
  version: string;
  contractId: string;
  owner: string;
  description: string;
  abi: string;
  sourceUrl: string;
  verified: boolean;
  publishedLedger: number;
  indexedAt: number; // unix timestamp
}

// TODO: add tags/categories field
// TODO: add download count tracking
