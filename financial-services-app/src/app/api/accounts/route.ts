import { NextResponse } from 'next/server';
import { ACCOUNTS, TRANSACTIONS, getTransactionsByAccount } from '@/lib/data';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const accountId = url.searchParams.get('id');
  const riskLevel = url.searchParams.get('riskLevel');

  if (accountId) {
    const account = ACCOUNTS.find(a => a.id === accountId);
    if (!account) return NextResponse.json({ error: 'Account not found' }, { status: 404 });
    const txns = getTransactionsByAccount(accountId);
    const totalInflow = txns.filter(t => t.toAccountId === accountId).reduce((s, t) => s + t.amount, 0);
    const totalOutflow = txns.filter(t => t.fromAccountId === accountId).reduce((s, t) => s + t.amount, 0);
    const flaggedCount = txns.filter(t => t.suspiciousFlags.length > 0).length;
    return NextResponse.json({
      account,
      transactions: txns.sort((a, b) => b.timestamp.localeCompare(a.timestamp)),
      stats: {
        totalInflow: Math.round(totalInflow),
        totalOutflow: Math.round(totalOutflow),
        txnCount: txns.length,
        flaggedCount,
      },
    });
  }

  let accounts = ACCOUNTS;
  if (riskLevel) accounts = accounts.filter(a => a.riskLevel === riskLevel);

  // Compute per-account stats
  const enriched = accounts.map(a => {
    const txns = getTransactionsByAccount(a.id);
    const totalInflow = txns.filter(t => t.toAccountId === a.id).reduce((s, t) => s + t.amount, 0);
    const totalOutflow = txns.filter(t => t.fromAccountId === a.id).reduce((s, t) => s + t.amount, 0);
    const flagged = txns.filter(t => t.suspiciousFlags.length > 0).length;
    return {
      ...a,
      stats: {
        txnCount: txns.length,
        totalInflow: Math.round(totalInflow),
        totalOutflow: Math.round(totalOutflow),
        flaggedCount: flagged,
      },
    };
  }).sort((a, b) => b.riskScore - a.riskScore);

  return NextResponse.json({ accounts: enriched, total: ACCOUNTS.length });
}
