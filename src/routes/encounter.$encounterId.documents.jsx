import { createFileRoute, Link } from "@tanstack/react-router";
import { Mic } from "lucide-react";
import DocumentViewer from "@/components/documents/DocumentViewer";
import { useEncounter } from "@/lib/useEncounter";

export const Route = createFileRoute("/encounter/$encounterId/documents")({
  head: () => ({ meta: [{ title: "Documents — Sightline" }] }),
  component: DocumentsPage,
});

function DocumentsPage() {
  const { encounterId } = Route.useParams();
  const { encounter, save } = useEncounter(encounterId);
  if (!encounter) return null;

  const empty = !encounter.soap?.s && !encounter.soap?.o && !encounter.soap?.a && !encounter.soap?.p;

  return (
    <div className="space-y-4">
      {empty && (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-dashed border-[var(--line)] bg-[var(--paper)] px-4 py-3">
          <p className="flex-1 text-[12.5px] leading-relaxed text-[#6b6559]">
            The note is still empty, so these documents are scaffolding. Dictate the encounter first and they fill in.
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
      <DocumentViewer encounter={encounter} save={save} />
    </div>
  );
}