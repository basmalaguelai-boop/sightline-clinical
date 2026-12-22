const FIELDS = [
  { key: "temp", label: "Temp", unit: "°C", width: "w-14" },
  { key: "hr", label: "HR", unit: "bpm", width: "w-14" },
  { key: "bp", label: "BP", unit: "mmHg", width: "w-20" },
  { key: "spo2", label: "SpO₂", unit: "%", width: "w-14" },
  { key: "rr", label: "RR", unit: "/min", width: "w-14" },
];

export default function VitalsRow({ vitals = {}, onChange }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
      {FIELDS.map((field) => (
        <label
          key={field.key}
          className="rounded-xl border border-[var(--line)] bg-[var(--paper)] px-3 py-2 transition-colors focus-within:border-[var(--green)]"
        >
          <span className="label-micro flex items-center justify-between text-[#8b8477]">
            {field.label}
            <span className="normal-case tracking-normal text-[9.5px] text-[#b7b1a3]">{field.unit}</span>
          </span>
          <input
            value={vitals[field.key] || ""}
            onChange={(e) => onChange(field.key, e.target.value)}
            placeholder="—"
            className={`num mt-1 bg-transparent text-[15px] font-medium text-[var(--ink)] outline-none ${field.width}`}
          />
        </label>
      ))}
    </div>
  );
}