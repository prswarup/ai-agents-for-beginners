'use client';

import { useEffect, useState } from 'react';
import type { Transaction, Account } from '@/lib/types';
import TransactionTable from '@/components/TransactionTable';
import { Activity, AlertTriangle, DollarSign, TrendingUp } from 'lucide-react';

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/transactions')
      .then(r => r.json())
      .then(data => {
        setTransactions(data.transactions ?? []);
        setAccounts(data.accounts ?? []);
      })
      .finally(() => setLoading(false));
  }, []);

  const suspicious = transactions.filter(t => t.suspiciousFlags.length > 0);
  const totalVol = transactions.reduce((s, t) => s + t.amount, 0);
  const flaggedVol = suspicious.reduce((s, t) => s + t.amount, 0);

  return (
    <div className="p-6 max-w-[1400px] mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Transaction Ledger</h1>
        <p className="text-sm text-slate-500 mt-0.5">All money transfer transactions — Jan to May 2025</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total', val: transactions.length, icon: <Activity className="w-4 h-4" />, color: 'blue' },
          { label: 'Suspicious', val: suspicious.length, icon: <AlertTriangle className="w-4 h-4" />, color: 'red' },
          { label: 'Total Volume', val: `$${(totalVol / 1000).toFixed(0)}K`, icon: <DollarSign className="w-4 h-4" />, color: 'emerald' },
          { label: 'Flagged Volume', val: `$${(flaggedVol / 1000).toFixed(0)}K`, icon: <TrendingUp className="w-4 h-4" />, color: 'amber' },
        ].map(({ label, val, icon, color }) => (
          <div key={label} className={`bg-[#0d1526] border border-[#1e2d47] rounded-xl p-4 flex items-center gap-3`}>
            <div className={`text-${color}-400`}>{icon}</div>
            <div>
              <p className="text-xs text-slate-500">{label}</p>
              <p className="text-xl font-bold text-white tabular-nums">{val}</p>
            </div>
          </div>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-slate-500">
          <Activity className="w-5 h-5 animate-spin mr-2" /> Loading transactions…
        </div>
      ) : (
        <TransactionTable transactions={transactions} accounts={accounts} />
      )}
    </div>
  );
}
