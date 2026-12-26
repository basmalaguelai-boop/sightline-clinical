/**
 * Local diagnostic support.
 * Runs entirely in the browser: the note, vitals and bedside results never leave the device.
 * These are ranked suggestions with the evidence behind them, never a diagnosis.
 */

function has(text, re) {
  return re.test(text);
}

function num(value) {
  const n = parseFloat(String(value ?? "").replace(/[^\d.]/g, ""));
  return Number.isFinite(n) ? n : NaN;
}

const fever = (c) => c.vitals.temp >= 38;
const tachy = (c) => c.vitals.hr >= 100;
const hypoxic = (c) => c.vitals.spo2 > 0 && c.vitals.spo2 < 95;
const tachypnoeic = (c) => c.vitals.rr >= 22;

const RULES = [
  {
    name: "Community-acquired pneumonia",
    next: "chest radiograph, CURB-65, and antibiotics once the film and severity support it.",
    signals: [
      { w: 2, ev: (c) => has(c.text, /\bcough\b/) && "Cough in the presenting history" },
      { w: 2, ev: (c) => has(c.text, /sputum|productive/) && "Productive sputum" },
      { w: 2, ev: (c) => has(c.text, /pleuritic/) && "Pleuritic chest pain" },
      {
        w: 3,
        ev: (c) =>
          has(c.text, /crackles|crepitations|dullness|consolidat/) &&
          "Focal crackles or dullness on chest examination",
      },
      { w: 2, ev: (c) => fever(c) && `Temperature ${c.vitals.temp} °C` },
      { w: 2, ev: (c) => hypoxic(c) && `SpO₂ ${c.vitals.spo2}% — below the expected range` },
      { w: 1, ev: (c) => c.labs.crp?.flag === "high" && `CRP ${c.labs.crp.value} ${c.labs.crp.unit} — raised` },
      { w: 3, ev: (c) => has(c.text, /pneumonia/) && "Pneumonia already named in the note" },
    ],
  },
  {
    name: "Acute coronary syndrome",
    cannotMiss: true,
    next: "12-lead ECG within ten minutes, high-sensitivity troponin, and continuous monitoring.",
    signals: [
      {
        w: 3,
        ev: (c) => has(c.text, /chest pain|chest tightness|pressure in the chest/) && "Chest pain or pressure",
      },
      { w: 2, ev: (c) => has(c.text, /radiat|left arm|jaw/) && "Pain radiating to the arm or jaw" },
      { w: 2, ev: (c) => has(c.text, /sweat|diaphor|clammy/) && "Diaphoresis or clamminess" },
      { w: 1, ev: (c) => has(c.text, /nausea/) && "Associated nausea" },
      { w: 2, ev: (c) => has(c.text, /central|crushing/) && "Central, crushing quality" },
    ],
  },
  {
    name: "Decompensated heart failure",
    next: "natriuretic peptide, ECG and a chest film; consider diuresis if overload is confirmed.",
    signals: [
      { w: 2, ev: (c) => has(c.text, /orthopnoea|three pillows|pillow/) && "Orthopnoea" },
      { w: 2, ev: (c) => has(c.text, /ankle swelling|oedema|edema/) && "Peripheral oedema" },
      {
        w: 3,
        ev: (c) => has(c.text, /crepitations|bibasal|raised jvp|crackles/) && "Bibasal crepitations or raised JVP",
      },
      { w: 2, ev: (c) => has(c.text, /breathless|dyspnoea|short of breath/) && "Progressive breathlessness" },
      { w: 2, ev: (c) => hypoxic(c) && `SpO₂ ${c.vitals.spo2}%` },
      { w: 3, ev: (c) => has(c.text, /heart failure|fluid overload/) && "Heart failure already named in the note" },
    ],
  },
  {
    name: "Sepsis from a respiratory or abdominal source",
    cannotMiss: true,
    next: "lactate, blood cultures and hourly urine output; apply the sepsis pathway if criteria are met.",
    signals: [
      { w: 2, ev: (c) => fever(c) && `Temperature ${c.vitals.temp} °C` },
      { w: 2, ev: (c) => tachy(c) && `Heart rate ${c.vitals.hr} bpm` },
      { w: 2, ev: (c) => tachypnoeic(c) && `Respiratory rate ${c.vitals.rr} /min` },
      { w: 3, ev: (c) => c.vitals.sbp > 0 && c.vitals.sbp < 100 && `Systolic pressure ${c.vitals.sbp} mmHg` },
      { w: 2, ev: (c) => c.labs.crp?.flag === "high" && `CRP ${c.labs.crp.value} ${c.labs.crp.unit}` },
      {
        w: 3,
        ev: (c) => c.labs.lactate?.value >= 2 && `Lactate ${c.labs.lactate.value} mmol/L — raised`,
      },
      { w: 2, ev: (c) => has(c.text, /sepsis|septic|rigors/) && "Sepsis already considered in the note" },
    ],
  },
  {
    name: "Pulmonary embolism",
    cannotMiss: true,
    next: "Wells score and D-dimer, or CT pulmonary angiography if the pre-test probability is high.",
    signals: [
      { w: 2, ev: (c) => has(c.text, /pleuritic/) && "Pleuritic chest pain" },
      { w: 2, ev: (c) => has(c.text, /short of breath|dyspnoea|breathless/) && "Acute breathlessness" },
      { w: 2, ev: (c) => tachy(c) && `Heart rate ${c.vitals.hr} bpm` },
      { w: 2, ev: (c) => hypoxic(c) && `SpO₂ ${c.vitals.spo2}%` },
      {
        w: 2,
        ev: (c) =>
          has(c.text, /leg swelling|calf|immobil|post-?operative|surgery/) && "Immobilisation, surgery or leg swelling",
      },
    ],
  },
  {
    name: "Acute appendicitis",
    next: "surgical review, white cell count and CRP, and imaging if the picture is equivocal.",
    signals: [
      {
        w: 3,
        ev: (c) =>
          has(c.text, /right lower quadrant|right iliac fossa|rlq|mcburney/) && "Pain localised to the right iliac fossa",
      },
      { w: 2, ev: (c) => has(c.text, /migrat/) && "Pain migrating from the umbilicus" },
      { w: 3, ev: (c) => has(c.text, /rebound|guarding|periton/) && "Rebound tenderness or guarding" },
      { w: 1, ev: (c) => has(c.text, /nausea|vomit/) && "Nausea or vomiting" },
      { w: 1, ev: (c) => fever(c) && `Temperature ${c.vitals.temp} °C` },
      { w: 2, ev: (c) => c.labs.crp?.flag === "high" && `CRP ${c.labs.crp.value} ${c.labs.crp.unit} — raised` },
      { w: 3, ev: (c) => has(c.text, /appendicitis/) && "Appendicitis already named in the note" },
    ],
  },
  {
    name: "Urinary tract infection or pyelonephritis",
    next: "urinalysis and culture, and image the renal tract if there is obstruction or sepsis.",
    signals: [
      { w: 3, ev: (c) => has(c.text, /dysuria|burning when passing|urinary/) && "Urinary symptoms" },
      { w: 3, ev: (c) => has(c.text, /flank pain|loin pain|renal angle/) && "Flank or loin pain" },
      { w: 2, ev: (c) => has(c.text, /rigors|shiver/) && "Rigors" },
      { w: 1, ev: (c) => fever(c) && `Temperature ${c.vitals.temp} °C` },
      { w: 1, ev: (c) => has(c.text, /confusion|off legs/) && "Confusion or reduced mobility" },
    ],
  },
  {
    name: "Bacterial meningitis",
    cannotMiss: true,
    next: "senior review and blood cultures; lumbar puncture if safe — antibiotics must not wait for it.",
    signals: [
      { w: 2, ev: (c) => has(c.text, /headache/) && "Headache" },
      { w: 2, ev: (c) => has(c.text, /photophobia|light hurts|light sensitive/) && "Photophobia" },
      { w: 2, ev: (c) => has(c.text, /neck stiffness|neck stiff|meningism/) && "Neck stiffness" },
      { w: 2, ev: (c) => has(c.text, /non-blanching|petechi|purpur/) && "Non-blanching rash" },
      { w: 2, ev: (c) => fever(c) && `Temperature ${c.vitals.temp} °C` },
      { w: 1, ev: (c) => has(c.text, /meningitis/) && "Meningitis already considered in the note" },
    ],
  },
  {
    name: "Migraine",
    next: "analgesia and a dark, quiet space, then reassess and safety-net before discharge.",
    signals: [
      { w: 3, ev: (c) => has(c.text, /migraine/) && "Migraine already named in the note" },
      { w: 2, ev: (c) => has(c.text, /headache/) && "Headache" },
      { w: 2, ev: (c) => has(c.text, /photophobia|light hurts|light sensitive/) && "Photophobia" },
      { w: 1, ev: (c) => has(c.text, /nausea|vomit/) && "Nausea or vomiting" },
      { w: 2, ev: (c) => has(c.text, /no fever|afebrile/) && "No fever reported" },
      { w: 2, ev: (c) => c.labs.crp?.flag === "normal" && `CRP ${c.labs.crp.value} ${c.labs.crp.unit} — normal` },
      { w: 1, ev: (c) => has(c.text, /no focal|neurolog\w* (normal|intact)/) && "Normal neurological examination" },
    ],
  },
  {
    name: "Wound or skin infection",
    next: "inspect and mark the margins, culture any discharge, and review tetanus status.",
    signals: [
      { w: 3, ev: (c) => has(c.text, /wound|incision|surgical site/) && "Recent wound or incision" },
      { w: 2, ev: (c) => has(c.text, /erythema|redness|cellulitis/) && "Erythema around the site" },
      { w: 2, ev: (c) => has(c.text, /discharge|pus|purulent|ooz/) && "Discharge from the wound" },
      { w: 1, ev: (c) => fever(c) && `Temperature ${c.vitals.temp} °C` },
      { w: 2, ev: (c) => c.labs.crp?.flag === "high" && `CRP ${c.labs.crp.value} ${c.labs.crp.unit} — raised` },
    ],
  },
  {
    name: "Viral upper respiratory infection",
    next: "supportive care and safety-netting; antibiotics are not indicated without a bacterial focus.",
    signals: [
      { w: 2, ev: (c) => has(c.text, /sore throat|pharyng/) && "Sore throat" },
      { w: 2, ev: (c) => has(c.text, /runny nose|coryza|congestion/) && "Coryzal symptoms" },
      { w: 1, ev: (c) => has(c.text, /\bcough\b/) && "Cough" },
      { w: 1, ev: (c) => has(c.text, /myalgia|aches|fatigue|tired/) && "Myalgia or fatigue" },
      { w: 2, ev: (c) => c.labs.crp?.flag === "normal" && `CRP ${c.labs.crp.value} ${c.labs.crp.unit} — normal` },
      { w: 1, ev: (c) => fever(c) && `Temperature ${c.vitals.temp} °C` },
    ],
  },
];

