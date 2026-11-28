import React from 'react';

interface KpiCardProps {
  label: string;
  value: string;
  sublabel: string;
  deltaText?: string;
  tone?: 'neutral' | 'positive' | 'warning' | 'negative' | 'simulated';
  icon?: React.ReactNode;
}

const TONE_BADGE: Record<NonNullable<KpiCardProps['tone']>, string> = {
  neutral: 'bg-slate-100 text-slate-700',
  positive: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/15',
  warning: 'bg-amber-50 text-amber-700 ring-1 ring-amber-600/15',
  negative: 'bg-rose-50 text-rose-700 ring-1 ring-rose-600/15',
  simulated: 'bg-violet-50 text-violet-700 ring-1 ring-violet-600/20',
};

export function KpiCard({
  label,
  value,
  sublabel,
  deltaText,
  tone = 'neutral',
  icon,
}: KpiCardProps) {
  return (
    <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-xs transition-shadow hover:shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-medium tracking-wide text-slate-500 uppercase">{label}</span>
        {icon && (
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-slate-500">
            {icon}
          </span>
        )}
      </div>

      <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
        <span className="text-xl font-bold tracking-tight text-slate-900 tabular-nums whitespace-nowrap xl:text-[22px]">
          {value}
        </span>
        {deltaText && (
          <span
            className={`inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-xs font-semibold tabular-nums whitespace-nowrap ${TONE_BADGE[tone]}`}
          >
            {deltaText}
          </span>
        )}
      </div>

      <p className="mt-1.5 text-xs text-slate-500 tabular-nums">{sublabel}</p>
    </div>
  );
}
