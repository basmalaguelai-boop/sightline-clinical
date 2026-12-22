import { Link } from "@tanstack/react-router";
import { ChevronLeft, ShieldCheck, CheckCircle2 } from "lucide-react";
import StatusPill from "@/components/StatusPill";
import { initials } from "@/lib/format";

const ACUITY_COLOR = { 1: "#a8231b", 2: "#c2560b", 3: "#b4600b", 4: "#0e6e5c", 5: "#1f5fa8" };

export default function PatientBanner({ encounter, onMarkReady }) {
  const p = encounter.patient || {};
  const color = ACUITY_COLOR[encounter.acuity] || ACUITY_COLOR[3];

  return (
    <div className="rounded-[22px] border border-[var(--line)] bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-4">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-[var(--line)] bg-[var(--paper-2)] text-[13px] font-semibold text-[#6b6559]">
            {initials(p.name)}
          </span>
          <div className="min-w-0">
            <Link
              to="/"
              className="label-micro mb-1 inline-flex items-center gap-1 text-muted-foreground transition-colors hover:text-[var(--green)]"
            >
              <ChevronLeft className="h-3 w-3" /> Bay list
            </Link>
            <h1 className="serif truncate text-[26px] leading-tight text-[var(--ink)]">{p.name || "Unnamed patient"}</h1>
            <div className="num mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] text-[#6b6559]">
              <span>{p.age ? `${p.age}${p.sex || ""}` : "Age not recorded"}</span>
              <span className="text-[#c9c2b2]">/</span>
              <span>MRN {p.mrn || "—"}</span>
              <span className="text-[#c9c2b2]">/</span>
              <span>
                {encounter.location?.ward} {encounter.location?.bed}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-start gap-2 sm:items-end">
          <div className="flex items-center gap-2">
            <span
              className="num rounded-md px-1.5 py-0.5 text-[10.5px] font-semibold"
              style={{ color, backgroundColor: `${color}14` }}
            >
              ESI {encounter.acuity || 3}
            </span>
            <StatusPill status={encounter.status} />
          </div>
          {encounter.status === "ready" ? (
            <span className="flex items-center gap-1.5 text-[11px] text-[var(--green)]">
              <CheckCircle2 className="h-3.5 w-3.5" /> Note complete
            </span>
          ) : (
            <button
              type="button"
              onClick={onMarkReady}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] px-3 py-1.5 text-[11.5px] font-medium text-[#5b564c] transition-colors hover:border-[var(--green)] hover:text-[var(--green)]"
            >
              <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.8} /> Mark ready to sign
            </button>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--line)] pt-4">
        <span className="rounded-full bg-[var(--paper-2)] px-2.5 py-1 text-[11.5px] text-[#5b564c]">
          {encounter.complaint || "No complaint recorded"}
        </span>
        <span className="rounded-full bg-[var(--red-soft)] px-2.5 py-1 text-[11.5px] text-[var(--red)]">
          Allergy: {p.allergies || "None known"}
        </span>
        <span className="ml-auto flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <ShieldCheck className="h-3.5 w-3.5 text-[var(--green)]" /> Local record only
        </span>
      </div>
    </div>
  );
}