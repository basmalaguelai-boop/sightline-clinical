const TONE = {
  "Strong support": "bg-[var(--green-soft)] text-[var(--green)]",
  "Moderate support": "bg-[var(--amber-soft)] text-[var(--amber)]",
  "Weak support": "bg-[var(--paper-2)] text-[#6b6559]",
};

export default function SuggestionRow({ item, rank }) {
  return (
    <div className="rounded-xl border border-[var(--line)] bg-[var(--paper)] p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex min-w-0 items-start gap-2.5">
          <span className="num mt-1 text-[11px] text-[#b7b1a3]">{String(rank).padStart(2, "0")}</span>
          <div className="min-w-0">
            <h3 className="text-[13.5px] font-semibold leading-snug text-[var(--ink)]">{item.name}</h3>
            {item.cannotMiss && (
              <span className="mt-1 inline-flex rounded-full bg-[var(--red-soft)] px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-wide text-[var(--red)]">
                Cannot-miss
              </span>
            )}
          </div>
        </div>
        <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${TONE[item.confidence]}`}>
          {item.confidence}
        </span>
      </div>

      <div className="mt-3 h-1 overflow-hidden rounded-full bg-[#e9e4d9]">
        <div
          className="h-full rounded-full bg-[var(--green)] transition-all duration-500"
          style={{ width: `${Math.round(item.ratio * 100)}%` }}
        />
      </div>

      <ul className="mt-3 space-y-1">
        {item.evidence.map((finding, i) => (
          <li key={`${finding}-${i}`} className="flex items-start gap-1.5 text-[11.5px] leading-relaxed text-[#5b564c]">
            <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-[var(--green)]" />
            {finding}
          </li>
        ))}
      </ul>

      <p className="mt-3 rounded-lg bg-white px-2.5 py-2 text-[11px] leading-relaxed text-[#6b6559]">
        <span className="font-semibold text-[var(--ink)]">Would support it: </span>
        {item.next}
      </p>
    </div>
  );
}