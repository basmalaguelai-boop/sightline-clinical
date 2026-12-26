import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Mic, Stethoscope, ShieldCheck, FileStack, Lock } from "lucide-react";
import AppShell from "@/components/AppShell";
import StatStrip from "@/components/dashboard/StatStrip";
import QueueFilters from "@/components/dashboard/QueueFilters";
import QueueRow from "@/components/dashboard/QueueRow";
import NewEncounterDialog from "@/components/dashboard/NewEncounterDialog";
import { ensureSeeded, subscribe } from "@/lib/localStore";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Scribe Pulse — Emergency department" },
      {
        name: "description",
        content: "Bedside capture for the ED: ambient SOAP notes, strip colorimetry and paperwork that fills itself.",
      },
    ],
  }),
  component: BedsideBoard,
});

const SORTS = [
  { key: "recent", label: "Recent" },
  { key: "acuity", label: "Acuity" },
  { key: "name", label: "Name" },
];

const TOOLS = [
  {
    to: "/encounter/$encounterId",
    needsEncounter: true,
    icon: Mic,
    title: "Ambient voice + note",
    body: "Speak the exam. The SOAP note writes itself beside you.",
    accent: "#0e6e5c",
    soft: "var(--green-soft)",
  },
  {
    to: "/encounter/$encounterId",
    needsEncounter: true,
    icon: Stethoscope,
    title: "Diagnostic support",
    body: "Ranked suggestions, each with the evidence behind it.",
    accent: "#1f5fa8",
    soft: "var(--blue-soft)",
  },
  {
    to: "/privacy",
    needsEncounter: false,
    icon: ShieldCheck,
    title: "Privacy shield",
    body: "Identifiers stripped before anything leaves the screen.",
    accent: "#b4600b",
    soft: "var(--amber-soft)",
  },
];

