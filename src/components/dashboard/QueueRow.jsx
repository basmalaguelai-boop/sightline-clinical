import { ArrowUpRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import StatusPill from "@/components/StatusPill";
import { initials, timeAgo } from "@/lib/format";

const ACUITY = {
  1: { bar: "#a8231b", label: "ESI 1" },
  2: { bar: "#c2560b", label: "ESI 2" },
  3: { bar: "#b4600b", label: "ESI 3" },
  4: { bar: "#0e6e5c", label: "ESI 4" },
  5: { bar: "#1f5fa8", label: "ESI 5" },
};

export default function QueueRow({ encounter }) {
  const { patient, location, complaint, labs, status, updatedAt, acuity } = encounter;
  const flagged = labs.filter((l) => l.flag !== "normal").length;
  const ac = ACUITY[acuity] || ACUITY[3];

  return (
    <Link
      to="/encounter/$encounterId"
      params={{ encounterId: encounter.id }}
      className="qrow relative flex flex-col gap-2 py-4 pl-5 pr-4 transition-colors hover:bg-[var(--paper)] sm:pl-6 sm:pr-5 lg:grid lg:grid-cols-[minmax(0,1.7fr)_92px_minmax(0,1.5fr)_116px_120px_100px] lg:items-center lg:gap-4"
    >
      <span
        aria-hidden="true"
        className="absolute bottom-2 left-0 top-2 w-1 rounded-full"
        style={{ backgroundColor: ac.bar }}
      />

      <div className="flex min-w-0 items-center gap-3">
        <span
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full border text-[11px] font-semibold tracking-wide"
          style={{ backgroundColor: `${ac.bar}16`, borderColor: `${ac.bar}3d`, color: ac.bar }}
        >
          {initials(patient.name)}
        </span>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="truncate text-[14px] font-medium text-[var(--ink)]">{patient.name}</span>
            <span className="lg:hidden">
              <StatusPill status={status} />
            </span>
          </div>
          <div className="num mt-0.5 truncate text-[11px] text-muted-foreground">
            {patient.age ? `${patient.age}${patient.sex || ""} · ` : ""}MRN {patient.mrn}
            <span className="lg:hidden"> · {location.ward} {location.bed}</span>
          </div>
        </div>
      </div>

      <div className="hidden lg:block">
        <div className="text-[12.5px] font-medium text-[#5b564c]">
          {location.ward} {location.bed}
        </div>
        <div className="num mt-0.5 text-[10.5px]" style={{ color: ac.bar }}>
          {ac.label}
        </div>
      </div>

      <div className="truncate text-[13px] leading-snug text-[#5b564c]">
        {complaint || "No presenting complaint recorded"}
      </div>

      <div className="flex items-center gap-2 text-[11.5px] text-[#5b564c]">
        {labs.length ? (
          <>
            <span className="num rounded-md bg-[var(--paper-2)] px-1.5 py-0.5 text-[11px]">{labs.length}</span>
            <span className="truncate">
              {flagged ? <span className="text-[var(--red)]">{flagged} flagged</span> : "all normal"}
            </span>
          </>
        ) : (
          <span className="text-muted-foreground">No strip yet</span>
        )}
      </div>

      <div className="hidden lg:block">
        <StatusPill status={status} />
      </div>

      <div className="flex items-center justify-between gap-2 lg:justify-end">
        <span className="text-[11px] text-muted-foreground">{timeAgo(updatedAt)}</span>
        <ArrowUpRight className="hidden h-4 w-4 text-[#b7b1a3] lg:block" strokeWidth={1.6} />
      </div>
    </Link>
  );
}