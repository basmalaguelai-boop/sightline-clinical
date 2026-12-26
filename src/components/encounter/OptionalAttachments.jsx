import { useState } from "react";
import { ChevronDown, ScanLine, FileStack } from "lucide-react";
import StripStudio from "@/components/strip/StripStudio";
import DocumentViewer from "@/components/documents/DocumentViewer";

export default function OptionalAttachments({ encounter, save }) {
  const [open, setOpen] = useState(null);
  const labs = encounter.labs || [];
  const flagged = labs.filter((lab) => lab.flag && lab.flag !== "normal").length;

  const sections = [
    {
      key: "strip",
      icon: ScanLine,
      title: "Scans & test strips",
      meta: labs.length
        ? `${labs.length} result${labs.length === 1 ? "" : "s"}${flagged ? ` · ${flagged} flagged` : ""}`
        : "Nothing attached",
      body: <StripStudio encounter={encounter} save={save} />,
    },
    {
      key: "documents",
      icon: FileStack,
      title: "Documents & discharge paperwork",
      meta: "Generated from the note",
      body: <DocumentViewer encounter={encounter} save={save} />,
    },
  ];

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-[15px] font-semibold text-[var(--ink)]">Optional attachments</h2>
        <span className="rounded-full bg-[var(--paper-2)] px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-wide text-[#6b6559]">
          Not required
        </span>
      </div>
      <p className="text-[12.5px] leading-relaxed text-[#6b6559]">
        Attach a scan or open the paperwork only when this patient needs it. The encounter is complete without either.
      </p>

      {sections.map((section) => {
        const isOpen = open === section.key;
        return (
          <div key={section.key} className="overflow-hidden rounded-2xl border border-[var(--line)] bg-white">
            <button
              type="button"
              onClick={() => setOpen(isOpen ? null : section.key)}
              aria-expanded={isOpen}
              className="flex w-full items-center gap-3 px-5 py-4 text-left transition-colors hover:bg-[var(--paper)]"
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--paper-2)] text-[#6b6559]">
                <section.icon className="h-4 w-4" strokeWidth={1.8} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13.5px] font-semibold text-[var(--ink)]">{section.title}</span>
                <span className="block text-[11.5px] text-muted-foreground">{section.meta}</span>
              </span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-[#a8a294] transition-transform ${isOpen ? "rotate-180" : ""}`}
                strokeWidth={1.8}
              />
            </button>
            {isOpen && <div className="border-t border-[var(--line)] p-4 sm:p-5">{section.body}</div>}
          </div>
        );
      })}
    </section>
  );
}