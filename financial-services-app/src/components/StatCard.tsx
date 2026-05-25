import clsx from 'clsx';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: string;
  trendUp?: boolean;
  accent?: 'blue' | 'red' | 'amber' | 'emerald' | 'purple';
  icon?: React.ReactNode;
}

const ACCENTS = {
  blue: 'border-blue-500/30 bg-blue-500/5',
  red: 'border-red-500/30 bg-red-500/5',
  amber: 'border-amber-500/30 bg-amber-500/5',
  emerald: 'border-emerald-500/30 bg-emerald-500/5',
  purple: 'border-purple-500/30 bg-purple-500/5',
};

const ICON_COLORS = {
  blue: 'text-blue-400',
  red: 'text-red-400',
  amber: 'text-amber-400',
  emerald: 'text-emerald-400',
  purple: 'text-purple-400',
};

export default function StatCard({
  title,
  value,
  subtitle,
  trend,
  trendUp,
  accent = 'blue',
  icon,
}: StatCardProps) {
  return (
    <div
      className={clsx(
        'rounded-xl border p-5 flex flex-col gap-3 bg-[#0d1526]',
        ACCENTS[accent]
      )}
    >
      <div className="flex items-start justify-between">
        <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">{title}</p>
        {icon && (
          <div className={clsx('w-8 h-8 rounded-lg flex items-center justify-center bg-white/5', ICON_COLORS[accent])}>
            {icon}
          </div>
        )}
      </div>
      <div>
        <p className="text-2xl font-bold text-white tabular-nums">{value}</p>
        {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
      </div>
      {trend && (
        <p className={clsx('text-xs font-medium', trendUp ? 'text-red-400' : 'text-emerald-400')}>
          {trend}
        </p>
      )}
    </div>
  );
}
