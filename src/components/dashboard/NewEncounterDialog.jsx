import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createEncounter } from "@/lib/localStore";
import { ageFromDob } from "@/lib/format";

const FIELD =
  "mt-1.5 h-10 rounded-xl border-[var(--line)] bg-white text-[13.5px] placeholder:text-[#a8a294] focus-visible:ring-[var(--green)]";

export default function NewEncounterDialog() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    mrn: "",
    dob: "",
    ward: "Majors",
    bed: "",
    acuity: "3",
    complaint: "",
  });

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  function submit(e) {
    e.preventDefault();
    if (!form.name.trim()) return;
    const encounter = createEncounter({
      ...form,
      age: ageFromDob(form.dob),
      sex: "",
      acuity: Number(form.acuity),
    });
    setOpen(false);
    setForm({ name: "", mrn: "", dob: "", ward: "Majors", bed: "", acuity: "3", complaint: "" });
    navigate({ to: "/encounter/$encounterId/dictation", params: { encounterId: encounter.id } });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          type="button"
          className="beam inline-flex items-center gap-2 rounded-full bg-[var(--green)] px-5 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#0b5b4c]"
        >
          <span className="beam-track" aria-hidden="true">
            <span className="beam-dot" />
          </span>
          <Plus className="h-4 w-4" strokeWidth={2.2} />
          New encounter
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-[520px] rounded-[22px] border-[var(--line)] bg-[var(--paper)]">
        <DialogHeader>
          <DialogTitle className="serif text-[22px] font-medium">New bedside encounter</DialogTitle>
          <DialogDescription className="text-[13px] text-[#6b6559]">
            Details stay in this browser. Only what you type here is used on the paperwork.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="mt-2 grid gap-3.5">
          <div>
            <Label className="label-micro text-muted-foreground">Patient name</Label>
            <Input className={FIELD} value={form.name} onChange={set("name")} placeholder="e.g. Amara Okonkwo" autoFocus />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="label-micro text-muted-foreground">MRN</Label>
              <Input className={`${FIELD} num`} value={form.mrn} onChange={set("mrn")} placeholder="0000-00" />
            </div>
            <div>
              <Label className="label-micro text-muted-foreground">Date of birth</Label>
              <Input className={FIELD} type="date" value={form.dob} onChange={set("dob")} />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-1">
              <Label className="label-micro text-muted-foreground">Area</Label>
              <select
                value={form.ward}
                onChange={set("ward")}
                className="mt-1.5 h-10 w-full rounded-xl border border-[var(--line)] bg-white px-3 text-[13.5px] outline-none focus:border-[var(--green)]"
              >
                <option>Resus</option>
                <option>Majors</option>
                <option>Fast track</option>
                <option>Paeds</option>
              </select>
            </div>
            <div>
              <Label className="label-micro text-muted-foreground">Bay</Label>
              <Input className={`${FIELD} num`} value={form.bed} onChange={set("bed")} placeholder="4" />
            </div>
            <div>
              <Label className="label-micro text-muted-foreground">ESI</Label>
              <select
                value={form.acuity}
                onChange={set("acuity")}
                className="mt-1.5 h-10 w-full rounded-xl border border-[var(--line)] bg-white px-3 text-[13.5px] outline-none focus:border-[var(--green)]"
              >
                <option value="1">1 · Resus</option>
                <option value="2">2 · Emergent</option>
                <option value="3">3 · Urgent</option>
                <option value="4">4 · Less urgent</option>
                <option value="5">5 · Non-urgent</option>
              </select>
            </div>
          </div>
          <div>
            <Label className="label-micro text-muted-foreground">Presenting complaint</Label>
            <Input
              className={FIELD}
              value={form.complaint}
              onChange={set("complaint")}
              placeholder="e.g. Central chest pain, 40 minutes"
            />
          </div>
          <button
            type="submit"
            className="mt-1 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[var(--ink)] text-[13.5px] font-semibold text-white transition-opacity hover:opacity-90"
          >
            Start encounter
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}