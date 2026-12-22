const RULES = [
  { label: "MRN", re: /\bMRN\b[:\s]*([A-Z0-9][A-Z0-9-]{3,})/gi },
  { label: "MRN", re: /\b\d{4}-\d{2}\b/g },
  { label: "DOB", re: /\b\d{4}-\d{2}-\d{2}\b/g },
  { label: "DOB", re: /\b\d{1,2}[/.-]\d{1,2}[/.-]\d{2,4}\b/g },
  { label: "DATE", re: /\b\d{1,2}\s+(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{2,4}\b/gi },
  { label: "PHONE", re: /\+?\d[\d\s()-]{8,}\d/g },
  { label: "EMAIL", re: /\b[\w.+-]+@[\w-]+\.[\w.]{2,}\b/g },
];

const TOKEN = {
  MRN: "[MRN]",
  DOB: "[DOB]",
  DATE: "[DATE]",
  PHONE: "[PHONE]",
  EMAIL: "[EMAIL]",
  NAME: "[NAME]",
};

/**
 * Local de-identification. Runs before anything is copied or downloaded;
 * the raw note itself is never mutated.
 */
export function redact(text, patient) {
  if (!text) return { text: "", hits: [] };
  let out = text;
  const hits = [];

  const name = (patient?.name || "").trim();
  const parts = name.split(/\s+/).filter((p) => p.length > 2);
  const targets = [name, ...parts];
  if (patient?.mrn) targets.push(patient.mrn);

  for (const target of targets) {
    if (!target || target.length < 3) continue;
    const escaped = target.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(`\\b${escaped}\\b`, "gi");
    if (re.test(out)) {
      out = out.replace(re, TOKEN.NAME);
      hits.push({ label: "NAME", sample: target });
    }
  }

  for (const rule of RULES) {
    out = out.replace(rule.re, (match) => {
      if (match.includes("[") && match.includes("]")) return match;
      hits.push({ label: rule.label, sample: match.trim() });
      return TOKEN[rule.label];
    });
  }

  const unique = [];
  const seen = new Set();
  for (const hit of hits) {
    const key = `${hit.label}:${hit.sample}`;
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(hit);
  }

  return { text: out, hits: unique };
}