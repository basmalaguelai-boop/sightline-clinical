import { useMemo, useState } from "react";
import { Copy, Download, ShieldCheck, ShieldOff, Check, PenLine } from "lucide-react";
import { toast } from "sonner";
import { buildDocuments } from "@/lib/documents";
import { redact } from "@/lib/redact";

export default function DocumentViewer({ encounter, save }) {
  const docs = useMemo(() => buildDocuments(encounter), [encounter]);
  const [active, setActive] = useState("discharge");
  const [masked, setMasked] = useState(true);
  const [copied, setCopied] = useState(false);

  const current = docs.find((d) => d.key === active) || docs[0];
  const redaction = useMemo(
    () => (masked ? redact(current.body, encounter.patient) : { text: current.body, hits: [] }),
    [current, masked, encounter.patient]
  );

  async function copy() {
    try {
      await navigator.clipboard.writeText(redaction.text);
      setCopied(true);
      toast.success(masked ? "Copied — identifiers masked" : "Copied");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Clipboard blocked by the browser.");
    }
  }

  function download() {
    const blob = new Blob([redaction.text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const slug = (encounter.patient?.name || "patient").toLowerCase().replace(/[^a-z]+/g, "-");
    a.href = url;
    a.download = `${active}-${slug}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Downloaded to this device");
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1.35fr_0.65fr]">
      <section className="overflow-hidden rounded-2xl border border-[var(--line)] bg-white">
        <div className="flex flex-wrap items-center gap-1 border-b border-[var(--line)] bg-[#FCFBF7] px-3 py-2">
          {docs.map((doc) => (
            <button
              key={doc.key}
              type="button"
              onClick={() => setActive(doc.key)}
              className={`rounded-full px-3 py-1.5 text-[11.5px] font-medium transition-colors ${
                active === doc.key ? "bg-white text-[var(--ink)] shadow-sm" : "text-[#7a7365] hover:text-[var(--ink)]"
              }`}
            >
              {doc.label}
            </button>
          ))}
        </div>
        <div className="max-h-[62vh] overflow-auto bg-white px-5 py-5 sm:px-7">
          <pre className="whitespace-pre-wrap break-words font-mono text-[11.5px] leading-[1.75] text-[#2b2b2b]">
            {redaction.text}
          </pre>
        </div>
      </section>

      <aside className="space-y-4">
        <section className="rounded-2xl border border-[var(--line)] bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-[14px] font-semibold text-[var(--ink)]">Privacy shield</h2>
            <button
              type="button"
              onClick={() => setMasked((m) => !m)}
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                masked ? "bg-[var(--green-soft)] text-[var(--green)]" : "bg-[var(--paper-2)] text-[#6b6559]"
              }`}
            >
              {masked ? <ShieldCheck className="h-3.5 w-3.5" /> : <ShieldOff className="h-3.5 w-3.5" />}
              {masked ? "Masked" : "Raw"}
            </button>
          </div>
          <p className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">
            Names, MRNs, dates of birth and contact details are replaced before anything is copied or saved out.
          </p>

          {masked ? (
            redaction.hits.length ? (
              <ul className="mt-3 space-y-1.5">
                {redaction.hits.map((hit) => (
                  <li key={`${hit.label}-${hit.sample}`} className="flex items-center justify-between gap-2 text-[11.5px]">
                    <span className="rounded bg-[var(--paper-2)] px-1.5 py-0.5 font-mono text-[10px] text-[#6b6559]">
                      [{hit.label}]
                    </span>
                    <span className="truncate text-muted-foreground line-through">{hit.sample}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-[11.5px] text-muted-foreground">Nothing identifiable found in this document.</p>
            )
          ) : (
            <p className="mt-3 rounded-lg bg-[var(--red-soft)] px-2.5 py-2 text-[11px] leading-relaxed text-[var(--red)]">
              Raw identifiers are visible. Only use this view on the treating device.
            </p>
          )}
        </section>

        <section className="rounded-2xl border border-[var(--line)] bg-white p-5">
          <h2 className="text-[14px] font-semibold text-[var(--ink)]">Hand off</h2>
          <div className="mt-3 grid gap-2">
            <button
              type="button"
              onClick={copy}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--ink)] px-4 py-2.5 text-[12.5px] font-semibold text-white"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" strokeWidth={1.9} />}
              {copied ? "Copied" : "Copy document"}
            </button>
            <button
              type="button"
              onClick={download}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[var(--line)] px-4 py-2.5 text-[12.5px] font-medium text-[#5b564c] transition-colors hover:border-[var(--green)] hover:text-[var(--green)]"
            >
              <Download className="h-4 w-4" strokeWidth={1.9} /> Download .txt
            </button>
            <button
              type="button"
              onClick={() => save({ status: "signed" })}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[var(--line)] px-4 py-2.5 text-[12.5px] font-medium text-[#5b564c] transition-colors hover:border-[var(--green)] hover:text-[var(--green)]"
            >
              <PenLine className="h-4 w-4" strokeWidth={1.9} />
              {encounter.status === "signed" ? "Signed" : "Sign and finalise"}
            </button>
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
            {docs.length} documents generated from the same note. Nothing was sent anywhere.
          </p>
        </section>
      </aside>
    </div>
  );
}