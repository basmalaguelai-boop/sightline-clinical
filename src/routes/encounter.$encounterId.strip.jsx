import { createFileRoute } from "@tanstack/react-router";
import StripStudio from "@/components/strip/StripStudio";
import { useEncounter } from "@/lib/useEncounter";

export const Route = createFileRoute("/encounter/$encounterId/strip")({
  head: () => ({ meta: [{ title: "Strip reader — Sightline" }] }),
  component: StripPage,
});

function StripPage() {
  const { encounterId } = Route.useParams();
  const { encounter, save } = useEncounter(encounterId);
  if (!encounter) return null;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[var(--line)] bg-[var(--paper)] px-4 py-3">
        <p className="text-[12.5px] leading-relaxed text-[#6b6559]">
          <span className="font-semibold text-[var(--ink)]">Point-of-care reader.</span> Line intensity is measured on
          the device, normalised against the control line, then mapped through the assay calibration curve. Drag the
          slider to simulate a cartridge, or point the camera at a printed card.
        </p>
      </div>
      <StripStudio encounter={encounter} save={save} />
    </div>
  );
}