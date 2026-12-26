import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import DictationStudio from "@/components/dictation/DictationStudio";
import GeneratedNote from "@/components/encounter/GeneratedNote";
import DiagnosisSuggestions from "@/components/encounter/DiagnosisSuggestions";
import PaperworkPanel from "@/components/encounter/PaperworkPanel";
import StripStudio from "@/components/strip/StripStudio";
import DocumentViewer from "@/components/documents/DocumentViewer";
import { suggestDiagnoses } from "@/lib/suggest";
import { useEncounter } from "@/lib/useEncounter";

export const Route = createFileRoute("/encounter/$encounterId/")({
  head: () => ({ meta: [{ title: "Bedside workspace — Sightline" }] }),
  component: WorkspacePage,
});

function WorkspacePage() {
  const { encounterId } = Route.useParams();
  const { encounter, save } = useEncounter(encounterId);
  const [suggested, setSuggested] = useState(false);
  const [docsOpen, setDocsOpen] = useState(false);

  if (!encounter) return null;

  // Derived: once generated, the suggestions follow the note and every bedside read.
  const items = suggested ? suggestDiagnoses(encounter) : null;

  return (
    <>
      <div className="grid gap-3 xl:h-[calc(100dvh-17.5rem)] xl:min-h-[440px] xl:grid-cols-[290px_minmax(0,1fr)_minmax(0,1.08fr)]">
        <DictationStudio encounter={encounter} save={save} />

        <GeneratedNote encounter={encounter} save={save} />

        <div className="flex min-h-0 flex-col gap-3">
          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto pr-1">
            <StripStudio encounter={encounter} save={save} onReadingAdded={() => setSuggested(true)} />
            <DiagnosisSuggestions
              encounter={encounter}
              items={items}
              onGenerate={() => setSuggested(true)}
            />
          </div>
          <PaperworkPanel encounter={encounter} onOpen={() => setDocsOpen(true)} />
        </div>
      </div>

      <Dialog open={docsOpen} onOpenChange={setDocsOpen}>
        <DialogContent className="max-w-[min(1150px,94vw)]">
          <DialogHeader>
            <DialogTitle className="text-[15px]">Documents & discharge paperwork</DialogTitle>
          </DialogHeader>
          <DocumentViewer encounter={encounter} save={save} />
        </DialogContent>
      </Dialog>
    </>
  );
}