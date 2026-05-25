/**
 * Synthetic financial data modeled after create-context-graph's financial-services domain.
 * Implements the POLE+O entity model: Person, Organization, Location, Event, Object.
 *
 * Contains a realistic money-laundering scenario:
 *   1. Placement  — structuring (smurfing) below $10k reporting threshold
 *   2. Layering   — shell company chain across 4 jurisdictions
 *   3. Integration — "consulting fees" returning laundered funds to source
 */

import type {
  Account,
  Transaction,
  SuspiciousFlag,
  TransactionType,
  TransactionStatus,
  GraphData,
  DashboardStats,
} from './types';

// ─────────────────────────────────────────────
// ACCOUNTS  (15 entities across 12 countries)
// ─────────────────────────────────────────────

export const ACCOUNTS: Account[] = [
  {
    id: 'ACC001',
    name: 'John Smith',
    type: 'individual',
    country: 'United States',
    countryCode: 'US',
    city: 'New York',
    bankName: 'Chase Bank',
    accountNumber: '****4821',
    riskLevel: 'medium',
    riskScore: 42,
    tags: ['retail', 'structuring-suspect'],
    createdAt: '2022-03-15T10:00:00Z',
  },
  {
    id: 'ACC002',
    name: 'Sarah Johnson',
    type: 'individual',
    country: 'United States',
    countryCode: 'US',
    city: 'San Francisco',
    bankName: 'Bank of America',
    accountNumber: '****7234',
    riskLevel: 'low',
    riskScore: 12,
    tags: ['retail', 'employee'],
    createdAt: '2021-06-20T10:00:00Z',
  },
  {
    id: 'ACC003',
    name: 'Dragon Industries LLC',
    type: 'organization',
    country: 'Cayman Islands',
    countryCode: 'KY',
    city: 'George Town',
    bankName: 'Cayman National Bank',
    accountNumber: '****9102',
    riskLevel: 'critical',
    riskScore: 95,
    tags: ['shell-company', 'offshore', 'high-risk-jurisdiction'],
    createdAt: '2023-01-10T10:00:00Z',
  },
  {
    id: 'ACC004',
    name: 'First National Bank Corp',
    type: 'organization',
    country: 'United States',
    countryCode: 'US',
    city: 'Dallas',
    bankName: 'First National Bank',
    accountNumber: '****3847',
    riskLevel: 'low',
    riskScore: 15,
    tags: ['financial-institution', 'regulated'],
    createdAt: '1995-08-01T10:00:00Z',
  },
  {
    id: 'ACC005',
    name: 'Apex Trading Corp',
    type: 'organization',
    country: 'Hong Kong',
    countryCode: 'HK',
    city: 'Hong Kong',
    bankName: 'HSBC Hong Kong',
    accountNumber: '****5573',
    riskLevel: 'high',
    riskScore: 78,
    tags: ['trading', 'offshore', 'high-risk-jurisdiction'],
    createdAt: '2022-11-05T10:00:00Z',
  },
  {
    id: 'ACC006',
    name: 'Elena Rodriguez',
    type: 'individual',
    country: 'Mexico',
    countryCode: 'MX',
    city: 'Mexico City',
    bankName: 'BBVA México',
    accountNumber: '****2918',
    riskLevel: 'low',
    riskScore: 18,
    tags: ['retail', 'remittance'],
    createdAt: '2020-09-12T10:00:00Z',
  },
  {
    id: 'ACC007',
    name: 'Prime Capital Fund SA',
    type: 'organization',
    country: 'Switzerland',
    countryCode: 'CH',
    city: 'Geneva',
    bankName: 'UBS Switzerland',
    accountNumber: '****7891',
    riskLevel: 'high',
    riskScore: 68,
    tags: ['fund', 'offshore', 'private-banking'],
    createdAt: '2021-03-22T10:00:00Z',
  },
  {
    id: 'ACC008',
    name: 'TechFlow Solutions Inc',
    type: 'organization',
    country: 'Singapore',
    countryCode: 'SG',
    city: 'Singapore',
    bankName: 'DBS Bank',
    accountNumber: '****4462',
    riskLevel: 'low',
    riskScore: 10,
    tags: ['technology', 'legitimate-business', 'employer'],
    createdAt: '2019-05-14T10:00:00Z',
  },
  {
    id: 'ACC009',
    name: 'Marcus Williams',
    type: 'individual',
    country: 'United States',
    countryCode: 'US',
    city: 'Atlanta',
    bankName: 'Wells Fargo',
    accountNumber: '****6634',
    riskLevel: 'medium',
    riskScore: 55,
    tags: ['retail', 'employee', 'velocity-flag'],
    createdAt: '2023-02-08T10:00:00Z',
  },
  {
    id: 'ACC010',
    name: 'Global Remittance Inc',
    type: 'organization',
    country: 'United Arab Emirates',
    countryCode: 'AE',
    city: 'Dubai',
    bankName: 'Emirates NBD',
    accountNumber: '****8821',
    riskLevel: 'high',
    riskScore: 72,
    tags: ['remittance', 'high-risk-jurisdiction', 'integration-suspect'],
    createdAt: '2022-07-30T10:00:00Z',
  },
  {
    id: 'ACC011',
    name: 'Victoria Chen',
    type: 'individual',
    country: 'China',
    countryCode: 'CN',
    city: 'Shanghai',
    bankName: 'Bank of China',
    accountNumber: '****3301',
    riskLevel: 'low',
    riskScore: 22,
    tags: ['retail', 'employee'],
    createdAt: '2021-11-18T10:00:00Z',
  },
  {
    id: 'ACC012',
    name: 'Sunrise Holdings Ltd',
    type: 'organization',
    country: 'Panama',
    countryCode: 'PA',
    city: 'Panama City',
    bankName: 'Banistmo',
    accountNumber: '****6670',
    riskLevel: 'critical',
    riskScore: 92,
    tags: ['shell-company', 'offshore', 'high-risk-jurisdiction', 'layering-suspect'],
    createdAt: '2023-04-01T10:00:00Z',
  },
  {
    id: 'ACC013',
    name: 'Robert Martinez',
    type: 'individual',
    country: 'Colombia',
    countryCode: 'CO',
    city: 'Bogotá',
    bankName: 'Bancolombia',
    accountNumber: '****9945',
    riskLevel: 'medium',
    riskScore: 48,
    tags: ['retail', 'escalating-risk'],
    createdAt: '2022-12-03T10:00:00Z',
  },
  {
    id: 'ACC014',
    name: 'Nordic Finance Group AB',
    type: 'organization',
    country: 'Sweden',
    countryCode: 'SE',
    city: 'Stockholm',
    bankName: 'Swedbank',
    accountNumber: '****1156',
    riskLevel: 'low',
    riskScore: 8,
    tags: ['financial-services', 'legitimate-business'],
    createdAt: '2018-02-28T10:00:00Z',
  },
  {
    id: 'ACC015',
    name: 'Amira Hassan',
    type: 'individual',
    country: 'Egypt',
    countryCode: 'EG',
    city: 'Cairo',
    bankName: 'Commercial International Bank',
    accountNumber: '****7723',
    riskLevel: 'low',
    riskScore: 14,
    tags: ['retail', 'remittance'],
    createdAt: '2021-07-05T10:00:00Z',
  },
];

