import { Link, useLocation } from "@tanstack/react-router";
import { LayoutGrid, ShieldCheck, Lock } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/", label: "Ward round", icon: LayoutGrid, exact: true },
  { to: "/privacy", label: "Privacy shield", icon: ShieldCheck, exact: false },
];

function Mark() {
  return (
    <span className="relative grid h-9 w-9 place-items-center rounded-[11px] bg-[var(--green)] text-white shadow-[0_6px_16px_-10px_rgba(14,110,92,0.9)]">
      <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="6.4" stroke="currentColor" strokeWidth="1.5" />
        <path d="M12 2.4v3.1M12 18.5v3.1M2.4 12h3.1M18.5 12h3.1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="12" cy="12" r="1.7" fill="currentColor" />
      </svg>
    </span>
  );
}

export default function AppShell({ children }) {
  const pathname = useLocation().pathname;
  const isActive = (item) => (item.exact ? pathname === item.to : pathname.startsWith(item.to));

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto flex w-full max-w-[1400px]">
        <aside className="sticky top-0 hidden h-screen w-[248px] shrink-0 flex-col border-r border-[var(--line)] bg-white/70 px-5 py-7 backdrop-blur lg:flex">
          <Link to="/" className="flex items-center gap-3">
            <Mark />
            <span className="leading-tight">
              <span className="serif block text-[19px] font-medium text-[var(--ink)]">Scribe Pulse</span>
              <span className="label-micro block text-muted-foreground">Bedside OS</span>
            </span>
          </Link>

          <nav className="mt-9 flex flex-col gap-1">
            {NAV.map((item) => {
              const active = isActive(item);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn(
                    "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-medium transition-colors",
                    active
                      ? "bg-[var(--green-soft)] text-[var(--green)]"
                      : "text-[#5b564c] hover:bg-[var(--paper-2)] hover:text-[var(--ink)]"
                  )}
                >
                  <item.icon className="h-4 w-4" strokeWidth={1.8} />
                  {item.label}
                  {active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[var(--green)]" />}
                </Link>
              );
            })}
          </nav>

          <div className="mt-auto rounded-2xl border border-[var(--line)] bg-[var(--paper)] p-4">
            <div className="flex items-center gap-2 text-[var(--green)]">
              <Lock className="h-3.5 w-3.5" strokeWidth={2} />
              <span className="label-micro">On device</span>
            </div>
            <p className="mt-2 text-[12.5px] leading-relaxed text-[#6b6559]">
              Notes, transcripts and strip readings are stored in this browser only. Nothing is uploaded.
            </p>
            <div className="mt-3 flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--green)] blink" />
              PHI egress blocked
            </div>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-[var(--line)] bg-background/85 px-5 py-3 backdrop-blur lg:hidden">
            <Link to="/" className="flex items-center gap-2.5">
              <Mark />
              <span className="serif text-[17px] font-medium">Scribe Pulse</span>
            </Link>
            <nav className="flex items-center gap-1">
              {NAV.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn(
                    "rounded-full px-3 py-1.5 text-[12.5px] font-medium transition-colors",
                    isActive(item)
                      ? "bg-[var(--green-soft)] text-[var(--green)]"
                      : "text-[#5b564c]"
                  )}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </header>

          <main className="px-5 pb-20 pt-6 sm:px-8 lg:px-11 lg:pb-14 lg:pt-10">{children}</main>
        </div>
      </div>
    </div>
  );
}