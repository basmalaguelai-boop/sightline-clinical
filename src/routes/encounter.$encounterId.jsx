import { createFileRoute, Link, Outlet, useLocation } from "@tanstack/react-router";
import AppShell from "@/components/AppShell";
import PatientBanner from "@/components/encounter/PatientBanner";
import StepNav from "@/components/encounter/StepNav";
import { useEncounter } from "@/lib/useEncounter";

export const Route = createFileRoute("/encounter/$encounterId")({
  head: () => ({
    meta: [{ title: "Encounter — Sightline" }],
  }),
  component: EncounterLayout,
});

function activeStep(pathname) {
  if (pathname.endsWith("/dictation")) return "dictation";
  if (pathname.endsWith("/strip")) return "strip";
  if (pathname.endsWith("/documents")) return "documents";
  return "";
}

function EncounterLayout() {
  const { encounterId } = Route.useParams();
  const { encounter, loading, save } = useEncounter(encounterId);
  const pathname = useLocation().pathname;

  if (loading) {
    return (
      <AppShell>
        <div className="mx-auto max-w-[1120px] space-y-4">
          <div className="h-36 animate-pulse rounded-[22px] bg-white" />
          <div className="h-10 w-80 animate-pulse rounded-full bg-white" />
          <div className="h-72 animate-pulse rounded-2xl bg-white" />
        </div>
      </AppShell>
    );
  }

  if (!encounter) {
    return (
      <AppShell>
        <div className="mx-auto grid max-w-[520px] place-items-center gap-3 py-24 text-center">
          <h1 className="serif text-[26px] text-[var(--ink)]">Encounter not found</h1>
          <p className="text-[13px] leading-relaxed text-muted-foreground">
            This record is not in the local store on this device. It may have been erased from the privacy shield.
          </p>
          <Link
            to="/"
            className="mt-2 rounded-full bg-[var(--ink)] px-4 py-2 text-[12.5px] font-semibold text-white"
          >
            Back to the bay list
          </Link>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-[1120px]">
        <PatientBanner encounter={encounter} onMarkReady={() => save({ status: "ready" })} />
        <div className="mt-3">
          <StepNav encounterId={encounter.id} active={activeStep(pathname)} />
        </div>
        <div className="mt-3">
          <Outlet />
        </div>
      </div>
    </AppShell>
  );
}