// ─────────────────────────────────────────────
// TRANSACTION GENERATOR
// ─────────────────────────────────────────────

let _counter = 1;

function txn(
  from: string,
  to: string,
  amount: number,
  currency: string,
  type: TransactionType,
  status: TransactionStatus,
  timestamp: string,
  description: string,
  flags: SuspiciousFlag[],
  riskScore: number,
  memo?: string
): Transaction {
  const id = `TXN${String(_counter++).padStart(5, '0')}`;
  const ref = `REF${id}${Math.floor(Math.random() * 9000 + 1000)}`;
  return {
    id,
    fromAccountId: from,
    toAccountId: to,
    amount: Math.round(amount * 100) / 100,
    currency,
    type,
    status,
    timestamp,
    description,
    referenceNumber: ref,
    suspiciousFlags: flags,
    riskScore,
    memo,
  };
}

// ─────────────────────────────────────────────
// TRANSACTIONS — ~155 total
// ─────────────────────────────────────────────

const all: Transaction[] = [];

// ════════════════════════════════════════════
// PATTERN A: STRUCTURING / SMURFING
// John Smith → Dragon Industries (Jan 2025)
// 12 transfers, all $9,400–$9,850 — below $10k CTR threshold
// ════════════════════════════════════════════
const structAmounts = [9450, 9620, 9800, 9550, 9700, 9480, 9850, 9600, 9750, 9500, 9650, 9400];
const structDates = [
  '2025-01-03T09:15:00Z', '2025-01-06T11:30:00Z', '2025-01-09T10:00:00Z',
  '2025-01-12T14:20:00Z', '2025-01-15T09:45:00Z', '2025-01-17T16:10:00Z',
  '2025-01-20T11:00:00Z', '2025-01-22T13:30:00Z', '2025-01-24T10:15:00Z',
  '2025-01-27T15:00:00Z', '2025-01-29T09:30:00Z', '2025-01-31T14:00:00Z',
];
for (let i = 0; i < 12; i++) {
  all.push(txn(
    'ACC001', 'ACC003', structAmounts[i], 'USD', 'WIRE', 'completed',
    structDates[i], 'Investment transfer',
    ['STRUCTURING', 'SMURFING'], 88,
    'Cash deposit — offshore investment vehicle'
  ));
}

