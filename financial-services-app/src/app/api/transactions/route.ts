import { NextResponse } from 'next/server';
import { TRANSACTIONS, ACCOUNTS, getAccountById } from '@/lib/data';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const suspicious = url.searchParams.get('suspicious') === 'true';
  const accountId = url.searchParams.get('accountId');
  const flagType = url.searchParams.get('flag');
  const status = url.searchParams.get('status');
  const limit = parseInt(url.searchParams.get('limit') ?? '9999');

  let rows = TRANSACTIONS;

  if (suspicious) rows = rows.filter(t => t.suspiciousFlags.length > 0);
  if (accountId) rows = rows.filter(t => t.fromAccountId === accountId || t.toAccountId === accountId);
  if (flagType) rows = rows.filter(t => t.suspiciousFlags.includes(flagType as never));
  if (status) rows = rows.filter(t => t.status === status);

  rows = rows
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
    .slice(0, limit);

  // Enrich with account names
  const enriched = rows.map(t => ({
    ...t,
    fromAccountName: getAccountById(t.fromAccountId)?.name ?? t.fromAccountId,
    toAccountName: getAccountById(t.toAccountId)?.name ?? t.toAccountId,
  }));

  return NextResponse.json({ transactions: enriched, total: enriched.length, accounts: ACCOUNTS });
}
