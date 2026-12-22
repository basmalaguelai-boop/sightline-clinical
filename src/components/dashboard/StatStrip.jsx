const CARDS = [
  { key: "total", label: "On the ward", sub: "active encounters" },
  { key: "awaiting", label: "Awaiting note", sub: "dictation not started" },
  { key: "flagged", label: "Flagged results", sub: "outside reference range" },
  { key: "labs", label: "Strip readings", sub: "measured on this device" },
];

export default function StatStrip({ stats }) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {CARDS.map((card, i) => (
        <div
          key={card.key}
          className="rise rounded-2xl border border-[var(--line)] bg-white p-4 sm:p-5"
          style={{ animationDelay: `${i * 45}ms` }}
        >
          <div className="label-micro text-muted-foreground">{card.label}</div>
          <div className="mt-2 flex items-end gap-2">
            <span className="serif text-[32px] leading-none text-[var(--ink)]">{stats[card.key] ?? 0}</span>
            {card.key === "flagged" && stats.flagged > 0 && (
              <span className="mb-1 h-1.5 w-1.5 rounded-full bg-[var(--red)]" />
            )}
          </div>
          <div className="mt-1.5 text-[11px] text-muted-foreground">{card.sub}</div>
        </div>
      ))}
    </div>
  );
}