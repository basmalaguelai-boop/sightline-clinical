import { Sparkles, ShieldCheck, Info } from "lucide-react";
import SuggestionRow from "@/components/encounter/SuggestionRow";

export default function DiagnosisSuggestions({ encounter, items, onGenerate }) {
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
          <h2 className="text-[13.5px] font-semibold text-[var(--ink)]">Suggestions</h2>
        </div>
        <span className="rounded-full bg-[var(--paper-2)] px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-wide text-[#6b6559]">
          Suggestion only
        </span>
      </div>

      <div className="p-4">
        {items === null ? (
          <>
            <p className="text-[11.5px] leading-relaxed text-[#6b6559]">
              Ranks the possible diagnoses from what the patient reports, the vitals and any strip or scan read.
              Decision support only — the diagnosis stays with you.
            </p>
            <button
              type="button"
              onClick={onGenerate}
              disabled={!hasMaterial}
              className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[var(--green)] px-3.5 py-2.5 text-[12px] font-semibold text-white transition-colors hover:bg-[#0b5b4c] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Sparkles className="h-3.5 w-3.5" strokeWidth={1.9} /> Generate suggestions
            </button>
            <p className="mt-2 text-[10.5px] leading-relaxed text-muted-foreground">
              {hasMaterial
                ? "Or read a strip first — the result is folded in automatically."
                : "Dictate the encounter or read a strip first."}
            </p>
          </>
        ) : items.length ? (
          <>
            <div className="space-y-2">
              {items.map((item, i) => (
                <SuggestionRow key={item.name} item={item} rank={i + 1} />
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