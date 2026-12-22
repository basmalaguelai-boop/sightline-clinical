import { useEffect, useState } from "react";
import { Save, Check } from "lucide-react";

const SECTIONS = [
  { key: "s", letter: "S", title: "Subjective", hint: "What the patient reports" },
  { key: "o", letter: "O", title: "Objective", hint: "Exam findings and vitals" },
  { key: "a", letter: "A", title: "Assessment", hint: "Working diagnosis" },
  { key: "p", letter: "P", title: "Plan", hint: "Treatment and disposition" },
];

export default function SoapEditor({ encounter, onSave }) {
  const [draft, setDraft] = useState(encounter.soap || { s: "", o: "", a: "", p: "" });
  const [saved, setSaved] = useState(false);
  const savedKey = JSON.stringify(encounter.soap || {});

  // Only re-sync when the stored note actually changes, so typing elsewhere
  // on the page never discards an unsaved edit.
  useEffect(() => {
    setDraft(JSON.parse(savedKey));
  }, [savedKey]);

  const dirty = SECTIONS.some((s) => (draft[s.key] || "") !== (encounter.soap?.[s.key] || ""));

  function commit() {
    if (!dirty) return;
    onSave({ soap: draft });
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  }

  return (
    <div className="space-y-3">
      {SECTIONS.map((section) => (
        <div key={section.key} className="rounded-2xl border border-[var(--line)] bg-white p-4 sm:p-5">
          <div className="mb-2 flex items-baseline gap-2">
            <span className="grid h-6 w-6 place-items-center rounded-md bg-[var(--green-soft)] text-[11px] font-semibold text-[var(--green)]">
              {section.letter}
            </span>
            <h3 className="text-[13.5px] font-semibold text-[var(--ink)]">{section.title}</h3>
            <span className="text-[11px] text-muted-foreground">{section.hint}</span>
          </div>
          <textarea
            value={draft[section.key] || ""}
            onChange={(e) => setDraft((d) => ({ ...d, [section.key]: e.target.value }))}
            onBlur={commit}
            rows={draft[section.key] ? 3 : 2}
            placeholder={`Nothing captured for ${section.title.toLowerCase()} yet.`}
            className="w-full resize-y rounded-xl border border-transparent bg-[var(--paper)] px-3.5 py-3 text-[13.5px] leading-relaxed text-[var(--ink)] outline-none transition-colors placeholder:text-[#b7b1a3] focus:border-[var(--green)] focus:bg-white"
          />
        </div>
      ))}

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={commit}
          disabled={!dirty}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--ink)] px-4 py-2 text-[12.5px] font-semibold text-white transition-opacity disabled:opacity-30"
        >
          <Save className="h-3.5 w-3.5" strokeWidth={2} />
          Save note
        </button>
        {saved && (
          <span className="flex items-center gap-1.5 text-[11.5px] text-[var(--green)]">
            <Check className="h-3.5 w-3.5" /> Saved to this device
          </span>
        )}
      </div>
    </div>
  );
}