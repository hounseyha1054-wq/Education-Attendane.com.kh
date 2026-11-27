import React from 'react';

const COLOR_STYLES = {
  blue: {
    iconBg: 'bg-blue-50 dark:bg-blue-950/60',
    iconText: 'text-blue-600 dark:text-blue-400',
    ring: 'ring-blue-100 dark:ring-blue-900/40',
  },
  amber: {
    iconBg: 'bg-amber-50 dark:bg-amber-950/60',
    iconText: 'text-amber-600 dark:text-amber-400',
    ring: 'ring-amber-100 dark:ring-amber-900/40',
  },
  sky: {
    iconBg: 'bg-sky-50 dark:bg-sky-950/60',
    iconText: 'text-sky-600 dark:text-sky-400',
    ring: 'ring-sky-100 dark:ring-sky-900/40',
  },
  emerald: {
    iconBg: 'bg-emerald-50 dark:bg-emerald-950/60',
    iconText: 'text-emerald-600 dark:text-emerald-400',
    ring: 'ring-emerald-100 dark:ring-emerald-900/40',
  },
  rose: {
    iconBg: 'bg-rose-50 dark:bg-rose-950/60',
    iconText: 'text-rose-600 dark:text-rose-400',
    ring: 'ring-rose-100 dark:ring-rose-900/40',
  },
  violet: {
    iconBg: 'bg-violet-50 dark:bg-violet-950/60',
    iconText: 'text-violet-600 dark:text-violet-400',
    ring: 'ring-violet-100 dark:ring-violet-900/40',
  },
};

const TREND_STYLES = {
  positive:
    'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60',
  warning:
    'bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/60',
  negative:
    'bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/60',
  neutral:
    'bg-slate-100 text-slate-600 border-slate-200/80 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
};

const StatCard = ({
  title,
  value,
  subtitle,
  badge,
  badgeTone = 'positive',
  icon: Icon,
  color = 'blue',
}) => {
  const palette = COLOR_STYLES[color] || COLOR_STYLES.blue;
  const badgeClass = TREND_STYLES[badgeTone] || TREND_STYLES.neutral;

  return (
    <div className="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs hover:shadow-md hover:border-slate-300/80 dark:hover:border-slate-700 transition-all duration-200">
      <div className="flex items-start justify-between gap-3">
        {Icon && (
          <div
            className={`w-11 h-11 rounded-xl flex items-center justify-center ring-1 ${palette.iconBg} ${palette.ring}`}
          >
            <Icon className={`w-5 h-5 ${palette.iconText}`} />
          </div>
        )}
        {badge && (
          <span
            className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${badgeClass}`}
          >
            {badge}
          </span>
        )}
      </div>

      <div className="mt-5">
        <div className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          {value}
        </div>
        <div className="text-sm font-semibold text-slate-600 dark:text-slate-300 mt-1">
          {title}
        </div>
        {subtitle && (
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
};

export default StatCard;
