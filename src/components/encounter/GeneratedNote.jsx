import { FileText } from "lucide-react";
import SoapEditor from "@/components/encounter/SoapEditor";
import VitalsRow from "@/components/encounter/VitalsRow";
import { timeAgo } from "@/lib/format";

export default function GeneratedNote({ encounter, save }) {
  const soap = encounter.soap || {};
  const filled = ["s", "o", "a", "p"].filter((key) => (soap[key] || "").trim()).length;

  return (
    <section className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-[var(--line)] bg-white shadow-[0_1px_2px_rgba(20,24,27,0.04)]">
      <div className="flex shrink-0 items-center justify-between gap-3 bg-[var(--green)] px-4 py-3 text-[#fcfaf8]">
        <div className="flex min-w-0 items-center gap-2">
          <span className="grid h-[22px] w-[22px] shrink-0 place-items-center rounded-[7px] bg-white/20">
            <FileText className="h-3 w-3" strokeWidth={2} />
          </span>
          <h2 className="text-[13.5px] font-semibold tracking-tight">SOAP note</h2>
          <span className="truncate rounded-full bg-white/15 px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.1em]">
            {filled ? `Auto-filled ${filled}/4` : "Waiting for dictation"}
          </span>
        </div>
        <span className="num shrink-0 text-[10px] text-white/65">{timeAgo(encounter.updatedAt)}</span>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3.5">
        <VitalsRow
          vitals={encounter.vitals || {}}
          onChange={(key, value) => save({ vitals: { ...(encounter.vitals || {}), [key]: value } })}
        />
        <div className="mt-4">
          <SoapEditor encounter={encounter} onSave={save} />
        </div>
      </div>
    </section>
  );
}