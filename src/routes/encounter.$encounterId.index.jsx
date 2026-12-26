import { createFileRoute } from "@tanstack/react-router";
import DictationStudio from "@/components/dictation/DictationStudio";
import GeneratedNote from "@/components/encounter/GeneratedNote";
import DiagnosisSuggestions from "@/components/encounter/DiagnosisSuggestions";
import OptionalAttachments from "@/components/encounter/OptionalAttachments";
import { useEncounter } from "@/lib/useEncounter";

export const Route = createFileRoute("/encounter/$encounterId/")({
  head: () => ({ meta: [{ title: "Bedside workspace — Sightline" }] }),
  component: WorkspacePage,
});

function WorkspacePage() {
  const { encounterId } = Route.useParams();
  const { encounter, save } = useEncounter(encounterId);
  if (!encounter) return null;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <DictationStudio encounter={encounter} save={save} />
        <GeneratedNote encounter={encounter} save={save} />
      </div>

      <DiagnosisSuggestions encounter={encounter} />

      <OptionalAttachments encounter={encounter} save={save} />
    </div>
  );
}