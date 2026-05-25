import clsx from 'clsx';
import type { RiskLevel, SuspiciousFlag, TransactionStatus } from '@/lib/types';

const RISK_STYLES: Record<RiskLevel, string> = {
  low: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
  medium: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
  high: 'bg-orange-500/10 text-orange-400 border-orange-500/30',
  critical: 'bg-red-500/10 text-red-400 border-red-500/30',
};

const FLAG_STYLES: Record<SuspiciousFlag, string> = {
  STRUCTURING: 'bg-red-500/10 text-red-400 border-red-500/30',
  SMURFING: 'bg-red-500/10 text-red-300 border-red-500/30',
  LAYERING: 'bg-purple-500/10 text-purple-400 border-purple-500/30',
  ROUND_TRIP: 'bg-pink-500/10 text-pink-400 border-pink-500/30',
  UNUSUAL_VELOCITY: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
  HIGH_RISK_JURISDICTION: 'bg-orange-500/10 text-orange-400 border-orange-500/30',
};

const STATUS_STYLES: Record<TransactionStatus, string> = {
  completed: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
  pending: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
  flagged: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
  blocked: 'bg-red-500/10 text-red-400 border-red-500/30',
};

function Badge({ className, children }: { className: string; children: React.ReactNode }) {
  return (
    <span className={clsx('inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold border', className)}>
      {children}
    </span>
  );
}

export function RiskBadge({ level }: { level: RiskLevel }) {
  return <Badge className={RISK_STYLES[level]}>{level.toUpperCase()}</Badge>;
}

export function FlagBadge({ flag }: { flag: SuspiciousFlag }) {
  return <Badge className={FLAG_STYLES[flag]}>{flag.replace(/_/g, ' ')}</Badge>;
}

export function StatusBadge({ status }: { status: TransactionStatus }) {
  return <Badge className={STATUS_STYLES[status]}>{status.toUpperCase()}</Badge>;
}

export function TypeBadge({ type }: { type: string }) {
  return (
    <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/30">{type}</Badge>
  );
}
