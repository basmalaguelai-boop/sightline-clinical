import { Sparkles, ShieldCheck, Info, Check, Minus, RotateCw } from "lucide-react";
import SuggestionRow from "@/components/encounter/SuggestionRow";

export default function DiagnosisSuggestions({ encounter, items, onGenerate, wide = false }) {
  const SOURCES = [
    {
      key: "history",
      label: "Dictation & complaint",
      on: Boolean(encounter.transcript?.trim() || encounter.complaint?.trim()),
    },
    { key: "soap", label: "Assessment", on: Boolean(encounter.soap?.a?.trim()) },
    { key: "vitals", label: "Vitals", on: Object.values(encounter.vitals || {}).some(Boolean) },
    { key: "labs", label: "Strip readings", on: (encounter.labs || []).length > 0 },
  ];
  const hasMaterial = SOURCES.some((source) => source.on);
  const generated = Array.isArray(items);

  return (
    <section className="overflow-hidden rounded-2xl border border-[var(--line)] bg-white shadow-[0_1px_2px_rgba(20,24,27,0.04)]">
      <div className="flex items-center justify-between gap-2 border-b border-[var(--line)] bg-[var(--green-soft)] px-4 py-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[var(--green)]" strokeWidth={1.9} />
          <h2 className="text-[13.5px] font-semibold tracking-tight text-[var(--ink)]">Diagnostic suggestions</h2>
        </div>
        {generated ? (
          <button
            type="button"
            onClick={onGenerate}
            className="inline-flex items-center gap-1 rounded-full border border-[var(--green)]/30 bg-white/70 px-2.5 py-1 text-[10.5px] font-semibold text-[var(--green)] transition-colors hover:bg-white"
          >
            <RotateCw className="h-3 w-3" strokeWidth={2.2} /> Refresh
          </button>
        ) : (
          <span className="rounded-full bg-white/70 px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.1em] text-[var(--green)]">
            Not run yet
          </span>
        )}
      </div>

      <div className="p-4">
        {!generated ? (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-[var(--ink)]">Nothing ranked yet</p>
              <p className="mt-1 max-w-[58ch] text-[11.5px] leading-relaxed text-[#6b6559]">
                Runs on this device over what is already on the note. It never decides anything for you.
              </p>
              <ul className="mt-2.5 flex flex-wrap gap-1.5">
                {SOURCES.map((source) => (
                  <li
                    key={source.key}
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-medium ${
                      source.on
                        ? "bg-[var(--green-soft)] text-[var(--green)]"
                        : "bg-[var(--paper-2)] text-[#a8a294]"
                    }`}
                  >
                    {source.on ? (
                      <Check className="h-2.5 w-2.5" strokeWidth={3} />
                    ) : (
                      <Minus className="h-2.5 w-2.5" strokeWidth={3} />
                    )}
                    {source.label}
                  </li>
                ))}
              </ul>
            </div>
            <div className="shrink-0 sm:text-right">
              <button
                type="button"
                onClick={onGenerate}
                disabled={!hasMaterial}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[var(--green)] px-5 py-2.5 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#0b5b4c] disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
              >
                <Sparkles className="h-3.5 w-3.5" strokeWidth={2} /> Generate suggestions
              </button>
              <p className="mt-1.5 text-center text-[10px] leading-relaxed text-muted-foreground sm:text-right">
                {hasMaterial ? "A strip read is folded in automatically." : "Dictate the encounter first."}
              </p>
            </div>
          </div>
        ) : items.length ? (
          <>
            <div className={wide ? "grid gap-3 md:grid-cols-2" : "space-y-2"}>
              {items.map((item, i) => (
                <SuggestionRow key={item.name} item={item} rank={i + 1} wide={wide} />
              ))}
            </div>
            <p className="mt-3 flex items-start gap-1.5 border-t border-[var(--line)] pt-2.5 text-[10.5px] leading-relaxed text-muted-foreground">
              <ShieldCheck className="mt-0.5 h-3 w-3 shrink-0 text-[var(--green)]" />
              Recomputed on this device whenever the note or a bedside read changes. Not a diagnosis.
            </p>
          </>
        ) : (
          <p className="rounded-xl border border-dashed border-[var(--line)] px-3 py-4 text-center text-[11.5px] leading-relaxed text-muted-foreground">
            Not enough detail yet. Add the history, the vitals or a bedside result, then refresh.
          </p>
        )}
      </div>

      {generated && items.length > 0 && (
        <p className="flex items-start gap-1.5 border-t border-[var(--line)] bg-[var(--amber-soft)] px-4 py-2.5 text-[10px] leading-relaxed text-[var(--amber)]">
          <Info className="mt-0.5 h-3 w-3 shrink-0" />
          Suggestions can be wrong. Confirm with your own assessment before acting.
        </p>
      )}
    </section>
  );
}