// ════════════════════════════════════════════
// PATTERN B: LAYERING CHAIN (Feb–Apr 2025)
// Dragon Industries → Apex Trading → Sunrise Holdings → Prime Capital Fund
// ════════════════════════════════════════════

// Layer 1: Dragon Industries → Apex Trading (Feb 2025)
[
  [25000, '2025-02-03T14:30:00Z', 'Trading services fee'],
  [45000, '2025-02-07T10:00:00Z', 'Investment fund transfer'],
  [65000, '2025-02-14T11:15:00Z', 'Asset acquisition payment'],
  [85000, '2025-02-21T09:00:00Z', 'Business expansion transfer'],
  [35000, '2025-02-28T16:00:00Z', 'Corporate operational transfer'],
].forEach(([amt, ts, desc]) => {
  all.push(txn('ACC003', 'ACC005', amt as number, 'USD', 'SWIFT', 'completed',
    ts as string, desc as string, ['LAYERING', 'HIGH_RISK_JURISDICTION'], 82));
});

// Layer 2: Apex Trading → Sunrise Holdings (Mar 2025)
[
  [80000, '2025-03-04T10:15:00Z', 'Investment services'],
  [100000, '2025-03-10T14:00:00Z', 'Portfolio reallocation'],
  [85000, '2025-03-25T09:30:00Z', 'Capital movement'],
].forEach(([amt, ts, desc]) => {
  all.push(txn('ACC005', 'ACC012', amt as number, 'USD', 'SWIFT', 'completed',
    ts as string, desc as string, ['LAYERING', 'HIGH_RISK_JURISDICTION'], 87));
});

// Layer 3: Sunrise Holdings → Prime Capital Fund (Apr 2025)
[
  [150000, '2025-04-02T09:00:00Z', 'Fund management services'],
  [120000, '2025-04-18T14:30:00Z', 'Capital repatriation'],
].forEach(([amt, ts, desc]) => {
  all.push(txn('ACC012', 'ACC007', amt as number, 'USD', 'SWIFT', 'completed',
    ts as string, desc as string, ['LAYERING', 'HIGH_RISK_JURISDICTION'], 85));
});

