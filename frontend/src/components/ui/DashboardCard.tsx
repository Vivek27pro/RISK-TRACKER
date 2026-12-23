import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus, LucideIcon } from 'lucide-react';

interface DashboardCardProps {
  title: string;
  value: string | number;
  subtext?: string;
  icon: LucideIcon;
  /** gradient classes for icon bg, e.g. 'from-indigo-500 to-blue-600' */
  iconGradient?: string;
  /** 'up' | 'down' | 'neutral' */
  trend?: 'up' | 'down' | 'neutral';
  trendLabel?: string;
  onClick?: () => void;
  active?: boolean;
  /** additional wrapper classes */
  className?: string;
}

export function DashboardCard({
  title,
  value,
  subtext,
  icon: Icon,
  iconGradient = 'from-indigo-500 to-blue-600',
  trend,
  trendLabel,
  onClick,
  active = false,
  className = '',
}: DashboardCardProps) {
  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus;
  const trendColor =
    trend === 'up' ? 'text-emerald-600' :
    trend === 'down' ? 'text-red-500' :
    'text-slate-400';

  return (
    <motion.div
      whileHover={{ y: -3, scale: 1.01 }}
      whileTap={onClick ? { scale: 0.99 } : {}}
      transition={{ duration: 0.18, ease: 'easeOut' }}
      onClick={onClick}
      className={`
        card-premium p-5 flex flex-col gap-3
        ${onClick ? 'cursor-pointer' : ''}
        ${active ? 'ring-2 ring-indigo-500/30 border-indigo-200/80' : ''}
        ${className}
      `}
    >
      <div className="flex items-start justify-between">
        {/* Icon badge */}
        <div className={`p-2.5 rounded-xl bg-gradient-to-br ${iconGradient} shadow-md shadow-slate-200/60`}>
          <Icon className="size-5 text-white" />
        </div>

        {/* Trend indicator */}
        {trend && (
          <div className={`flex items-center gap-1 text-xs font-semibold ${trendColor}`}>
            <TrendIcon className="size-3.5" />
            {trendLabel && <span>{trendLabel}</span>}
          </div>
        )}
      </div>

      <div>
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">{title}</p>
        <p className="text-2xl font-extrabold text-slate-900 leading-none">{value}</p>
        {subtext && <p className="text-xs text-slate-500 mt-1">{subtext}</p>}
      </div>
    </motion.div>
  );
}
