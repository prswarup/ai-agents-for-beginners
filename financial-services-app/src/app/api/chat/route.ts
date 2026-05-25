import { NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import type { MessageParam, ToolUseBlock } from '@anthropic-ai/sdk/resources/messages';
import {
  ACCOUNTS,
  TRANSACTIONS,
  getAccountById,
  findAccountByName,
  getTransactionsByAccount,
  getTransactionChain,
  analyzeStructuring,
  analyzeLaundering,
  analyzeUnusualVelocity,
  computeDashboardStats,
} from '@/lib/data';

const SYSTEM_PROMPT = `You are FinanceGuard AI, an expert financial crime detection assistant embedded in a money-transfer monitoring platform.

You help compliance officers and investigators by:
- Identifying suspicious patterns (structuring, layering, round-trips, unusual velocity)
- Tracing money flows through complex account networks
- Assessing risk levels and recommending next steps
- Generating concise intelligence reports

Dataset: 15 accounts across 12 countries, 155 transactions spanning Jan–May 2025.

Key accounts to know:
- ACC001 John Smith (US) — structuring suspect
- ACC003 Dragon Industries LLC (Cayman Islands) — shell company, risk 95/100
- ACC005 Apex Trading Corp (Hong Kong) — high risk 78/100
- ACC012 Sunrise Holdings Ltd (Panama) — shell company, risk 92/100
- ACC007 Prime Capital Fund SA (Switzerland) — high risk 68/100
- ACC010 Global Remittance Inc (UAE) — integration point, risk 72/100
- ACC009 Marcus Williams (US) — unusual velocity in March 2025

When you find suspicious patterns, explain:
1. What the pattern is and its AML significance
2. Which accounts and transactions are involved (use IDs)
3. The likely money-laundering stage (placement/layering/integration)
4. Recommended compliance actions

Be concise and precise. Use actual amounts and dates from the data.`;

// ─── Tool Definitions ───────────────────────────────────────────────────────

const TOOLS: Anthropic.Tool[] = [
  {
    name: 'get_statistics',
    description: 'Get overall statistics about all transactions and accounts in the database.',
    input_schema: { type: 'object', properties: {}, required: [] },
  },
  {
    name: 'search_transactions',
    description: 'Search and filter transactions by various criteria.',
    input_schema: {
      type: 'object',
      properties: {
        fromAccountId: { type: 'string', description: 'Filter by sender account ID (e.g. ACC001)' },
        toAccountId: { type: 'string', description: 'Filter by recipient account ID' },
        minAmount: { type: 'number', description: 'Minimum transaction amount' },
        maxAmount: { type: 'number', description: 'Maximum transaction amount' },
        suspicious: { type: 'boolean', description: 'If true, return only flagged/suspicious transactions' },
        flagType: {
          type: 'string',
          description: 'Filter by flag: STRUCTURING | SMURFING | LAYERING | ROUND_TRIP | UNUSUAL_VELOCITY | HIGH_RISK_JURISDICTION',
        },
        startDate: { type: 'string', description: 'Start date YYYY-MM-DD' },
        endDate: { type: 'string', description: 'End date YYYY-MM-DD' },
        limit: { type: 'number', description: 'Max results to return (default 20)' },
      },
      required: [],
    },
  },
  {
    name: 'get_account',
    description: 'Get full details and transaction summary for an account by ID or name.',
    input_schema: {
      type: 'object',
      properties: {
        accountId: { type: 'string', description: 'Account ID, e.g. ACC003' },
        accountName: { type: 'string', description: 'Partial account name to search for' },
      },
      required: [],
    },
  },
  {
    name: 'find_suspicious_patterns',
    description: 'Detect and analyze suspicious AML patterns in the database.',
    input_schema: {
      type: 'object',
      properties: {
        patternType: {
          type: 'string',
          description: 'Pattern to analyze: structuring | layering | round_trip | unusual_velocity | high_risk | all',
        },
      },
      required: [],
    },
  },
  {
    name: 'trace_money_flow',
    description: 'Trace outbound money flow from an account through the transaction network.',
    input_schema: {
      type: 'object',
      properties: {
        accountId: { type: 'string', description: 'Starting account ID' },
        hops: { type: 'number', description: 'Depth of tracing (1–5, default 3)' },
      },
      required: ['accountId'],
    },
  },
  {
    name: 'list_accounts',
    description: 'List all accounts with optional risk-level filter.',
    input_schema: {
      type: 'object',
      properties: {
        riskLevel: { type: 'string', description: 'Filter: low | medium | high | critical' },
        limit: { type: 'number', description: 'Max results' },
      },
      required: [],
    },
  },
];

// ─── Tool Executor ────────────────────────────────────────────────────────────

function executeTool(name: string, input: Record<string, unknown>): unknown {
  switch (name) {
    case 'get_statistics': {
      return computeDashboardStats();
    }

    case 'search_transactions': {
      let rows = TRANSACTIONS;
      if (input.fromAccountId) rows = rows.filter(t => t.fromAccountId === input.fromAccountId);
      if (input.toAccountId) rows = rows.filter(t => t.toAccountId === input.toAccountId);
      if (input.minAmount) rows = rows.filter(t => t.amount >= (input.minAmount as number));
      if (input.maxAmount) rows = rows.filter(t => t.amount <= (input.maxAmount as number));
      if (input.suspicious) rows = rows.filter(t => t.suspiciousFlags.length > 0);
      if (input.flagType) rows = rows.filter(t => t.suspiciousFlags.includes(input.flagType as never));
      if (input.startDate) rows = rows.filter(t => t.timestamp >= (input.startDate as string));
      if (input.endDate) rows = rows.filter(t => t.timestamp <= ((input.endDate as string) + 'T23:59:59Z'));
      const limit = (input.limit as number) ?? 20;
      const results = rows
        .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
        .slice(0, limit)
        .map(t => ({
          ...t,
          fromAccountName: getAccountById(t.fromAccountId)?.name,
          toAccountName: getAccountById(t.toAccountId)?.name,
        }));
      return { count: results.length, totalMatching: rows.length, transactions: results };
    }

    case 'get_account': {
      let account = input.accountId ? getAccountById(input.accountId as string) : undefined;
      if (!account && input.accountName) account = findAccountByName(input.accountName as string);
      if (!account) return { error: 'Account not found' };
      const txns = getTransactionsByAccount(account.id);
      const inflow = txns.filter(t => t.toAccountId === account!.id).reduce((s, t) => s + t.amount, 0);
      const outflow = txns.filter(t => t.fromAccountId === account!.id).reduce((s, t) => s + t.amount, 0);
      const flaggedCount = txns.filter(t => t.suspiciousFlags.length > 0).length;
      const counterpartyIds = Array.from(new Set([
        ...txns.filter(t => t.fromAccountId === account!.id).map(t => t.toAccountId),
        ...txns.filter(t => t.toAccountId === account!.id).map(t => t.fromAccountId),
      ]));
      const counterparties = counterpartyIds.map(id => ({ id, name: getAccountById(id)?.name }));
      return {
        account,
        stats: {
          transactionCount: txns.length,
          totalInflow: Math.round(inflow),
          totalOutflow: Math.round(outflow),
          netFlow: Math.round(inflow - outflow),
          flaggedTransactions: flaggedCount,
        },
        counterparties,
        recentTransactions: txns
          .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
          .slice(0, 10)
          .map(t => ({
            ...t,
            fromAccountName: getAccountById(t.fromAccountId)?.name,
            toAccountName: getAccountById(t.toAccountId)?.name,
          })),
      };
    }

    case 'find_suspicious_patterns': {
      const pt = ((input.patternType as string) ?? 'all').toLowerCase();
      const result: Record<string, unknown> = {};
      if (pt === 'all' || pt === 'structuring') result.structuring = analyzeStructuring();
      if (pt === 'all' || pt === 'layering') result.layering = analyzeLaundering();
      if (pt === 'all' || pt === 'unusual_velocity') result.unusualVelocity = analyzeUnusualVelocity();
      if (pt === 'all' || pt === 'round_trip') {
        const rt = TRANSACTIONS.filter(t => t.suspiciousFlags.includes('ROUND_TRIP'));
        result.roundTrip = {
          count: rt.length,
          totalAmount: rt.reduce((s, t) => s + t.amount, 0),
          transactions: rt.map(t => ({
            ...t,
            fromAccountName: getAccountById(t.fromAccountId)?.name,
            toAccountName: getAccountById(t.toAccountId)?.name,
          })),
        };
      }
      if (pt === 'all' || pt === 'high_risk') {
        const hr = TRANSACTIONS.filter(t => t.suspiciousFlags.includes('HIGH_RISK_JURISDICTION'));
        result.highRisk = {
          count: hr.length,
          totalAmount: hr.reduce((s, t) => s + t.amount, 0),
          jurisdictions: ['Cayman Islands', 'Panama', 'UAE', 'Hong Kong'],
        };
      }
      return result;
    }

    case 'trace_money_flow': {
      const accountId = input.accountId as string;
      const hops = Math.min((input.hops as number) ?? 3, 5);
      const chains = getTransactionChain(accountId, hops);
      const startAccount = getAccountById(accountId);
      return {
        startAccount,
        hops,
        chainCount: chains.length,
        chains: chains.slice(0, 10).map(chain => ({
          length: chain.length,
          totalAmount: chain.reduce((s, t) => s + t.amount, 0),
          hasSuspicious: chain.some(t => t.suspiciousFlags.length > 0),
          path: chain.map(t => ({
            txnId: t.id,
            amount: t.amount,
            currency: t.currency,
            from: getAccountById(t.fromAccountId)?.name,
            to: getAccountById(t.toAccountId)?.name,
            flags: t.suspiciousFlags,
            date: t.timestamp.slice(0, 10),
          })),
        })),
      };
    }

    case 'list_accounts': {
      const riskLevel = input.riskLevel as string | undefined;
      const limit = (input.limit as number) ?? 50;
      let accounts = ACCOUNTS;
      if (riskLevel) accounts = accounts.filter(a => a.riskLevel === riskLevel);
      return accounts
        .map(a => {
          const txns = getTransactionsByAccount(a.id);
          const flagged = txns.filter(t => t.suspiciousFlags.length > 0).length;
          return { ...a, txnCount: txns.length, flaggedCount: flagged };
        })
        .sort((a, b) => b.riskScore - a.riskScore)
        .slice(0, limit);
    }

    default:
      return { error: `Unknown tool: ${name}` };
  }
}

// ─── Chat Route ───────────────────────────────────────────────────────────────

export async function POST(req: Request) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        error: 'ANTHROPIC_API_KEY is not set. Create a .env.local file with ANTHROPIC_API_KEY=your_key to enable the AI agent.',
        demo: true,
      },
      { status: 503 }
    );
  }

  const body = await req.json();
  const userMessage: string = body.message ?? '';
  const history: { role: 'user' | 'assistant'; content: string }[] = body.history ?? [];

  if (!userMessage.trim()) {
    return NextResponse.json({ error: 'Empty message' }, { status: 400 });
  }

  const client = new Anthropic({ apiKey });

  // Build message history
  const messages: MessageParam[] = [
    ...history.map(m => ({ role: m.role, content: m.content } as MessageParam)),
    { role: 'user', content: userMessage },
  ];

  const toolsUsed: string[] = [];

  // Agentic loop — max 5 tool-use cycles
  for (let i = 0; i < 5; i++) {
    const response = await client.messages.create({
      model: 'claude-opus-4-7',
      max_tokens: 4096,
      system: SYSTEM_PROMPT,
      tools: TOOLS,
      messages,
    });

    if (response.stop_reason === 'end_turn') {
      const text = response.content
        .filter(b => b.type === 'text')
        .map(b => b.text)
        .join('');
      return NextResponse.json({ response: text, toolsUsed });
    }

    if (response.stop_reason === 'tool_use') {
      const toolUseBlocks = response.content.filter((b): b is ToolUseBlock => b.type === 'tool_use');
      const toolResults: Anthropic.ToolResultBlockParam[] = [];

      for (const block of toolUseBlocks) {
        toolsUsed.push(block.name);
        const result = executeTool(block.name, block.input as Record<string, unknown>);
        toolResults.push({
          type: 'tool_result',
          tool_use_id: block.id,
          content: JSON.stringify(result),
        });
      }

      messages.push({ role: 'assistant', content: response.content });
      messages.push({ role: 'user', content: toolResults });
      continue;
    }

    // stop_reason: max_tokens or other
    break;
  }

  return NextResponse.json({ error: 'Agent loop exceeded max iterations' }, { status: 500 });
}
