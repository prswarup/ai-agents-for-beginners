'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  ArrowLeftRight,
  Users,
  Network,
  MessageSquare,
  Shield,
  Activity,
} from 'lucide-react';
import clsx from 'clsx';

const NAV = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
  { href: '/accounts', label: 'Accounts', icon: Users },
  { href: '/graph', label: 'Network Graph', icon: Network },
  { href: '/chat', label: 'AI Agent', icon: MessageSquare },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col w-60 min-w-[15rem] h-full bg-[#0d1526] border-r border-[#1e2d47] py-4 px-3 gap-1 shrink-0">
      {/* Logo */}
      <div className="flex items-center gap-2 px-3 py-3 mb-4">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-600">
          <Shield className="w-4 h-4 text-white" />
        </div>
        <div>
          <div className="text-sm font-bold text-white leading-tight">FinanceGuard</div>
          <div className="text-[10px] text-slate-500 leading-tight">AML Monitor</div>
        </div>
      </div>

      {/* Nav links */}
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            className={clsx(
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150',
              active
                ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            )}
          >
            <Icon className="w-4 h-4 shrink-0" />
            {label}
          </Link>
        );
      })}

      {/* Status indicator */}
      <div className="mt-auto px-3 py-3">
        <div className="flex items-center gap-2 text-[11px] text-slate-500">
          <Activity className="w-3 h-3 text-emerald-500" />
          <span>155 transactions loaded</span>
        </div>
        <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-500">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Jan–May 2025 data</span>
        </div>
      </div>
    </nav>
  );
}
