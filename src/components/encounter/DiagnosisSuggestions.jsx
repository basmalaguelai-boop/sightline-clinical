import { Sparkles, ShieldCheck, Info } from "lucide-react";
import SuggestionRow from "@/components/encounter/SuggestionRow";

export default function DiagnosisSuggestions({ encounter, items, onGenerate, wide = false }) {
  const hasMaterial = Boolean(
    encounter.transcript?.trim() ||
      encounter.soap?.a?.trim() ||
      encounter.complaint?.trim() ||
      (encounter.labs || []).length
  );

  return (
    <section className="overflow-hidden rounded-2xl border border-[var(--line)] bg-white">
      <div className="flex items-center justify-between gap-2 border-b border-[var(--line)] px-4 py-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[var(--green)]" strokeWidth={1.9} />
          <h2 className="text-[13.5px] font-semibold text-[var(--ink)]">Diagnostic suggestions</h2>
        </div>
        <span className="rounded-full bg-[var(--paper-2)] px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-wide text-[#6b6559]">
          Decision support only
        </span>
      </div>

      <div className={wide ? "p-4" : "p-4"}>
        {items === null ? (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-[62ch] text-[11.5px] leading-relaxed text-[#6b6559]">
              Ranks the possible diagnoses from what the patient reports, the vitals and any strip or scan read.
              The diagnosis stays with you.
            </p>
            <div className="shrink-0">
              <button
                type="button"
                onClick={onGenerate}
                disabled={!hasMaterial}
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[var(--green)] px-4 py-2.5 text-[12px] font-semibold text-white transition-colors hover:bg-[#0b5b4c] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Sparkles className="h-3.5 w-3.5" strokeWidth={1.9} /> Generate suggestions
              </button>
              <p className="mt-1.5 text-center text-[10px] leading-relaxed text-muted-foreground">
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
            Not enough detail yet. Add the history, the vitals or a bedside result.
          </p>
        )}
      </div>

      {items !== null && items.length > 0 && (
        <p className="flex items-start gap-1.5 border-t border-[var(--line)] px-4 py-2.5 text-[10px] leading-relaxed text-muted-foreground">
          <Info className="mt-0.5 h-3 w-3 shrink-0" />
          Suggestions can be wrong. Confirm with your own assessment before acting.
        </p>
      )}
    </section>
  );
}