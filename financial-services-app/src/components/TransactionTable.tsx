'use client';

import React, { useState, useMemo } from 'react';
import type { Transaction, Account } from '@/lib/types';
import { FlagBadge, StatusBadge, TypeBadge } from './RiskBadge';
import { ChevronDown, ChevronUp, Search, Filter } from 'lucide-react';
import clsx from 'clsx';

interface Props {
  transactions: Transaction[];
  accounts: Account[];
  pageSize?: number;
}

function fmt(n: number, currency = 'USD') {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 0 }).format(n);
}

function accountName(id: string, accounts: Account[]) {
  return accounts.find(a => a.id === id)?.name ?? id;
}

function shortDate(ts: string) {
  return new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: '2-digit' });
}

export default function TransactionTable({ transactions, accounts, pageSize = 15 }: Props) {
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [filterFlag, setFilterFlag] = useState('all');
  const [sortKey, setSortKey] = useState<'timestamp' | 'amount' | 'riskScore'>('timestamp');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [expanded, setExpanded] = useState<string | null>(null);

  const filtered = useMemo(() => {
    let rows = transactions;
    if (search) {
      const q = search.toLowerCase();
      rows = rows.filter(t => {
        const from = accountName(t.fromAccountId, accounts).toLowerCase();
        const to = accountName(t.toAccountId, accounts).toLowerCase();
        return (
          from.includes(q) ||
          to.includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.id.toLowerCase().includes(q)
        );
      });
    }
    if (filterStatus !== 'all') rows = rows.filter(t => t.status === filterStatus);
    if (filterType !== 'all') rows = rows.filter(t => t.type === filterType);
    if (filterFlag !== 'all') {
      if (filterFlag === 'suspicious') rows = rows.filter(t => t.suspiciousFlags.length > 0);
      else rows = rows.filter(t => t.suspiciousFlags.includes(filterFlag as never));
    }
    rows = [...rows].sort((a, b) => {
      let diff = 0;
      if (sortKey === 'timestamp') diff = a.timestamp.localeCompare(b.timestamp);
      else if (sortKey === 'amount') diff = a.amount - b.amount;
      else diff = a.riskScore - b.riskScore;
      return sortDir === 'desc' ? -diff : diff;
    });
    return rows;
  }, [transactions, accounts, search, filterStatus, filterType, filterFlag, sortKey, sortDir]);

  const pageCount = Math.ceil(filtered.length / pageSize);
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  function toggleSort(key: typeof sortKey) {
    if (sortKey === key) setSortDir(d => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortKey(key); setSortDir('desc'); }
  }

  function SortBtn({ k, label }: { k: typeof sortKey; label: string }) {
    return (
      <button onClick={() => toggleSort(k)} className="flex items-center gap-1 hover:text-white">
        {label}
        {sortKey === k ? (sortDir === 'desc' ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />) : null}
      </button>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
          <input
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search accounts, descriptions..."
            className="w-full pl-8 pr-3 py-2 text-sm bg-[#0d1526] border border-[#1e2d47] rounded-lg text-slate-300 placeholder:text-slate-600 focus:outline-none focus:border-blue-500/50"
          />
        </div>
        <Filter className="w-3.5 h-3.5 text-slate-500 shrink-0" />
        {[
          { label: 'Status', state: filterStatus, set: setFilterStatus, opts: ['all','completed','pending','flagged','blocked'] },
          { label: 'Type', state: filterType, set: setFilterType, opts: ['all','WIRE','ACH','SWIFT','INTERNAL','CRYPTO'] },
          { label: 'Flag', state: filterFlag, set: setFilterFlag, opts: ['all','suspicious','STRUCTURING','LAYERING','ROUND_TRIP','UNUSUAL_VELOCITY','HIGH_RISK_JURISDICTION'] },
        ].map(({ label, state, set, opts }) => (
          <select
            key={label}
            value={state}
            onChange={e => { set(e.target.value); setPage(1); }}
            className="text-sm bg-[#0d1526] border border-[#1e2d47] rounded-lg px-3 py-2 text-slate-300 focus:outline-none focus:border-blue-500/50"
          >
            {opts.map(o => (
              <option key={o} value={o}>{o === 'all' ? `All ${label}s` : o.replace(/_/g, ' ')}</option>
            ))}
          </select>
        ))}
        <span className="text-xs text-slate-500 ml-auto">{filtered.length} results</span>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-[#1e2d47]">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#1e2d47] bg-[#0a1020]">
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">ID</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">From</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">To</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <SortBtn k="amount" label="Amount" />
              </th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Type</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Flags</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <SortBtn k="riskScore" label="Risk" />
              </th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <SortBtn k="timestamp" label="Date" />
              </th>
            </tr>
          </thead>
          <tbody>
            {paged.map(t => {
              const isSuspicious = t.suspiciousFlags.length > 0;
              const isExpanded = expanded === t.id;
              return (
                <React.Fragment key={t.id}>
                  <tr
                    onClick={() => setExpanded(isExpanded ? null : t.id)}
                    className={clsx(
                      'border-b border-[#1e2d47]/50 cursor-pointer transition-colors',
                      isSuspicious
                        ? 'bg-red-500/5 hover:bg-red-500/10'
                        : 'hover:bg-white/3',
                      isExpanded && 'bg-[#111d33]'
                    )}
                  >
                    <td className="px-4 py-3 font-mono text-xs text-slate-500">{t.id}</td>
                    <td className="px-4 py-3 text-slate-300 max-w-[140px] truncate">{accountName(t.fromAccountId, accounts)}</td>
                    <td className="px-4 py-3 text-slate-300 max-w-[140px] truncate">{accountName(t.toAccountId, accounts)}</td>
                    <td className="px-4 py-3 font-semibold text-white tabular-nums">{fmt(t.amount, t.currency)}</td>
                    <td className="px-4 py-3"><TypeBadge type={t.type} /></td>
                    <td className="px-4 py-3"><StatusBadge status={t.status} /></td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {t.suspiciousFlags.slice(0, 2).map(f => <FlagBadge key={f} flag={f} />)}
                        {t.suspiciousFlags.length > 2 && (
                          <span className="text-[10px] text-slate-500">+{t.suspiciousFlags.length - 2}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={clsx('text-xs font-bold', t.riskScore >= 80 ? 'text-red-400' : t.riskScore >= 50 ? 'text-amber-400' : 'text-emerald-400')}>
                        {t.riskScore}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-500 text-xs tabular-nums">{shortDate(t.timestamp)}</td>
                  </tr>
                  {isExpanded && (
                    <tr key={`${t.id}-exp`} className="bg-[#0d1526] border-b border-[#1e2d47]">
                      <td colSpan={9} className="px-6 py-4">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                          <div>
                            <p className="text-slate-500 mb-1">Reference</p>
                            <p className="font-mono text-slate-300">{t.referenceNumber}</p>
                          </div>
                          <div>
                            <p className="text-slate-500 mb-1">Description</p>
                            <p className="text-slate-300">{t.description}</p>
                          </div>
                          <div>
                            <p className="text-slate-500 mb-1">Currency</p>
                            <p className="text-slate-300">{t.currency}</p>
                          </div>
                          {t.memo && (
                            <div>
                              <p className="text-slate-500 mb-1">Memo</p>
                              <p className="text-slate-300 italic">{t.memo}</p>
                            </div>
                          )}
                          {t.suspiciousFlags.length > 0 && (
                            <div className="col-span-2">
                              <p className="text-slate-500 mb-1">All Flags</p>
                              <div className="flex flex-wrap gap-1">
                                {t.suspiciousFlags.map(f => <FlagBadge key={f} flag={f} />)}
                              </div>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
            {paged.length === 0 && (
              <tr>
                <td colSpan={9} className="px-4 py-10 text-center text-slate-600 text-sm">
                  No transactions match the current filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pageCount > 1 && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-500 text-xs">
            Page {page} of {pageCount} · {filtered.length} results
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-3 py-1.5 rounded-lg border border-[#1e2d47] text-slate-400 disabled:opacity-30 hover:bg-white/5 text-xs"
            >
              Prev
            </button>
            {Array.from({ length: Math.min(5, pageCount) }, (_, i) => {
              const p = Math.max(1, Math.min(page - 2, pageCount - 4)) + i;
              return (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={clsx('px-3 py-1.5 rounded-lg text-xs', p === page ? 'bg-blue-600 text-white' : 'border border-[#1e2d47] text-slate-400 hover:bg-white/5')}
                >
                  {p}
                </button>
              );
            })}
            <button
              onClick={() => setPage(p => Math.min(pageCount, p + 1))}
              disabled={page === pageCount}
              className="px-3 py-1.5 rounded-lg border border-[#1e2d47] text-slate-400 disabled:opacity-30 hover:bg-white/5 text-xs"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
