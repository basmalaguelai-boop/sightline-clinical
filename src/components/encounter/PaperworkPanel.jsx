import { FileStack, ArrowUpRight } from "lucide-react";
import { buildDocuments } from "@/lib/documents";

export default function PaperworkPanel({ encounter, onOpen }) {
  const docs = buildDocuments(encounter);

  return (
    <section className="flex flex-col rounded-2xl border border-[var(--line)] border-t-[3px] border-t-[var(--amber)] bg-white p-4 shadow-[0_1px_2px_rgba(20,24,27,0.04)]">
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--amber-soft)] text-[var(--amber)]">
        <FileStack className="h-[18px] w-[18px]" strokeWidth={1.9} />
      </span>
      <h2 className="mt-3 text-[13.5px] font-semibold tracking-tight text-[var(--ink)]">Discharge paperwork</h2>
      <p className="mt-1 text-[11.5px] leading-relaxed text-[#6b6559]">
        <span className="num font-semibold text-[var(--ink)]">{docs.length}</span> documents generated from this
        note. Names and IDs are masked on export.
      </p>
      <button
        type="button"
        onClick={onOpen}
        className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-full bg-[var(--ink)] px-3.5 py-2 text-[12px] font-semibold text-white transition-opacity hover:opacity-90 xl:mt-auto"
      >
        Open documents <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2} />
      </button>
    </section>
  );
}