// ════════════════════════════════════════════
// PATTERN C: INTEGRATION / ROUND-TRIP (May 2025)
// Prime Capital Fund → Global Remittance → John Smith ("consulting fees")
// ════════════════════════════════════════════
all.push(txn('ACC007', 'ACC010', 200000, 'USD', 'SWIFT', 'flagged',
  '2025-05-02T11:00:00Z', 'Consulting fee payment',
  ['ROUND_TRIP', 'HIGH_RISK_JURISDICTION'], 91,
  'Payment for advisory services — Project Alpha'));
all.push(txn('ACC010', 'ACC001', 185000, 'USD', 'WIRE', 'flagged',
  '2025-05-15T14:20:00Z', 'Consulting fee — Project Alpha',
  ['ROUND_TRIP', 'HIGH_RISK_JURISDICTION'], 94,
  'Advisory fee settlement — John Smith Consulting LLC'));
all.push(txn('ACC010', 'ACC001', 12000, 'USD', 'WIRE', 'flagged',
  '2025-05-22T09:45:00Z', 'Monthly advisory retainer',
  ['ROUND_TRIP'], 90, 'Retainer — May 2025'));

// ════════════════════════════════════════════
// LEGITIMATE: TechFlow Solutions payroll + vendor payments
// ════════════════════════════════════════════
const payrollDates = ['2025-01-31', '2025-02-28', '2025-03-31', '2025-04-30', '2025-05-30'];
payrollDates.forEach(d => {
  all.push(txn('ACC008', 'ACC002', 6500, 'USD', 'ACH', 'completed',
    `${d}T08:00:00Z`, 'Monthly salary — Sarah Johnson', [], 5));
  all.push(txn('ACC008', 'ACC009', 5800, 'USD', 'ACH', 'completed',
    `${d}T08:05:00Z`, 'Monthly salary — Marcus Williams', [], 5));
  all.push(txn('ACC008', 'ACC011', 7200, 'SGD', 'ACH', 'completed',
    `${d}T08:10:00Z`, 'Monthly salary — Victoria Chen', [], 5));
});

// TechFlow vendor & banking fees
all.push(txn('ACC008', 'ACC014', 25000, 'USD', 'WIRE', 'completed',
  '2025-02-15T10:00:00Z', 'Q1 financial consulting services', [], 8));
all.push(txn('ACC008', 'ACC014', 25000, 'USD', 'WIRE', 'completed',
  '2025-05-15T10:00:00Z', 'Q2 financial consulting services', [], 8));
[1, 2, 3, 4, 5].forEach(m => {
  all.push(txn('ACC008', 'ACC004', 1500, 'USD', 'ACH', 'completed',
    `2025-0${m}-05T10:00:00Z`, 'Monthly banking service fee', [], 3));
});

// ════════════════════════════════════════════
// CONSUMER TRANSACTIONS
// ════════════════════════════════════════════

// Sarah Johnson rent + utilities
[1, 2, 3, 4, 5].forEach(m => {
  all.push(txn('ACC002', 'ACC004', 2200, 'USD', 'ACH', 'completed',
    `2025-0${m}-01T09:00:00Z`, 'Monthly rent payment', [], 5));
});
all.push(txn('ACC002', 'ACC004', 148, 'USD', 'ACH', 'completed',
  '2025-01-15T10:00:00Z', 'Electricity bill', [], 3));
all.push(txn('ACC002', 'ACC004', 155, 'USD', 'ACH', 'completed',
  '2025-02-15T10:00:00Z', 'Electricity bill', [], 3));
all.push(txn('ACC002', 'ACC004', 162, 'USD', 'ACH', 'completed',
  '2025-03-15T10:00:00Z', 'Electricity bill', [], 3));

