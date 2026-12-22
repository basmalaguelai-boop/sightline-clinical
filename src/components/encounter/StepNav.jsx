import { Link } from "@tanstack/react-router";
import { Mic, ScanLine, FileStack, ClipboardList } from "lucide-react";
import { cn } from "@/lib/utils";

const STEPS = [
  { segment: "", label: "SOAP note", icon: ClipboardList },
  { segment: "dictation", label: "Dictate", icon: Mic },
  { segment: "strip", label: "Strip", icon: ScanLine },
  { segment: "documents", label: "Documents", icon: FileStack },
];

export default function StepNav({ encounterId, active }) {
  return (
    <nav className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1 py-1">
      {STEPS.map((step, i) => {
        const isActive = active === step.segment;
        return (
          <Link
            key={step.label}
            to={step.segment ? `/encounter/$encounterId/${step.segment}` : "/encounter/$encounterId"}
            params={{ encounterId }}
            className={cn(
              "flex shrink-0 items-center gap-2 rounded-full px-3.5 py-2 text-[12.5px] font-medium transition-colors",
              isActive
                ? "bg-[var(--ink)] text-white"
                : "text-[#6b6559] hover:bg-[var(--paper-2)] hover:text-[var(--ink)]"
            )}
          >
            <span className={cn("num text-[10px]", isActive ? "text-white/60" : "text-[#b7b1a3]")}>
              0{i + 1}
            </span>
            <step.icon className="h-3.5 w-3.5" strokeWidth={1.9} />
            {step.label}
          </Link>
        );
      })}
    </nav>
  );
}