import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { HardDrive, ShieldCheck, Trash2, Fingerprint, Mic, ScanLine } from "lucide-react";
import { toast } from "sonner";
import AppShell from "@/components/AppShell";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { readAll, subscribe, wipeAll } from "@/lib/localStore";
import { redact } from "@/lib/redact";
import { timeAgo } from "@/lib/format";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy shield — Scribe Pulse" },
      { name: "description", content: "How Scribe Pulse keeps clinical data on the device, and how to erase it." },
    ],
  }),
  component: PrivacyPage,
});

const SAMPLE_PATIENT = { name: "Amara Okonkwo", mrn: "8842-17" };
const SAMPLE_TEXT =
  "Amara Okonkwo (MRN 8842-17, DOB 12/04/1991) attended the emergency department on 22 Dec 2026. Reachable on +971 50 123 4567. Discharged on oral antibiotics with review in 48 hours.";

const PILLARS = [
  {
    icon: HardDrive,
    title: "No chart leaves the device",
    body: "Records, transcripts and strip pixels live in this browser's local storage. There is no server write anywhere in the flow.",
  },
  {
    icon: Fingerprint,
    title: "Identifiers stripped on export",
    body: "Every copy and download runs through the local de-identifier first: names, MRNs, dates and contact details are replaced.",
  },
  {
    icon: Trash2,
    title: "One tap to erase",
    body: "Clearing the store removes every encounter, note, reading and generated document. Nothing is recoverable afterwards.",
  },
];

function PrivacyPage() {
  const [encounters, setEncounters] = useState([]);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setEncounters(readAll());
    setReady(true);
    return subscribe(setEncounters);
  }, []);

  const { text: maskedText } = redact(SAMPLE_TEXT, SAMPLE_PATIENT);

  function erase() {
    wipeAll();
    setEncounters([]);
    setOpen(false);
    toast.success("Local store erased");
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-[1120px]">
        <header>
          <div className="label-micro flex items-center gap-2 text-[var(--green)]">
            <ShieldCheck className="h-3.5 w-3.5" /> Privacy shield
          </div>
          <h1 className="serif mt-3 text-[34px] leading-[1.05] text-[var(--ink)] sm:text-[42px]">
            The chart stays on the cart
          </h1>
          <p className="mt-2 max-w-[58ch] text-[13.5px] leading-relaxed text-[#6b6559]">
            Scribe Pulse is built for the bedside, not for a server. Capture, measurement and paperwork all happen in this
            browser tab.
          </p>
        </header>

        <section className="mt-7 grid gap-3 sm:grid-cols-3">
          {PILLARS.map((pillar, i) => (
            <div
              key={pillar.title}
              className="rise rounded-2xl border border-[var(--line)] bg-white p-5"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--green-soft)] text-[var(--green)]">
                <pillar.icon className="h-4 w-4" strokeWidth={1.8} />
              </span>
              <h2 className="mt-4 text-[14px] font-semibold text-[var(--ink)]">{pillar.title}</h2>
              <p className="mt-1 text-[12.5px] leading-relaxed text-[#6b6559]">{pillar.body}</p>
            </div>
          ))}
        </section>

        <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_1fr]">
          <section className="rounded-2xl border border-[var(--line)] bg-white p-5">
            <h2 className="text-[14px] font-semibold text-[var(--ink)]">De-identification preview</h2>
            <p className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">
              The same function runs on every copy and download. The stored note is never modified.
            </p>
            <div className="mt-3 rounded-xl bg-[var(--paper)] p-3">
              <div className="label-micro text-[#8b8477]">Before</div>
              <p className="mt-1 text-[11.5px] leading-relaxed text-[#6b6559]">{SAMPLE_TEXT}</p>
            </div>
            <div className="mt-2 rounded-xl bg-[#e3f1ed] p-3">
              <div className="label-micro text-[var(--green)]">After export</div>
              <p className="mt-1 font-mono text-[11px] leading-relaxed text-[#0b3d33]">{maskedText}</p>
            </div>
          </section>

          <section className="rounded-2xl border border-[var(--line)] bg-white p-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-[14px] font-semibold text-[var(--ink)]">Local store</h2>
                <p className="mt-0.5 text-[11.5px] text-muted-foreground">
                  {ready ? `${encounters.length} encounters on this device` : "Reading local storage…"}
                </p>
              </div>
              <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#a8231b]/30 px-3 py-1.5 text-[11.5px] font-medium text-[var(--red)] transition-colors hover:bg-[var(--red-soft)]"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Erase all
                  </button>
                </DialogTrigger>
                <DialogContent className="max-w-[440px] rounded-[22px] border-[var(--line)] bg-[var(--paper)]">
                  <DialogHeader>
                    <DialogTitle className="serif text-[21px] font-medium">Erase the local store?</DialogTitle>
                    <DialogDescription className="text-[12.5px] leading-relaxed text-[#6b6559]">
                      Every encounter, transcript, strip reading and generated document is deleted from this browser.
                      The demo patients are restored on the next visit.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setOpen(false)}
                      className="flex-1 rounded-full border border-[var(--line)] bg-white py-2.5 text-[12.5px] font-medium text-[#5b564c]"
                    >
                      Keep data
                    </button>
                    <button
                      type="button"
                      onClick={erase}
                      className="flex-1 rounded-full bg-[var(--red)] py-2.5 text-[12.5px] font-semibold text-white"
                    >
                      Erase everything
                    </button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <ul className="mt-3 divide-y divide-[var(--line)]">
              {encounters.length ? (
                encounters.slice(0, 6).map((item) => (
                  <li key={item.id} className="flex items-center gap-3 py-2.5">
                    <span className="grid h-7 w-7 place-items-center rounded-lg bg-[var(--paper-2)] text-[#a8a294]">
                      <HardDrive className="h-3.5 w-3.5" strokeWidth={1.8} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[12.5px] font-medium text-[var(--ink)]">{item.patient.name}</div>
                      <div className="num text-[10.5px] text-muted-foreground">
                        {item.labs.length} readings · {item.soap.s || item.soap.o ? "note written" : "no note"} ·{" "}
                        {timeAgo(item.updatedAt)}
                      </div>
                    </div>
                  </li>
                ))
              ) : (
                <li className="py-6 text-center text-[12px] text-muted-foreground">Nothing stored on this device.</li>
              )}
            </ul>

            <div className="mt-4 space-y-2 border-t border-[var(--line)] pt-4">
              <div className="flex items-center gap-2 text-[11.5px] text-[#6b6559]">
                <Mic className="h-3.5 w-3.5 text-[var(--green)]" /> Speech engine: this browser's recogniser, behind a
                single swappable seam
              </div>
              <div className="flex items-center gap-2 text-[11.5px] text-[#6b6559]">
                <ScanLine className="h-3.5 w-3.5 text-[var(--green)]" /> Strip analysis: canvas pixel intensity, no
                upload
              </div>
            </div>
          </section>
        </div>
      </div>
    </AppShell>
  );
}