// Elena Rodriguez — monthly remittances
[1, 2, 3, 4, 5].forEach(m => {
  all.push(txn('ACC006', 'ACC015', 800, 'USD', 'WIRE', 'completed',
    `2025-0${m}-10T14:00:00Z`, 'Family remittance', [], 12));
});

// Amira Hassan — inbound support
[1, 2, 3, 4, 5].forEach(m => {
  all.push(txn('ACC004', 'ACC015', 500, 'USD', 'WIRE', 'completed',
    `2025-0${m}-05T12:00:00Z`, 'Family support transfer', [], 10));
});

// Marcus Williams regular monthly spend (Jan–Feb only — stops in Mar due to velocity scheme)
all.push(txn('ACC009', 'ACC004', 1850, 'USD', 'ACH', 'completed',
  '2025-01-02T10:00:00Z', 'Rent payment', [], 5));
all.push(txn('ACC009', 'ACC004', 1850, 'USD', 'ACH', 'completed',
  '2025-02-02T10:00:00Z', 'Rent payment', [], 5));
all.push(txn('ACC009', 'ACC004', 300, 'USD', 'ACH', 'completed',
  '2025-01-18T10:00:00Z', 'Car insurance', [], 4));
all.push(txn('ACC009', 'ACC004', 300, 'USD', 'ACH', 'completed',
  '2025-02-18T10:00:00Z', 'Car insurance', [], 4));

// ════════════════════════════════════════════
// PATTERN D: UNUSUAL VELOCITY
// Marcus Williams: 1–2/month Jan–Feb, then 25 transfers in March to Global Remittance (UAE)
// ════════════════════════════════════════════
const velDates = [
  '2025-03-01T09:00:00Z', '2025-03-01T15:30:00Z', '2025-03-02T10:00:00Z',
  '2025-03-02T16:00:00Z', '2025-03-03T09:30:00Z', '2025-03-03T14:00:00Z',
  '2025-03-04T11:00:00Z', '2025-03-05T09:00:00Z', '2025-03-05T17:00:00Z',
  '2025-03-06T10:30:00Z', '2025-03-06T15:00:00Z', '2025-03-07T09:45:00Z',
  '2025-03-08T11:15:00Z', '2025-03-08T16:30:00Z', '2025-03-09T10:00:00Z',
  '2025-03-10T09:00:00Z', '2025-03-10T14:30:00Z', '2025-03-11T11:00:00Z',
  '2025-03-12T10:15:00Z', '2025-03-13T09:30:00Z', '2025-03-14T14:00:00Z',
  '2025-03-15T10:00:00Z', '2025-03-17T11:30:00Z', '2025-03-19T09:00:00Z',
  '2025-03-21T14:00:00Z',
];
const velAmts = [1200,1500,2000,800,1800,900,1100,2200,650,1400,1750,950,2100,1300,1650,1900,750,1050,2300,1450,1700,1600,1250,2050,1350];
velDates.forEach((ts, i) => {
  all.push(txn('ACC009', 'ACC010', velAmts[i], 'USD', 'WIRE', 'completed',
    ts, 'Money transfer service', ['UNUSUAL_VELOCITY', 'HIGH_RISK_JURISDICTION'], 72));
});

// ════════════════════════════════════════════
// PATTERN E: ROBERT MARTINEZ — escalating suspicious activity
// Normal Jan–Feb, then large transfers to high-risk entities
// ════════════════════════════════════════════
all.push(txn('ACC013', 'ACC004', 500, 'USD', 'ACH', 'completed',
  '2025-01-10T10:00:00Z', 'Bill payment', [], 15));
all.push(txn('ACC013', 'ACC004', 300, 'USD', 'ACH', 'completed',
  '2025-01-22T10:00:00Z', 'Utility payment', [], 15));
all.push(txn('ACC013', 'ACC004', 450, 'USD', 'ACH', 'completed',
  '2025-02-08T10:00:00Z', 'Bill payment', [], 15));
