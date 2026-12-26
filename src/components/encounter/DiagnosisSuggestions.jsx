import { useState } from "react";
import { Sparkles, RefreshCw, ShieldCheck, Info } from "lucide-react";
import { suggestDiagnoses } from "@/lib/suggest";
import SuggestionRow from "@/components/encounter/SuggestionRow";

export default function DiagnosisSuggestions({ encounter }) {
  const [items, setItems] = useState(null);
  const hasMaterial = Boolean(
    encounter.transcript?.trim() || encounter.soap?.a?.trim() || encounter.complaint?.trim()
  );

  return (
    <section className="rounded-2xl border border-[var(--line)] bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-[var(--green-soft)] text-[var(--green)]">
              <Sparkles className="h-4 w-4" strokeWidth={1.9} />
            </span>
            <h2 className="text-[15px] font-semibold text-[var(--ink)]">Diagnostic support</h2>
            <span className="rounded-full bg-[var(--paper-2)] px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-wide text-[#6b6559]">
              Suggestion only
            </span>
          </div>
          <p className="mt-2 max-w-[64ch] text-[12.5px] leading-relaxed text-[#6b6559]">
            Ranks the working possibilities from this note, the vitals and the bedside results, and shows the evidence
            behind each one. It is decision support — the diagnosis stays with you.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setItems(suggestDiagnoses(encounter))}
          disabled={!hasMaterial}
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[var(--green)] px-4 py-2.5 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#0b5b4c] disabled:cursor-not-allowed disabled:opacity-40"
        >
          {items ? <RefreshCw className="h-4 w-4" strokeWidth={1.9} /> : <Sparkles className="h-4 w-4" strokeWidth={1.9} />}
          {items ? "Refresh suggestions" : "Generate suggestions"}
        </button>
      </div>

      <div className="mt-3 flex items-center gap-1.5 text-[11px] text-muted-foreground">
        <ShieldCheck className="h-3.5 w-3.5 text-[var(--green)]" /> Computed on this device from what is written above.
        Nothing is sent anywhere.
      </div>

      {items === null ? (
        <p className="mt-4 rounded-xl border border-dashed border-[var(--line)] px-4 py-5 text-center text-[12px] leading-relaxed text-muted-foreground">
          {hasMaterial
            ? "Generate suggestions once the history and vitals are in. Each one comes with the reasons behind it."
            : "Dictate the encounter first — there is nothing to reason from yet."}
        </p>
      ) : items.length ? (
        <div className="mt-4 grid gap-2.5">
          {items.map((item, i) => (
            <SuggestionRow key={item.name} item={item} rank={i + 1} />
          ))}
        </div>
      ) : (
        <p className="mt-4 rounded-xl border border-dashed border-[var(--line)] px-4 py-5 text-center text-[12px] leading-relaxed text-muted-foreground">
          Not enough detail to rank anything yet. Add the history, the vitals or a bedside result.
        </p>
      )}

      <p className="mt-4 flex items-start gap-2 border-t border-[var(--line)] pt-3 text-[11px] leading-relaxed text-muted-foreground">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        Suggestions can be wrong and are not a diagnosis. Confirm with your own assessment, local guidelines and the
        full record before acting.
      </p>
    </section>
  );
}