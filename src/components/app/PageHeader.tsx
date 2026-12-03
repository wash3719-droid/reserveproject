export function PageHeader({ title, description, actions }: { title: string; description?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-[28px] font-medium tracking-[-0.035em] sm:text-[32px]">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-muted">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 gap-2">{actions}</div>}
    </div>
  );
}

export function EmptyState({ icon, title, body, action }: { icon?: React.ReactNode; title: string; body: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[12px] border border-dashed border-line px-6 py-20 text-center">
      {icon && <span className="mb-5 flex h-10 w-10 items-center justify-center rounded-full border border-line text-muted">{icon}</span>}
      <p className="text-[16px] font-medium tracking-[-0.01em]">{title}</p>
      <div className="mt-2 max-w-sm text-[13.5px] leading-relaxed text-muted">{body}</div>
      {action && <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  );
}

export function StatStrip({ items }: { items: { label: string; value: React.ReactNode; hint?: React.ReactNode }[] }) {
  return (
    <dl className="grid grid-cols-2 overflow-hidden rounded-[10px] border border-line lg:grid-cols-4">
      {items.map((it, i) => (
        <div
          key={it.label}
          className={[
            "bg-bg-2/40 px-5 py-5",
            i % 2 === 1 ? "border-l border-line" : "",
            i >= 2 ? "border-t border-line lg:border-t-0" : "",
            i === 2 ? "lg:border-l" : "",
          ].join(" ")}
        >
          <dt className="text-[12.5px] text-muted">{it.label}</dt>
          <dd className="num mt-2 text-[22px] leading-none tracking-[-0.02em]">{it.value}</dd>
          {it.hint && <p className="mt-2 text-[11.5px] text-faint">{it.hint}</p>}
        </div>
      ))}
    </dl>
  );
}