all.push(txn('ACC013', 'ACC004', 200, 'USD', 'ACH', 'completed',
  '2025-02-18T10:00:00Z', 'Utility payment', [], 15));
all.push(txn('ACC013', 'ACC004', 350, 'USD', 'ACH', 'completed',
  '2025-02-25T10:00:00Z', 'Bank transfer', [], 15));
// Suspicious escalation
all.push(txn('ACC013', 'ACC010', 18500, 'USD', 'WIRE', 'flagged',
  '2025-03-12T11:00:00Z', 'Business services', ['HIGH_RISK_JURISDICTION'], 78));
all.push(txn('ACC013', 'ACC010', 22000, 'USD', 'WIRE', 'flagged',
  '2025-04-08T11:00:00Z', 'Consulting services', ['HIGH_RISK_JURISDICTION'], 80));
all.push(txn('ACC013', 'ACC003', 15000, 'USD', 'WIRE', 'flagged',
  '2025-04-22T11:00:00Z', 'Investment transfer', ['HIGH_RISK_JURISDICTION'], 82));
all.push(txn('ACC013', 'ACC005', 31000, 'USD', 'SWIFT', 'blocked',
  '2025-05-09T11:00:00Z', 'Trading services', ['HIGH_RISK_JURISDICTION', 'LAYERING'], 89));
all.push(txn('ACC013', 'ACC012', 27500, 'USD', 'SWIFT', 'blocked',
  '2025-05-18T11:00:00Z', 'Investment fund', ['HIGH_RISK_JURISDICTION', 'LAYERING'], 91));

// ════════════════════════════════════════════
// LEGITIMATE: Correspondent banking & misc
// ════════════════════════════════════════════
all.push(txn('ACC014', 'ACC004', 75000, 'USD', 'SWIFT', 'completed',
  '2025-01-15T10:00:00Z', 'Financial services settlement', [], 10));
all.push(txn('ACC014', 'ACC008', 120000, 'USD', 'SWIFT', 'completed',
  '2025-03-10T10:00:00Z', 'Investment portfolio transfer', [], 10));
all.push(txn('ACC004', 'ACC014', 50000, 'USD', 'SWIFT', 'completed',
  '2025-04-20T10:00:00Z', 'Correspondent banking settlement', [], 8));
all.push(txn('ACC004', 'ACC008', 250000, 'USD', 'SWIFT', 'completed',
  '2025-02-10T10:00:00Z', 'Correspondent banking transfer', [], 8));
all.push(txn('ACC008', 'ACC004', 185000, 'USD', 'SWIFT', 'completed',
  '2025-03-28T10:00:00Z', 'Correspondent banking return', [], 8));

all.push(txn('ACC011', 'ACC004', 1200, 'USD', 'WIRE', 'completed',
  '2025-01-20T10:00:00Z', 'International transfer', [], 10));
all.push(txn('ACC011', 'ACC006', 3500, 'USD', 'WIRE', 'completed',
  '2025-02-14T10:00:00Z', 'Personal transfer', [], 12));
all.push(txn('ACC011', 'ACC004', 800, 'USD', 'WIRE', 'completed',
  '2025-03-22T10:00:00Z', 'Payment', [], 10));
all.push(txn('ACC006', 'ACC004', 1200, 'USD', 'WIRE', 'completed',
  '2025-04-12T10:00:00Z', 'Tax payment', [], 8));
all.push(txn('ACC015', 'ACC004', 250, 'USD', 'ACH', 'completed',
  '2025-02-20T10:00:00Z', 'Subscription payment', [], 5));

export const TRANSACTIONS: Transaction[] = all;

// ─────────────────────────────────────────────
// QUERY HELPERS (simulate Neo4j Cypher queries)
// ─────────────────────────────────────────────

export function getAccountById(id: string): Account | undefined {
  return ACCOUNTS.find(a => a.id === id);
}

export function findAccountByName(name: string): Account | undefined {
  const lower = name.toLowerCase();
  return ACCOUNTS.find(a => a.name.toLowerCase().includes(lower));
}

