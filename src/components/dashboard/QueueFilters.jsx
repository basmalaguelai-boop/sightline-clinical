const PILLS = [
  { key: "all", label: "All encounters", fill: "#1d3f39", ink: "#f4fffb" },
  { key: "awaiting", label: "Awaiting note", fill: "#b4600b", ink: "#fff8ee" },
  { key: "flagged", label: "Flagged results", fill: "#a8231b", ink: "#fff6f5" },
  { key: "ready", label: "Ready to sign", fill: "#0e6e5c", ink: "#f2fffb" },
];

export default function QueueFilters({ value, counts, onChange }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {PILLS.map((pill) => (
        <button
          key={pill.key}
          type="button"
          className="qpill"
          data-on={value === pill.key ? "1" : "0"}
          aria-pressed={value === pill.key}
          onClick={() => onChange(pill.key)}
          style={{ "--qfill": pill.fill, "--qink": pill.ink }}
        >
          <span className="truncate text-[12.5px] font-medium">{pill.label}</span>
          <span className="qcount num ml-auto rounded-full px-1.5 py-0.5 text-[10.5px] font-semibold">
            {counts[pill.key] ?? 0}
          </span>
        </button>
      ))}
    </div>
  );
}