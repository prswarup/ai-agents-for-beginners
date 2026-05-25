'use client';

import { useEffect, useState } from 'react';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, Legend,
} from 'recharts';
import StatCard from '@/components/StatCard';
import { RiskBadge, FlagBadge, StatusBadge } from '@/components/RiskBadge';
import type { DashboardStats, Transaction, Account } from '@/lib/types';
import {
  AlertTriangle, TrendingUp, DollarSign, Users, ShieldAlert, ArrowRight, Activity,
} from 'lucide-react';
import Link from 'next/link';

const PIE_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444'];

function fmt(n: number) {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(0)}K`;
  return `$${n}`;
}
function shortDate(ts: string) {
  return new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
function accountName(id: string, accounts: Account[]) {
  return accounts.find(a => a.id === id)?.name ?? id;
}

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{name: string; value: number; color: string}>; label?: string }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#0d1526] border border-[#1e2d47] rounded-lg px-3 py-2 text-xs shadow-xl">
      <p className="text-slate-400 mb-1">{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ color: p.color }}>{p.name}: {fmt(p.value)}</p>
      ))}
    </div>
  );
};

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentSuspicious, setRecentSuspicious] = useState<(Transaction & { fromAccountName?: string; toAccountName?: string })[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/graph?type=stats').then(r => r.json()),
      fetch('/api/transactions?suspicious=true&limit=6').then(r => r.json()),
    ]).then(([statsData, txnData]) => {
      setStats(statsData);
      setRecentSuspicious(txnData.transactions ?? []);
      setAccounts(txnData.accounts ?? []);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full text-slate-500">
        <Activity className="w-5 h-5 animate-spin mr-2" /> Loading dashboard…
      </div>
    );
  }

  const flagRate = stats ? Math.round((stats.flaggedTransactions / stats.totalTransactions) * 100) : 0;

  return (
    <div className="p-6 max-w-[1400px] mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Financial Intelligence Dashboard</h1>
        <p className="text-sm text-slate-500 mt-0.5">AML & transaction monitoring · Jan – May 2025 · Synthetic dataset</p>
      </div>

      {/* Alert banner */}
      <div className="flex items-center gap-3 bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3">
        <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
        <p className="text-sm text-red-300">
          <span className="font-semibold">{stats?.flaggedTransactions} suspicious transactions</span> detected — including structuring, layering chain, and round-trip patterns. Review the AI Agent for a full analysis.
        </p>
        <Link href="/chat" className="ml-auto text-xs text-red-400 hover:text-red-300 flex items-center gap-1 shrink-0">
          Investigate <ArrowRight className="w-3 h-3" />
        </Link>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Transactions"
          value={stats?.totalTransactions ?? 0}
          subtitle={`Jan – May 2025`}
          icon={<Activity className="w-4 h-4" />}
          accent="blue"
        />
        <StatCard
          title="Flagged Transactions"
          value={stats?.flaggedTransactions ?? 0}
          subtitle={`${flagRate}% of all transactions`}
          trend={`${flagRate}% flag rate — HIGH`}
          trendUp
          icon={<AlertTriangle className="w-4 h-4" />}
          accent="red"
        />
        <StatCard
          title="Total Volume"
          value={fmt(stats?.totalVolume ?? 0)}
          subtitle="All currencies (USD equivalent)"
          icon={<DollarSign className="w-4 h-4" />}
          accent="emerald"
        />
        <StatCard
          title="High-Risk Accounts"
          value={stats?.highRiskAccounts ?? 0}
          subtitle={`of ${stats?.uniqueAccounts} total accounts`}
          trend="Requires enhanced due diligence"
          trendUp
          icon={<ShieldAlert className="w-4 h-4" />}
          accent="amber"
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Monthly volume chart */}
        <div className="lg:col-span-2 bg-[#0d1526] border border-[#1e2d47] rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-white">Transaction Volume by Month</h2>
            <div className="flex items-center gap-4 text-xs text-slate-500">
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-blue-500" />Normal</span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-red-500" />Flagged</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={stats?.monthlyVolume ?? []} margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e2d47" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis tickFormatter={v => `$${(v / 1000).toFixed(0)}K`} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="volume" name="Total Volume" stroke="#3b82f6" strokeWidth={2} dot={{ fill: '#3b82f6', r: 3 }} />
              <Line type="monotone" dataKey="flagged" name="Flagged Volume" stroke="#ef4444" strokeWidth={2} dot={{ fill: '#ef4444', r: 3 }} strokeDasharray="5 3" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Transaction type pie */}
        <div className="bg-[#0d1526] border border-[#1e2d47] rounded-xl p-5">
          <h2 className="text-sm font-semibold text-white mb-4">By Transaction Type</h2>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie
                data={stats?.byType ?? []}
                dataKey="count"
                nameKey="type"
                cx="50%"
                cy="50%"
                innerRadius={40}
                outerRadius={70}
                paddingAngle={3}
              >
                {(stats?.byType ?? []).map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(v: number) => [v, 'Count']} contentStyle={{ background: '#0d1526', border: '1px solid #1e2d47', borderRadius: '8px', fontSize: '11px' }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-1 mt-2">
            {(stats?.byType ?? []).map((b, i) => (
              <div key={b.type} className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                {b.type} ({b.count})
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top accounts bar chart */}
      <div className="bg-[#0d1526] border border-[#1e2d47] rounded-xl p-5">
        <h2 className="text-sm font-semibold text-white mb-4">Top Accounts by Transaction Volume</h2>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart
            data={(stats?.topAccounts ?? []).slice(0, 8).map(a => ({ ...a, name: a.name.length > 20 ? a.name.slice(0, 18) + '…' : a.name }))}
            margin={{ top: 4, right: 16, left: 0, bottom: 40 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#1e2d47" vertical={false} />
            <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} angle={-30} textAnchor="end" />
            <YAxis tickFormatter={v => `$${(v / 1000).toFixed(0)}K`} tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
            <Tooltip
              formatter={(v: number) => [fmt(v), 'Volume']}
              contentStyle={{ background: '#0d1526', border: '1px solid #1e2d47', borderRadius: '8px', fontSize: '11px' }}
            />
            <Bar dataKey="volume" radius={[4, 4, 0, 0]}>
              {(stats?.topAccounts ?? []).slice(0, 8).map((a, i) => (
                <Cell
                  key={i}
                  fill={
                    a.riskLevel === 'critical' ? '#ef4444' :
                    a.riskLevel === 'high' ? '#f97316' :
                    a.riskLevel === 'medium' ? '#f59e0b' :
                    '#3b82f6'
                  }
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Recent suspicious transactions */}
      <div className="bg-[#0d1526] border border-[#1e2d47] rounded-xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#1e2d47]">
          <h2 className="text-sm font-semibold text-white flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-400" />
            Recent Suspicious Activity
          </h2>
          <Link href="/transactions?filter=suspicious" className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1">
            View all <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#1e2d47]/50">
                {['From', 'To', 'Amount', 'Type', 'Status', 'Flags', 'Date'].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recentSuspicious.map(t => (
                <tr key={t.id} className="border-b border-[#1e2d47]/30 hover:bg-red-500/5 transition-colors">
                  <td className="px-5 py-3 text-slate-300 max-w-[140px] truncate">{t.fromAccountName ?? accountName(t.fromAccountId, accounts)}</td>
                  <td className="px-5 py-3 text-slate-300 max-w-[140px] truncate">{t.toAccountName ?? accountName(t.toAccountId, accounts)}</td>
                  <td className="px-5 py-3 font-semibold text-white tabular-nums">
                    {new Intl.NumberFormat('en-US', { style: 'currency', currency: t.currency, maximumFractionDigits: 0 }).format(t.amount)}
                  </td>
                  <td className="px-5 py-3 text-slate-400 text-xs">{t.type}</td>
                  <td className="px-5 py-3"><StatusBadge status={t.status} /></td>
                  <td className="px-5 py-3">
                    <div className="flex flex-wrap gap-1">
                      {t.suspiciousFlags.slice(0, 2).map(f => <FlagBadge key={f} flag={f} />)}
                      {t.suspiciousFlags.length > 2 && <span className="text-[10px] text-slate-600">+{t.suspiciousFlags.length - 2}</span>}
                    </div>
                  </td>
                  <td className="px-5 py-3 text-slate-500 text-xs">{shortDate(t.timestamp)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { href: '/transactions', label: 'All Transactions', desc: 'Filter & search', icon: <TrendingUp className="w-5 h-5" />, color: 'blue' },
          { href: '/accounts', label: 'Account Profiles', desc: 'Risk assessment', icon: <Users className="w-5 h-5" />, color: 'purple' },
          { href: '/graph', label: 'Network Graph', desc: 'Relationship map', icon: <Activity className="w-5 h-5" />, color: 'emerald' },
          { href: '/chat', label: 'AI Agent', desc: 'FinanceGuard AI', icon: <ShieldAlert className="w-5 h-5" />, color: 'amber' },
        ].map(({ href, label, desc, icon, color }) => (
          <Link
            key={href}
            href={href}
            className={`flex items-center gap-3 p-4 rounded-xl border border-[#1e2d47] bg-[#0d1526] hover:bg-[#111d33] hover:border-${color}-500/30 transition-all group`}
          >
            <div className={`text-${color}-400 group-hover:scale-110 transition-transform`}>{icon}</div>
            <div>
              <p className="text-sm font-medium text-white">{label}</p>
              <p className="text-xs text-slate-500">{desc}</p>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-slate-400 ml-auto" />
          </Link>
        ))}
      </div>
    </div>
  );
}