export function getTransactionsByAccount(accountId: string): Transaction[] {
  return TRANSACTIONS.filter(
    t => t.fromAccountId === accountId || t.toAccountId === accountId
  );
}

export function getSuspiciousTransactions(): Transaction[] {
  return TRANSACTIONS.filter(t => t.suspiciousFlags.length > 0);
}

export function getTransactionChain(startAccountId: string, hops = 3): Transaction[][] {
  const chains: Transaction[][] = [];
  const visited = new Set<string>();

  function dfs(accountId: string, depth: number, path: Transaction[]) {
    if (depth === 0) {
      if (path.length > 0) chains.push([...path]);
      return;
    }
    const outbound = TRANSACTIONS.filter(t => t.fromAccountId === accountId);
    for (const t of outbound) {
      if (!visited.has(t.id)) {
        visited.add(t.id);
        path.push(t);
        dfs(t.toAccountId, depth - 1, path);
        path.pop();
        visited.delete(t.id);
      }
    }
  }

  dfs(startAccountId, Math.min(hops, 5), []);
  return chains;
}

// ─────────────────────────────────────────────
// GRAPH DATA — for D3 force visualization
// ─────────────────────────────────────────────

export function buildGraphData(): GraphData {
  const nodes = ACCOUNTS.map(a => {
    const txns = getTransactionsByAccount(a.id);
    const volume = txns.reduce((s, t) => s + t.amount, 0);
    return {
      id: a.id,
      label: a.name,
      type: a.type,
      riskLevel: a.riskLevel,
      riskScore: a.riskScore,
      country: a.country,
      countryCode: a.countryCode,
      volume,
      txnCount: txns.length,
    };
  });

  const edgeMap = new Map<string, {
    totalAmount: number;
    transactionCount: number;
    hasSuspicious: boolean;
    flags: Set<string>;
  }>();

  for (const t of TRANSACTIONS) {
    const key = `${t.fromAccountId}__${t.toAccountId}`;
    const existing = edgeMap.get(key) ?? {
      totalAmount: 0,
      transactionCount: 0,
      hasSuspicious: false,
      flags: new Set<string>(),
    };
    existing.totalAmount += t.amount;
    existing.transactionCount += 1;
    if (t.suspiciousFlags.length > 0) existing.hasSuspicious = true;
    t.suspiciousFlags.forEach(f => existing.flags.add(f));
    edgeMap.set(key, existing);
  }

  const edges = Array.from(edgeMap.entries()).map(([key, data], i) => {
    const [source, target] = key.split('__');
    return {
      id: `E${i + 1}`,
      source,
      target,
      totalAmount: Math.round(data.totalAmount),
      transactionCount: data.transactionCount,
      hasSuspicious: data.hasSuspicious,
      flags: Array.from(data.flags) as SuspiciousFlag[],
    };
  });

  return { nodes, edges };
}

// ─────────────────────────────────────────────
// DASHBOARD STATS
// ─────────────────────────────────────────────

