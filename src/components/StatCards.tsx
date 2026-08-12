type Stat = {
  label: string;
  value: string | number;
  hint?: string;
};

export function StatCards({ stats }: { stats: Stat[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => (
        <div key={stat.label} className="hwm-card p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            {stat.label}
          </p>
          <p className="mt-2 font-display text-3xl text-navy">{stat.value}</p>
          {stat.hint ? (
            <p className="mt-1 text-xs text-slate-500">{stat.hint}</p>
          ) : null}
        </div>
      ))}
    </div>
  );
}
