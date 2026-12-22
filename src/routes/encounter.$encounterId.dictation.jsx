import { createFileRoute } from "@tanstack/react-router";
import DictationStudio from "@/components/dictation/DictationStudio";
import { useEncounter } from "@/lib/useEncounter";

export const Route = createFileRoute("/encounter/$encounterId/dictation")({
  head: () => ({ meta: [{ title: "Dictate — Sightline" }] }),
  component: DictationPage,
});

function DictationPage() {
  const { encounterId } = Route.useParams();
  const { encounter, save } = useEncounter(encounterId);
  if (!encounter) return null;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[var(--line)] bg-[var(--paper)] px-4 py-3">
        <p className="text-[12.5px] leading-relaxed text-[#6b6559]">
          <span className="font-semibold text-[var(--ink)]">Ambient capture.</span> Numbers you say out loud are
          normalised, vitals are pulled out, and every sentence is filed into Subjective, Objective, Assessment or
          Plan. Edit anything afterwards.
        </p>
      </div>
      <DictationStudio encounter={encounter} save={save} />
    </div>
  );
}