'use client';

import { useEffect, useState } from 'react';
import type { Account } from '@/lib/types';
import { RiskBadge } from '@/components/RiskBadge';
import { Activity, ChevronDown, ChevronUp, Search } from 'lucide-react';
import clsx from 'clsx';

interface EnrichedAccount extends Account {
  stats: {
    txnCount: number;
    totalInflow: number;
    totalOutflow: number;
    flaggedCount: number;
  };
}

function fmt(n: number) {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(0)}K`;
  return `$${n}`;
}

const RISK_BG: Record<string, string> = {
  low: 'bg-emerald-500',
  medium: 'bg-amber-500',
  high: 'bg-orange-500',
  critical: 'bg-red-500',
};

export default function AccountsPage() {
  const [accounts, setAccounts] = useState<EnrichedAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState<'riskScore' | 'txnCount' | 'totalInflow'>('riskScore');
  const [sortDir, setSortDir] = useState<'desc' | 'asc'>('desc');
  const [selected, setSelected] = useState<EnrichedAccount | null>(null);

  useEffect(() => {
    fetch('/api/accounts')
      .then(r => r.json())
      .then(data => setAccounts(data.accounts ?? []))
      .finally(() => setLoading(false));
  }, []);

  const filtered = accounts
    .filter(a => {
      if (filter !== 'all' && a.riskLevel !== filter) return false;
      if (search && !a.name.toLowerCase().includes(search.toLowerCase()) && !a.country.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    })
    .sort((a, b) => {
      let diff = 0;
      if (sort === 'riskScore') diff = a.riskScore - b.riskScore;
      else if (sort === 'txnCount') diff = a.stats.txnCount - b.stats.txnCount;
      else diff = a.stats.totalInflow - b.stats.totalInflow;
      return sortDir === 'desc' ? -diff : diff;
    });

  function toggleSort(key: typeof sort) {
    if (sort === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSort(key); setSortDir('desc'); }
  }

  function SortBtn({ k, label }: { k: typeof sort; label: string }) {
    return (
      <button onClick={() => toggleSort(k)} className="flex items-center gap-1 text-slate-500 hover:text-white text-xs font-semibold uppercase tracking-wider">
        {label}
        {sort === k ? (sortDir === 'desc' ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />) : null}
      </button>
    );
  }

  return (
    <div className="p-6 max-w-[1400px] mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Account Profiles</h1>
        <p className="text-sm text-slate-500 mt-0.5">POLE+O entity registry — {accounts.length} accounts across 12 countries</p>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search name or country..."
            className="w-full pl-8 pr-3 py-2 text-sm bg-[#0d1526] border border-[#1e2d47] rounded-lg text-slate-300 placeholder:text-slate-600 focus:outline-none focus:border-blue-500/50"
          />
        </div>
        <select
          value={filter}
          onChange={e => setFilter(e.target.value)}
          className="text-sm bg-[#0d1526] border border-[#1e2d47] rounded-lg px-3 py-2 text-slate-300 focus:outline-none"
        >
          <option value="all">All Risk Levels</option>
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <span className="text-xs text-slate-500">{filtered.length} accounts</span>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-slate-500">
          <Activity className="w-5 h-5 animate-spin mr-2" /> Loading accounts…
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Table */}
          <div className="lg:col-span-2 bg-[#0d1526] border border-[#1e2d47] rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#1e2d47] bg-[#0a1020]">
                  <th className="text-left px-4 py-3"><span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Account</span></th>
                  <th className="text-left px-4 py-3"><SortBtn k="riskScore" label="Risk" /></th>
                  <th className="text-left px-4 py-3"><SortBtn k="txnCount" label="Txns" /></th>
                  <th className="text-left px-4 py-3"><SortBtn k="totalInflow" label="Inflow" /></th>
                  <th className="text-left px-4 py-3"><span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Flags</span></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(a => (
                  <tr
                    key={a.id}
                    onClick={() => setSelected(selected?.id === a.id ? null : a)}
                    className={clsx(
                      'border-b border-[#1e2d47]/50 cursor-pointer transition-colors',
                      selected?.id === a.id ? 'bg-blue-500/10' : 'hover:bg-white/3'
                    )}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className={clsx('w-1.5 h-8 rounded-full shrink-0', RISK_BG[a.riskLevel])} />
                        <div>
                          <p className="text-slate-200 font-medium text-sm leading-tight">{a.name}</p>
                          <p className="text-xs text-slate-500 leading-tight">{a.city}, {a.country}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-sm tabular-nums" style={{ color: ['low'].includes(a.riskLevel) ? '#10b981' : a.riskLevel === 'medium' ? '#f59e0b' : a.riskLevel === 'high' ? '#f97316' : '#ef4444' }}>
                          {a.riskScore}
                        </span>
                        <RiskBadge level={a.riskLevel} />
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-300 tabular-nums">{a.stats.txnCount}</td>
                    <td className="px-4 py-3 text-slate-300 tabular-nums">{fmt(a.stats.totalInflow)}</td>
                    <td className="px-4 py-3">
                      {a.stats.flaggedCount > 0 ? (
                        <span className="text-xs font-bold text-red-400">{a.stats.flaggedCount} ⚠</span>
                      ) : (
                        <span className="text-xs text-slate-600">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Detail panel */}
          <div className="bg-[#0d1526] border border-[#1e2d47] rounded-xl p-5 h-fit">
            {selected ? (
              <div className="space-y-4 animate-fade-in">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-slate-500 mb-1">{selected.type === 'individual' ? 'Person' : 'Organization'} · {selected.countryCode}</p>
                    <h3 className="text-base font-bold text-white">{selected.name}</h3>
                    <p className="text-xs text-slate-400">{selected.city}, {selected.country}</p>
                  </div>
                  <RiskBadge level={selected.riskLevel} />
                </div>

                {/* Risk score bar */}
                <div>
                  <div className="flex justify-between text-xs text-slate-500 mb-1">
                    <span>Risk Score</span>
                    <span className="font-bold" style={{ color: selected.riskLevel === 'critical' ? '#ef4444' : selected.riskLevel === 'high' ? '#f97316' : selected.riskLevel === 'medium' ? '#f59e0b' : '#10b981' }}>
                      {selected.riskScore} / 100
                    </span>
                  </div>
                  <div className="w-full bg-[#1e2d47] rounded-full h-1.5">
                    <div
                      className="h-1.5 rounded-full"
                      style={{
                        width: `${selected.riskScore}%`,
                        backgroundColor: selected.riskLevel === 'critical' ? '#ef4444' : selected.riskLevel === 'high' ? '#f97316' : selected.riskLevel === 'medium' ? '#f59e0b' : '#10b981',
                      }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: 'Transactions', val: selected.stats.txnCount },
                    { label: 'Flagged', val: selected.stats.flaggedCount },
                    { label: 'Total Inflow', val: fmt(selected.stats.totalInflow) },
                    { label: 'Total Outflow', val: fmt(selected.stats.totalOutflow) },
                  ].map(({ label, val }) => (
                    <div key={label} className="bg-[#0a1020] rounded-lg p-3">
                      <p className="text-[10px] text-slate-500 mb-0.5">{label}</p>
                      <p className="text-sm font-bold text-white">{val}</p>
                    </div>
                  ))}
                </div>

                <div>
                  <p className="text-xs text-slate-500 mb-2">Bank</p>
                  <p className="text-sm text-slate-300">{selected.bankName}</p>
                  <p className="text-xs text-slate-600 font-mono mt-0.5">{selected.accountNumber}</p>
                </div>

                <div>
                  <p className="text-xs text-slate-500 mb-2">Tags</p>
                  <div className="flex flex-wrap gap-1">
                    {selected.tags.map(tag => (
                      <span key={tag} className="text-[10px] bg-[#1e2d47] text-slate-400 px-2 py-0.5 rounded-full">{tag}</span>
                    ))}
                  </div>
                </div>

                <div className="text-[10px] text-slate-600">Member since {new Date(selected.createdAt).getFullYear()}</div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-slate-600 text-sm">
                <div className="w-10 h-10 rounded-full bg-[#1e2d47] flex items-center justify-center mb-3">
                  <Activity className="w-5 h-5" />
                </div>
                <p>Select an account to view details</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
