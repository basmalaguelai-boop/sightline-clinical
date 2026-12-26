import { FileStack, ArrowUpRight } from "lucide-react";
import { buildDocuments } from "@/lib/documents";

export default function PaperworkPanel({ encounter, onOpen }) {
  const docs = buildDocuments(encounter);

  return (
    <section className="flex shrink-0 items-center gap-3 rounded-2xl border border-[var(--line)] bg-white px-4 py-3">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--green-soft)] text-[var(--green)]">
        <FileStack className="h-4 w-4" strokeWidth={1.9} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[12.5px] font-semibold text-[var(--ink)]">Discharge paperwork</p>
        <p className="truncate text-[11px] text-muted-foreground">
          {docs.length} documents ready from this note
        </p>
      </div>
      <button
        type="button"
        onClick={onOpen}
        className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--ink)] px-3 py-1.5 text-[11.5px] font-semibold text-white transition-opacity hover:opacity-90"
      >
        Open <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2} />
      </button>
    </section>
  );
}