const FIELDS = [
  { key: "temp", label: "Temp", unit: "°C" },
  { key: "hr", label: "HR", unit: "bpm" },
  { key: "bp", label: "BP", unit: "mmHg" },
  { key: "spo2", label: "SpO₂", unit: "%" },
  { key: "rr", label: "RR", unit: "/min" },
];

export default function VitalsRow({ vitals = {}, onChange }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(84px,1fr))] gap-1.5">
      {FIELDS.map((field) => (
        <label
          key={field.key}
          className="min-w-0 rounded-xl border border-[var(--line)] bg-[var(--paper)] px-2.5 py-1.5 transition-colors focus-within:border-[var(--green)] focus-within:bg-white"
        >
          <span className="flex items-baseline justify-between gap-1 text-[9px] font-medium uppercase tracking-[0.12em] text-[#8b8477]">
            <span className="truncate">{field.label}</span>
            <span className="shrink-0 text-[8.5px] tracking-normal text-[#b7b1a3]">{field.unit}</span>
          </span>
          <input
            value={vitals[field.key] || ""}
            onChange={(e) => onChange(field.key, e.target.value)}
            placeholder="—"
            className="num mt-0.5 w-full min-w-0 bg-transparent text-[15px] font-medium text-[var(--ink)] outline-none placeholder:text-[#c9c2b2]"
          />
        </label>
      ))}
    </div>
  );
}