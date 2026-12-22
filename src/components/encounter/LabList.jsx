import { Trash2 } from "lucide-react";
import { getAssay, referenceRange } from "@/lib/stripReader";
import { clockTime } from "@/lib/format";

const FLAG_STYLE = {
  low: "bg-[var(--amber-soft)] text-[var(--amber)]",
  high: "bg-[var(--amber-soft)] text-[var(--amber)]",
  critical: "bg-[var(--red-soft)] text-[var(--red)]",
  normal: "bg-[var(--green-soft)] text-[var(--green)]",
};

export default function LabList({ labs = [], onRemove }) {
  if (!labs.length) {
    return (
      <p className="rounded-xl border border-dashed border-[var(--line)] px-4 py-5 text-center text-[12.5px] text-muted-foreground">
        No bedside results yet. Scan a strip to attach one.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-[var(--line)]">
      {labs.map((lab) => {
        const assay = getAssay(lab.assay);
        return (
          <li key={lab.id} className="flex items-center gap-3 py-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="truncate text-[13px] font-medium text-[var(--ink)]">{lab.label}</span>
                <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-medium capitalize ${FLAG_STYLE[lab.flag] || FLAG_STYLE.normal}`}>
                  {lab.flag}
                </span>
              </div>
              <div className="num mt-0.5 text-[10.5px] text-muted-foreground">
                ref {referenceRange(assay)} · {clockTime(lab.capturedAt)} · {Math.round((lab.confidence || 0) * 100)}% conf
              </div>
            </div>
            <div className="num shrink-0 text-right">
              <span className="text-[16px] font-semibold text-[var(--ink)]">{lab.value}</span>
              <span className="ml-1 text-[10.5px] text-muted-foreground">{lab.unit}</span>
            </div>
            {onRemove && (
              <button
                type="button"
                onClick={() => onRemove(lab.id)}
                aria-label={`Remove ${lab.label}`}
                className="rounded-lg p-1.5 text-[#b7b1a3] transition-colors hover:bg-[var(--red-soft)] hover:text-[var(--red)]"
              >
                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.8} />
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}