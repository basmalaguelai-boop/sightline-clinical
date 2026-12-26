import SoapEditor from "@/components/encounter/SoapEditor";
import VitalsRow from "@/components/encounter/VitalsRow";
import { timeAgo } from "@/lib/format";

export default function GeneratedNote({ encounter, save }) {
  const soap = encounter.soap || {};
  const filled = ["s", "o", "a", "p"].filter((key) => (soap[key] || "").trim()).length;

  return (
    <section className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-[var(--line)] bg-white">
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[var(--line)] px-4 py-3">
        <div className="flex min-w-0 items-center gap-2">
          <span className="grid h-5 w-5 place-items-center rounded-md bg-[var(--green-soft)] text-[10px] font-semibold text-[var(--green)]">
            2
          </span>
          <h2 className="text-[13.5px] font-semibold text-[var(--ink)]">SOAP note</h2>
          <span
            className={`rounded-full px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-wide ${
              filled ? "bg-[var(--green-soft)] text-[var(--green)]" : "bg-[var(--paper-2)] text-[#6b6559]"
            }`}
          >
            {filled ? `Auto-filled ${filled}/4` : "Waiting for dictation"}
          </span>
        </div>
        <span className="label-micro shrink-0 text-muted-foreground">{timeAgo(encounter.updatedAt)}</span>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        <VitalsRow
          vitals={encounter.vitals || {}}
          onChange={(key, value) => save({ vitals: { ...(encounter.vitals || {}), [key]: value } })}
        />
        <div className="mt-3">
          <SoapEditor encounter={encounter} onSave={save} />
        </div>
      </div>
    </section>
  );
}