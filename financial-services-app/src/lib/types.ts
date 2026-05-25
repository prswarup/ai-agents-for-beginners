// POLE+O model — inspired by create-context-graph's entity architecture
// Person, Organization, Location, Event, Object

export type AccountType = 'individual' | 'organization';
export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';
export type TransactionType = 'WIRE' | 'ACH' | 'SWIFT' | 'INTERNAL' | 'CRYPTO';
export type TransactionStatus = 'completed' | 'pending' | 'flagged' | 'blocked';
export type SuspiciousFlag =
  | 'STRUCTURING'
  | 'HIGH_RISK_JURISDICTION'
  | 'ROUND_TRIP'
  | 'UNUSUAL_VELOCITY'
  | 'LAYERING'
  | 'SMURFING';

// Person / Organization — POLE Person+Organization
export interface Account {
  id: string;
  name: string;
  type: AccountType;
  country: string;
  countryCode: string;
  city: string;
  bankName: string;
  accountNumber: string;
  riskLevel: RiskLevel;
  riskScore: number; // 0-100
  tags: string[];
  createdAt: string;
}

// Event / Object — POLE Event+Object
export interface Transaction {
  id: string;
  fromAccountId: string;
  toAccountId: string;
  amount: number;
  currency: string;
  type: TransactionType;
  status: TransactionStatus;
  timestamp: string;
  description: string;
  referenceNumber: string;
  suspiciousFlags: SuspiciousFlag[];
  riskScore: number;
  memo?: string;
}

// Graph data for D3 visualization
export interface GraphNode {
  id: string;
  label: string;
  type: AccountType;
  riskLevel: RiskLevel;
  riskScore: number;
  country: string;
  countryCode: string;
  volume: number;
  txnCount: number;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  totalAmount: number;
  transactionCount: number;
  hasSuspicious: boolean;
  flags: SuspiciousFlag[];
}

export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

// Chat
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  toolsUsed?: string[];
}

// Stats for dashboard
export interface MonthlyBucket {
  month: string;
  volume: number;
  flagged: number;
  count: number;
}

export interface TypeBucket {
  type: string;
  count: number;
  volume: number;
}

export interface DashboardStats {
  totalTransactions: number;
  totalVolume: number;
  flaggedTransactions: number;
  flaggedVolume: number;
  uniqueAccounts: number;
  highRiskAccounts: number;
  monthlyVolume: MonthlyBucket[];
  byType: TypeBucket[];
  topAccounts: { id: string; name: string; volume: number; riskLevel: RiskLevel }[];
}