export function computeDashboardStats(): DashboardStats {
  const flagged = TRANSACTIONS.filter(t => t.suspiciousFlags.length > 0);
  const totalVolume = TRANSACTIONS.reduce((s, t) => s + t.amount, 0);
  const flaggedVolume = flagged.reduce((s, t) => s + t.amount, 0);

  // Monthly buckets
  const monthMap = new Map<string, { volume: number; flagged: number; count: number }>();
  for (const t of TRANSACTIONS) {
    const key = t.timestamp.slice(0, 7);
    const b = monthMap.get(key) ?? { volume: 0, flagged: 0, count: 0 };
    b.volume += t.amount;
    b.count += 1;
    if (t.suspiciousFlags.length > 0) b.flagged += t.amount;
    monthMap.set(key, b);
  }
  const monthlyVolume = Array.from(monthMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, b]) => ({
      month: new Date(key + '-01').toLocaleString('default', { month: 'short', year: '2-digit' }),
      volume: Math.round(b.volume),
      flagged: Math.round(b.flagged),
      count: b.count,
    }));

  // By type
  const typeMap = new Map<string, { count: number; volume: number }>();
  for (const t of TRANSACTIONS) {
    const b = typeMap.get(t.type) ?? { count: 0, volume: 0 };
    b.count += 1;
    b.volume += t.amount;
    typeMap.set(t.type, b);
  }
  const byType = Array.from(typeMap.entries()).map(([type, b]) => ({ type, ...b }));

  // Top accounts by volume
  const acctVol = new Map<string, number>();
  for (const t of TRANSACTIONS) {
    acctVol.set(t.fromAccountId, (acctVol.get(t.fromAccountId) ?? 0) + t.amount);
    acctVol.set(t.toAccountId, (acctVol.get(t.toAccountId) ?? 0) + t.amount);
  }
  const topAccounts = Array.from(acctVol.entries())
    .map(([id, volume]) => {
      const acct = getAccountById(id)!;
      return { id, name: acct.name, volume: Math.round(volume), riskLevel: acct.riskLevel };
    })
    .sort((a, b) => b.volume - a.volume)
    .slice(0, 8);

  return {
    totalTransactions: TRANSACTIONS.length,
    totalVolume: Math.round(totalVolume),
    flaggedTransactions: flagged.length,
    flaggedVolume: Math.round(flaggedVolume),
    uniqueAccounts: ACCOUNTS.length,
    highRiskAccounts: ACCOUNTS.filter(a => a.riskLevel === 'high' || a.riskLevel === 'critical').length,
    monthlyVolume,
    byType,
    topAccounts,
  };
}

// ─────────────────────────────────────────────
// AML PATTERN ANALYSIS (for AI agent tools)
// ─────────────────────────────────────────────

export function analyzeStructuring() {
  const suspects = new Map<string, Transaction[]>();
  for (const t of TRANSACTIONS) {
    if (t.suspiciousFlags.includes('STRUCTURING') || t.suspiciousFlags.includes('SMURFING')) {
      const key = t.fromAccountId;
      const arr = suspects.get(key) ?? [];
      arr.push(t);
      suspects.set(key, arr);
    }
  }
  return Array.from(suspects.entries()).map(([acctId, txns]) => ({
    account: getAccountById(acctId),
    transactionCount: txns.length,
    totalAmount: txns.reduce((s, t) => s + t.amount, 0),
    averageAmount: txns.reduce((s, t) => s + t.amount, 0) / txns.length,
    dateRange: { from: txns[0]?.timestamp, to: txns[txns.length - 1]?.timestamp },
    transactions: txns,
  }));
}

export function analyzeLaundering() {
  const chain = TRANSACTIONS.filter(t => t.suspiciousFlags.includes('LAYERING'));
  return {
    description: 'Detected multi-hop layering chain across offshore jurisdictions',
    hops: [
      { from: 'Dragon Industries LLC (KY)', to: 'Apex Trading Corp (HK)', txnCount: 5, totalAmount: 255000 },
      { from: 'Apex Trading Corp (HK)', to: 'Sunrise Holdings Ltd (PA)', txnCount: 3, totalAmount: 265000 },
      { from: 'Sunrise Holdings Ltd (PA)', to: 'Prime Capital Fund SA (CH)', txnCount: 2, totalAmount: 270000 },
    ],
    transactions: chain,
  };
}

export function analyzeUnusualVelocity() {
  const velTxns = TRANSACTIONS.filter(t => t.suspiciousFlags.includes('UNUSUAL_VELOCITY'));
  const acct = getAccountById('ACC009');
  return {
    account: acct,
    normalMonthlyAvg: 2,
    marchCount: velTxns.length,
    marchTotal: velTxns.reduce((s, t) => s + t.amount, 0),
    transactions: velTxns,
  };
}
