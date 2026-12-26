const TONE = {
  "Strong support": "bg-[var(--green-soft)] text-[var(--green)]",
  "Moderate support": "bg-[var(--amber-soft)] text-[var(--amber)]",
  "Weak support": "bg-[var(--paper-2)] text-[#6b6559]",
};

export default function SuggestionRow({ item, rank, wide = false }) {
  return (
    <div
      className={`rounded-xl border border-[var(--line)] bg-[var(--paper)] ${
        wide ? "p-3.5" : "p-3"
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex min-w-0 items-start gap-2">
          <span className="num mt-0.5 text-[10.5px] text-[#b7b1a3]">{String(rank).padStart(2, "0")}</span>
          <div className="min-w-0">
            <h3 className={`font-semibold leading-snug text-[var(--ink)] ${wide ? "text-[13.5px]" : "text-[12.5px]"}`}>
              {item.name}
            </h3>
            {item.cannotMiss && (
              <span className="mt-1 inline-flex rounded-full bg-[var(--red-soft)] px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-[var(--red)]">
                Cannot-miss
              </span>
            )}
          </div>
        </div>
        <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${TONE[item.confidence]}`}>
          {item.confidence}
        </span>
      </div>

      <div className="mt-2 h-1 overflow-hidden rounded-full bg-[#e9e4d9]">
        <div
          className="h-full rounded-full bg-[var(--green)] transition-all duration-500"
          style={{ width: `${Math.round(item.ratio * 100)}%` }}
        />
      </div>

      <ul className={`mt-2 ${wide ? "grid gap-x-4 gap-y-0.5 sm:grid-cols-2" : "space-y-0.5"}`}>
        {item.evidence.map((finding, i) => (
          <li
            key={`${finding}-${i}`}
            className={`flex items-start gap-1.5 leading-relaxed text-[#5b564c] ${wide ? "text-[11.5px]" : "text-[11px]"}`}
          >
            <span className="mt-[6px] h-1 w-1 shrink-0 rounded-full bg-[var(--green)]" />
            {finding}
          </li>
        ))}
      </ul>

      <p className="mt-2 rounded-lg bg-white px-2 py-1.5 text-[10.5px] leading-relaxed text-[#6b6559]">
        <span className="font-semibold text-[var(--ink)]">Would support it: </span>
        {item.next}
      </p>
    </div>
  );
}