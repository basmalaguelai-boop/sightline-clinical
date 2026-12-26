import SoapEditor from "@/components/encounter/SoapEditor";
import VitalsRow from "@/components/encounter/VitalsRow";
import { timeAgo } from "@/lib/format";

export default function GeneratedNote({ encounter, save }) {
  const soap = encounter.soap || {};
  const filled = ["s", "o", "a", "p"].filter((key) => (soap[key] || "").trim()).length;

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-[var(--line)] bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[15px] font-semibold text-[var(--ink)]">SOAP note</h2>
              <span
                className={`rounded-full px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-wide ${
                  filled ? "bg-[var(--green-soft)] text-[var(--green)]" : "bg-[var(--paper-2)] text-[#6b6559]"
                }`}
              >
                {filled ? `Auto-filled ${filled}/4` : "Waiting for dictation"}
              </span>
            </div>
            <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
              Written from the dictation as you speak. Correct anything that is off — nothing has to be typed from
              scratch.
            </p>
          </div>
          <span className="label-micro shrink-0 text-muted-foreground">{timeAgo(encounter.updatedAt)}</span>
        </div>

        <div className="mt-4">
          <VitalsRow
            vitals={encounter.vitals || {}}
            onChange={(key, value) => save({ vitals: { ...(encounter.vitals || {}), [key]: value } })}
          />
        </div>
      </section>

      <SoapEditor encounter={encounter} onSave={save} />
    </div>
  );
}