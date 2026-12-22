import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ScanLine, Mic, FileStack } from "lucide-react";
import SoapEditor from "@/components/encounter/SoapEditor";
import VitalsRow from "@/components/encounter/VitalsRow";
import LabList from "@/components/encounter/LabList";
import { useEncounter } from "@/lib/useEncounter";
import { timeAgo } from "@/lib/format";

export const Route = createFileRoute("/encounter/$encounterId/")({
  head: () => ({ meta: [{ title: "SOAP note — Sightline" }] }),
  component: NotePage,
});

function NotePage() {
  const { encounterId } = Route.useParams();
  const { encounter, save } = useEncounter(encounterId);
  if (!encounter) return null;

  const hasNote = Boolean(encounter.soap?.s || encounter.soap?.o || encounter.soap?.a || encounter.soap?.p);

  return (
    <div className="grid gap-4 lg:grid-cols-[1.35fr_0.65fr]">
      <div className="space-y-4">
        <section className="rounded-2xl border border-[var(--line)] bg-white p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-[14px] font-semibold text-[var(--ink)]">Observations</h2>
              <p className="mt-0.5 text-[11.5px] text-muted-foreground">Pulled from the dictation, editable here.</p>
            </div>
            <span className="label-micro text-muted-foreground">Updated {timeAgo(encounter.updatedAt)}</span>
          </div>
          <VitalsRow
            vitals={encounter.vitals || {}}
            onChange={(key, value) => save({ vitals: { ...(encounter.vitals || {}), [key]: value } })}
          />
        </section>

        {!hasNote && (
          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-dashed border-[var(--line)] bg-[var(--paper)] px-4 py-3">
            <p className="flex-1 text-[12.5px] leading-relaxed text-[#6b6559]">
              Nothing captured yet. Dictate the exam and the four sections fill themselves.
            </p>
            <Link
              to="/encounter/$encounterId/dictation"
              params={{ encounterId }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--green)] px-3.5 py-2 text-[11.5px] font-semibold text-white"
            >
              <Mic className="h-3.5 w-3.5" /> Dictate
            </Link>
          </div>
        )}

        <SoapEditor encounter={encounter} onSave={save} />
      </div>

      <aside className="space-y-4">
        <section className="rounded-2xl border border-[var(--line)] bg-white p-5">
          <div className="mb-1 flex items-center justify-between">
            <h2 className="text-[14px] font-semibold text-[var(--ink)]">Point-of-care results</h2>
            <Link
              to="/encounter/$encounterId/strip"
              params={{ encounterId }}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--green)]"
            >
              <ScanLine className="h-3.5 w-3.5" /> Scan
            </Link>
          </div>
          <LabList labs={encounter.labs || []} />
        </section>

        <section className="rounded-2xl border border-[var(--line)] bg-[var(--ink)] p-5 text-white">
          <h2 className="serif text-[19px] leading-tight">Paperwork is already written</h2>
          <p className="mt-1.5 text-[12px] leading-relaxed text-white/65">
            Discharge summary, referral letter and patient instructions are generated from this note the moment you
            open them.
          </p>
          <Link
            to="/encounter/$encounterId/documents"
            params={{ encounterId }}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-[12px] font-semibold text-[var(--ink)]"
          >
            <FileStack className="h-3.5 w-3.5" /> Open documents
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </section>

        <section className="rounded-2xl border border-[var(--line)] bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-[14px] font-semibold text-[var(--ink)]">Transcript</h2>
            <Link
              to="/encounter/$encounterId/dictation"
              params={{ encounterId }}
              className="text-[11px] font-medium text-[var(--green)]"
            >
              {encounter.transcript ? "Re-dictate" : "Start"}
            </Link>
          </div>
          {encounter.transcript ? (
            <p className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap text-[11.5px] leading-relaxed text-[#6b6559]">
              {encounter.transcript}
            </p>
          ) : (
            <p className="mt-2 text-[11.5px] leading-relaxed text-muted-foreground">
              No dictation captured for this encounter.
            </p>
          )}
        </section>
      </aside>
    </div>
  );
}