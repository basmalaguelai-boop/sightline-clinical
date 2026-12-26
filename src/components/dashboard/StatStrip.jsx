const CARDS = [
  { key: "total", label: "On the ward", sub: "active encounters", bg: "#0e6e5c" },
  { key: "awaiting", label: "Awaiting note", sub: "dictation not started", bg: "#b4600b" },
  { key: "flagged", label: "Flagged results", sub: "outside reference range", bg: "#a8231b" },
  { key: "labs", label: "Strip readings", sub: "measured on this device", bg: "#1f5fa8" },
];

export default function StatStrip({ stats }) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {CARDS.map((card, i) => (
        <div
          key={card.key}
          className="rise rounded-2xl p-4 text-[#fcfaf8] shadow-[0_10px_26px_-22px_rgba(20,24,27,0.7)] sm:p-5"
          style={{ backgroundColor: card.bg, animationDelay: `${i * 45}ms` }}
        >
          <div className="label-micro text-white/65">{card.label}</div>
          <div className="mt-2 flex items-end gap-2">
            <span className="serif text-[34px] leading-none">{stats[card.key] ?? 0}</span>
            {card.key === "flagged" && stats.flagged > 0 && (
              <span className="mb-1.5 h-1.5 w-1.5 rounded-full bg-[#ffd9d5]" />
            )}
          </div>
          <div className="mt-1.5 text-[11px] text-white/65">{card.sub}</div>
        </div>
      ))}
    </div>
  );
}