function BedsideBoard() {
  const [encounters, setEncounters] = useState([]);
  const [ready, setReady] = useState(false);
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("acuity");

  useEffect(() => {
    setEncounters(ensureSeeded());
    setReady(true);
    return subscribe(setEncounters);
  }, []);

  const counts = useMemo(() => {
    const flagged = encounters.filter((e) => e.labs.some((l) => l.flag !== "normal")).length;
    return {
      all: encounters.length,
      awaiting: encounters.filter((e) => e.status === "awaiting").length,
      flagged,
      ready: encounters.filter((e) => e.status === "ready").length,
    };
  }, [encounters]);

  const stats = useMemo(
    () => ({
      total: encounters.length,
      awaiting: counts.awaiting,
      flagged: counts.flagged,
      labs: encounters.reduce((sum, e) => sum + e.labs.length, 0),
    }),
    [encounters, counts]
  );

  const rows = useMemo(() => {
    const filtered = encounters.filter((e) => {
      if (filter === "awaiting") return e.status === "awaiting";
      if (filter === "ready") return e.status === "ready";
      if (filter === "flagged") return e.labs.some((l) => l.flag !== "normal");
      return true;
    });
    return [...filtered].sort((a, b) => {
      if (sort === "name") return a.patient.name.localeCompare(b.patient.name);
      if (sort === "recent") return new Date(b.updatedAt) - new Date(a.updatedAt);
      return (a.acuity || 3) - (b.acuity || 3);
    });
  }, [encounters, filter, sort]);

  const demoId = encounters[0]?.id || "enc-demo-1";

  return (
    <AppShell>
      <div className="mx-auto max-w-[1120px]">
        <header className="relative flex flex-wrap items-end justify-between gap-5 overflow-hidden rounded-[26px] border border-[var(--line)] bg-white px-6 py-6 shadow-[0_1px_2px_rgba(20,24,27,0.04)] sm:px-8 sm:py-7">
          <span aria-hidden="true" className="absolute inset-y-0 left-0 w-[4px] bg-[var(--green)]" />
          <div className="min-w-0">
            <div className="label-micro flex items-center gap-2 text-[var(--green)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--green)] blink" />
              Emergency department · on device
            </div>
            <h1 className="serif mt-2.5 text-[32px] leading-[1.02] text-[var(--ink)] sm:text-[40px]">
              Bedside board
            </h1>
            <p className="mt-2 max-w-[54ch] text-[13px] leading-relaxed text-[#6b6559]">
              Everything you say, scan and sign stays on this machine. Demo patients are seeded locally so the whole
              flow can be walked end to end.
            </p>
          </div>
          <NewEncounterDialog />
        </header>

        <div className="mt-7">
          <StatStrip stats={stats} />
        </div>

        <section className="mt-6 overflow-hidden rounded-[26px] border border-[var(--line)] bg-white shadow-[0_1px_2px_rgba(20,24,27,0.04)]">
          <div className="flex flex-wrap items-end justify-between gap-4 px-5 pb-4 pt-5 sm:px-6">
            <div>
              <div className="flex items-baseline gap-2">
                <h2 className="serif text-[24px] leading-tight text-[var(--ink)]">Bay list</h2>
                <span className="num rounded-full bg-[var(--green-soft)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--green)]">
                  {counts.all}
                </span>
              </div>
              <p className="label-micro mt-1 text-muted-foreground">{counts.awaiting} awaiting note</p>
            </div>
            <div className="flex items-center gap-1 rounded-full border border-[var(--line)] bg-[var(--paper)] p-1">
              {SORTS.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setSort(item.key)}
                  className={cn(
                    "rounded-full px-3 py-1.5 text-[11.5px] font-medium transition-colors",
                    sort === item.key ? "bg-white text-[var(--ink)] shadow-sm" : "text-[#7a7365] hover:text-[var(--ink)]"
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="px-5 pb-4 sm:px-6">
            <QueueFilters value={filter} counts={counts} onChange={setFilter} />
          </div>

          <div className="hidden border-y border-[var(--line)] bg-[#FCFBF7] px-5 py-2.5 sm:px-6 lg:grid lg:grid-cols-[minmax(0,1.7fr)_92px_minmax(0,1.5fr)_116px_120px_100px] lg:gap-4">
            {["Patient", "Bay", "Presenting complaint", "POC labs", "Note", "Seen"].map((h) => (
              <span key={h} className="label-micro text-[#8b8477]">
                {h}
              </span>
            ))}
          </div>

          {!ready ? (
            <div className="space-y-3 px-5 py-6 sm:px-6">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-14 animate-pulse rounded-xl bg-[var(--paper-2)]" />
              ))}
            </div>
          ) : rows.length ? (
            <div className="divide-y divide-[var(--line)]">
              {rows.map((encounter) => (
                <QueueRow key={encounter.id} encounter={encounter} />
              ))}
            </div>
          ) : (
            <div className="grid place-items-center gap-2 px-6 py-14 text-center">
              <span className="grid h-11 w-11 place-items-center rounded-full border border-[var(--line)] text-[#a8a294]">
                <FileStack className="h-4 w-4" strokeWidth={1.6} />
              </span>
              <p className="text-[14px] font-medium text-[var(--ink)]">Nothing in this filter</p>
              <p className="max-w-[38ch] text-[12.5px] leading-relaxed text-muted-foreground">
                Every patient on the board is accounted for elsewhere. Clear the filter to see the full bay list.
              </p>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] px-5 py-4 sm:px-6">
            <span className="text-[12px] text-muted-foreground">
              Showing {rows.length} of {counts.all} patients
            </span>
            <div className="flex items-center gap-3">
              <span className="label-micro text-muted-foreground">Board coverage</span>
              <span className="h-1.5 w-[140px] overflow-hidden rounded-full bg-[var(--paper-2)]">
                <span
                  className="block h-full rounded-full bg-[var(--green)] transition-all duration-500"
                  style={{ width: `${counts.all ? (rows.length / counts.all) * 100 : 0}%` }}
                />
              </span>
            </div>
          </div>
        </section>

        <section className="mt-6 grid gap-3 sm:grid-cols-3">
          {TOOLS.map((tool, i) => (
            <Link
              key={tool.title}
              to={tool.to}
              params={tool.needsEncounter ? { encounterId: demoId } : undefined}
              className="rise group rounded-2xl border border-[var(--line)] bg-white p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#cfc8b8] hover:shadow-[0_14px_30px_-26px_rgba(20,24,27,0.85)]"
              style={{
                animationDelay: `${120 + i * 60}ms`,
                borderTopWidth: 3,
                borderTopColor: tool.accent,
              }}
            >
              <div className="flex items-center justify-between">
                <span
                  className="grid h-9 w-9 place-items-center rounded-xl"
                  style={{ backgroundColor: tool.soft, color: tool.accent }}
                >
                  <tool.icon className="h-4 w-4" strokeWidth={1.8} />
                </span>
                <ArrowRight className="h-4 w-4 -translate-x-1 text-[#c3bdaf] opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" strokeWidth={1.6} />
              </div>
              <h3 className="mt-4 text-[14px] font-semibold text-[var(--ink)]">{tool.title}</h3>
              <p className="mt-1 text-[12.5px] leading-relaxed text-[#6b6559]">{tool.body}</p>
            </Link>
          ))}
        </section>

        <div className="mt-6 flex items-start gap-3 rounded-2xl bg-[var(--green-soft)] p-4">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-white/70 text-[var(--green)]">
            <Lock className="h-4 w-4" strokeWidth={1.9} />
          </span>
          <p className="text-[12.5px] leading-relaxed text-[#2f4a43]">
            No patient record is written to a server. Transcripts, strip images and generated letters live in this
            browser's local storage and disappear when the data is cleared from the privacy shield.
          </p>
        </div>
      </div>
    </AppShell>
  );
}