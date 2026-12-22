const MAP = {
  awaiting: { label: "Awaiting note", cls: "bg-[var(--amber-soft)] text-[var(--amber)] border-[#f0dcc0]" },
  drafting: { label: "In progress", cls: "bg-[var(--blue-soft)] text-[var(--blue)] border-[#cfdcee]" },
  ready: { label: "Ready to sign", cls: "bg-[var(--green-soft)] text-[var(--green)] border-[#c8e4dc]" },
  signed: { label: "Signed", cls: "bg-[var(--paper-2)] text-[#6b6559] border-[var(--line)]" },
};

export default function StatusPill({ status, dot = true }) {
  const item = MAP[status] || MAP.awaiting;
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium ${item.cls}`}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {item.label}
    </span>
  );
}