export function buildContext(encounter) {
  const soap = encounter.soap || {};
  const text = [encounter.complaint, soap.s, soap.o, soap.a, soap.p, encounter.transcript]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  const v = encounter.vitals || {};
  const [sbp, dbp] = String(v.bp || "").split("/");
  const labs = {};
  (encounter.labs || []).forEach((lab) => {
    labs[lab.assay] = { value: Number(lab.value), unit: lab.unit, label: lab.label, flag: lab.flag };
  });

  return {
    text,
    vitals: { temp: num(v.temp), hr: num(v.hr), rr: num(v.rr), spo2: num(v.spo2), sbp: num(sbp), dbp: num(dbp) },
    labs,
  };
}

function confidenceFor(ratio, score) {
  if (ratio >= 0.6 && score >= 9) return "Strong support";
  if (ratio >= 0.45 && score >= 5) return "Moderate support";
  return "Weak support";
}

export function suggestDiagnoses(encounter, limit = 4) {
  const ctx = buildContext(encounter);

  return RULES.map((rule) => {
    const evidence = [];
    let score = 0;
    let total = 0;

    for (const signal of rule.signals) {
      total += signal.w;
      const finding = signal.ev(ctx);
      if (finding) {
        score += signal.w;
        evidence.push(finding);
      }
    }

    const ratio = total ? score / total : 0;
    return { name: rule.name, next: rule.next, cannotMiss: Boolean(rule.cannotMiss), evidence, ratio, score };
  })
    .filter((item) => item.score >= 3)
    .sort((a, b) => b.ratio - a.ratio || b.score - a.score)
    .slice(0, limit)
    .map((item) => ({ ...item, confidence: confidenceFor(item.ratio, item.score) }));
}