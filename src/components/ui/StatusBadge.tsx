interface StatusBadgeProps {
  status: 'ok' | 'warning' | 'critical';
  label?: string;
}

const CONFIG = {
  ok: {
    text: 'Na meta',
    className: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    dot: 'bg-emerald-500',
  },
  warning: {
    text: 'Atenção',
    className: 'bg-amber-50 text-amber-700 ring-amber-600/20',
    dot: 'bg-amber-500',
  },
  critical: {
    text: 'Crítico',
    className: 'bg-rose-50 text-rose-700 ring-rose-600/20',
    dot: 'bg-rose-500',
  },
};

export function StatusBadge({ status, label }: StatusBadgeProps) {
  const cfg = CONFIG[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${cfg.className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
      {label ?? cfg.text}
    </span>
  );
}
