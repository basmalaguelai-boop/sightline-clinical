const KEY = "sightline.encounters.v1";
const EVENT = "sightline:changed";

function parse(raw, fallback) {
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function readAll() {
  if (typeof window === "undefined") return [];
  const list = parse(window.localStorage.getItem(KEY), null);
  return Array.isArray(list) ? list : [];
}

function writeAll(list) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(list));
  window.dispatchEvent(new Event(EVENT));
}

export function subscribe(fn) {
  if (typeof window === "undefined") return () => {};
  const handler = () => fn(readAll());
  window.addEventListener(EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}

export function getEncounter(id) {
  return readAll().find((e) => e.id === id) || null;
}

export function saveEncounter(id, patch) {
  const list = readAll();
  const index = list.findIndex((e) => e.id === id);
  const now = new Date().toISOString();
  if (index === -1) return null;
  list[index] = { ...list[index], ...patch, updatedAt: now };
  writeAll(list);
  return list[index];
}

export function createEncounter(patient) {
  const now = new Date().toISOString();
  const encounter = {
    id: `enc-${Math.random().toString(36).slice(2, 9)}`,
    patient: {
      name: patient.name || "Unnamed patient",
      mrn: patient.mrn || "—",
      dob: patient.dob || "",
      sex: patient.sex || "",
      age: patient.age || "",
      allergies: patient.allergies || "None known",
    },
    location: { ward: patient.ward || "Majors", bed: patient.bed || "" },
    acuity: Number(patient.acuity) || 3,
    complaint: patient.complaint || "",
    status: "awaiting",
    transcript: "",
    soap: { s: "", o: "", a: "", p: "" },
    vitals: {},
    labs: [],
    createdAt: now,
    updatedAt: now,
    demo: false,
  };
  writeAll([encounter, ...readAll()]);
  return encounter;
}

export function removeEncounter(id) {
  writeAll(readAll().filter((e) => e.id !== id));
}

export function wipeAll() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(KEY);
  window.localStorage.removeItem("sightline.audit.v1");
  window.dispatchEvent(new Event(EVENT));
}

export function ensureSeeded() {
  if (typeof window === "undefined") return [];
  if (window.localStorage.getItem(KEY)) return readAll();
  writeAll(seed());
  return readAll();
}

const minsAgo = (m) => new Date(Date.now() - m * 60000).toISOString();

function seed() {
  return [
    {
      id: "enc-demo-1",
      patient: {
        name: "Amara Okonkwo",
        mrn: "8842-17",
        dob: "1991-04-12",
        sex: "F",
        age: "34",
        allergies: "Penicillin (rash)",
      },
      location: { ward: "Majors", bed: "4" },
      acuity: 2,
      complaint: "Fever and productive cough × 3 days",
      status: "ready",
      transcript:
        "Subjective: thirty-four year old woman, three days of fever and a productive cough with green sputum. She reports right-sided pleuritic chest pain when she takes a deep breath, and feels short of breath climbing stairs. No haemoptysis. Objective: temperature thirty-eight point six, heart rate one hundred and four, blood pressure one hundred eighteen over seventy-four, saturations ninety-three percent on room air, respiratory rate twenty-two. Chest exam shows crackles at the right base with dullness to percussion. Assessment: community-acquired pneumonia, right lower lobe, CURB-65 of one. Plan: start ceftriaxone one gram IV daily and azithromycin five hundred milligrams daily. Order a chest radiograph. Repeat haemoglobin at the bedside. Reassess in twenty-four hours and plan discharge tomorrow.",
      soap: {
        s: "34-year-old woman with 3 days of fever and a productive cough with green sputum. Reports right-sided pleuritic chest pain on deep inspiration and exertional dyspnoea. Denies haemoptysis.",
        o: "T 38.6 °C · HR 104 · BP 118/74 · SpO₂ 93% on room air · RR 22. Crackles at the right base with dullness to percussion.",
        a: "Community-acquired pneumonia, right lower lobe. CURB-65 = 1.",
        p: "Ceftriaxone 1 g IV daily plus azithromycin 500 mg daily. Chest radiograph. Repeat bedside haemoglobin. Reassess in 24 h, plan discharge tomorrow.",
      },
      vitals: { temp: "38.6", hr: "104", bp: "118/74", spo2: "93", rr: "22" },
      labs: [
        {
          id: "lab-1a",
          assay: "hemoglobin",
          label: "Haemoglobin",
          value: 9.4,
          unit: "g/dL",
          flag: "low",
          confidence: 0.93,
          intensity: 0.62,
          capturedAt: minsAgo(14),
        },
        {
          id: "lab-1b",
          assay: "crp",
          label: "C-reactive protein",
          value: 84,
          unit: "mg/L",
          flag: "high",
          confidence: 0.88,
          intensity: 0.71,
          capturedAt: minsAgo(12),
        },
      ],
      createdAt: minsAgo(52),
      updatedAt: minsAgo(11),
      demo: true,
    },
    {
      id: "enc-demo-2",
      patient: {
        name: "Daniel Reyes",
        mrn: "2207-33",
        dob: "1964-09-02",
        sex: "M",
        age: "61",
        allergies: "None known",
      },
      location: { ward: "Resus", bed: "1" },
      acuity: 2,
      complaint: "Dyspnoea and bilateral ankle swelling",
      status: "awaiting",
      transcript:
        "Subjective: sixty-one year old man, two weeks of worsening breathlessness, now unable to climb one flight of stairs. Bilateral ankle swelling, worse in the evening. Sleeping on three pillows. Objective: temperature thirty-six point eight, heart rate ninety-six, blood pressure one hundred forty-two over eighty-eight, saturations ninety-one percent, respiratory rate twenty-four. Bibasal crepitations, raised JVP, pitting oedema to mid-shin. Assessment: decompensated heart failure, likely fluid overload. Plan: intravenous furosemide forty milligrams, daily weights, fluid restriction one point five litres, echocardiogram in the morning.",
      soap: { s: "", o: "", a: "", p: "" },
      vitals: {},
      labs: [],
      createdAt: minsAgo(26),
      updatedAt: minsAgo(26),
      demo: true,
    },
    {
      id: "enc-demo-3",
      patient: {
        name: "Mei-Lin Chow",
        mrn: "5519-08",
        dob: "1997-01-27",
        sex: "F",
        age: "28",
        allergies: "None known",
      },
      location: { ward: "Majors", bed: "7" },
      acuity: 3,
      complaint: "Right lower quadrant pain, 18 hours",
      status: "drafting",
      transcript:
        "Subjective: twenty-eight year old woman, eighteen hours of right lower quadrant pain that started around the umbilicus and migrated. Nausea and one episode of vomiting. No diarrhoea. Objective: temperature thirty-seven point nine, heart rate one hundred and two, blood pressure one hundred and ten over sixty-eight. Rebound tenderness and guarding at McBurney's point. Assessment: suspected acute appendicitis. Plan: nil by mouth, surgical review, bedside CRP and white cell count, analgesia.",
      soap: {
        s: "28-year-old woman with 18 h of periumbilical pain migrating to the right iliac fossa. Nausea, one episode of vomiting, no diarrhoea.",
        o: "T 37.9 °C · HR 102 · BP 110/68. Rebound tenderness and guarding at McBurney's point.",
        a: "Suspected acute appendicitis.",
        p: "",
      },
      vitals: { temp: "37.9", hr: "102", bp: "110/68", spo2: "98", rr: "18" },
      labs: [
        {
          id: "lab-3a",
          assay: "crp",
          label: "C-reactive protein",
          value: 148,
          unit: "mg/L",
          flag: "high",
          confidence: 0.9,
          intensity: 0.79,
          capturedAt: minsAgo(38),
        },
      ],
      createdAt: minsAgo(74),
      updatedAt: minsAgo(38),
      demo: true,
    },
    {
      id: "enc-demo-4",
      patient: {
        name: "Tomas Halvorsen",
        mrn: "1130-62",
        dob: "1951-11-08",
        sex: "M",
        age: "74",
        allergies: "Codeine (nausea)",
      },
      location: { ward: "Fast track", bed: "2" },
      acuity: 4,
      complaint: "Post-operative day 2, wound review",
      status: "awaiting",
      transcript: "",
      soap: { s: "", o: "", a: "", p: "" },
      vitals: {},
      labs: [],
      createdAt: minsAgo(120),
      updatedAt: minsAgo(120),
      demo: true,
    },
    {
      id: "enc-demo-5",
      patient: {
        name: "Priya Raman",
        mrn: "9931-24",
        dob: "1980-06-15",
        sex: "F",
        age: "45",
        allergies: "None known",
      },
      location: { ward: "Majors", bed: "5" },
      acuity: 4,
      complaint: "Headache with photophobia",
      status: "ready",
      transcript:
        "Subjective: forty-five year old woman, two days of severe frontal headache with photophobia and neck stiffness. No rash, no fever. Objective: temperature thirty-seven point two, heart rate eighty-eight, blood pressure one hundred twenty-six over seventy-eight. Photophobia on testing, neck supple, no focal neurology. Assessment: migraine with meningism, low suspicion for meningitis. Plan: analgesia, dark quiet room, bedside CRP to exclude bacterial cause, review in two hours, safety-net advice given.",
      soap: {
        s: "45-year-old woman with 2 days of severe frontal headache, photophobia and neck stiffness. No rash, no fever.",
        o: "T 37.2 °C · HR 88 · BP 126/78. Photophobia on testing, neck supple, no focal neurology.",
        a: "Migraine with meningism. Low suspicion for bacterial meningitis.",
        p: "Analgesia and a dark, quiet room. Bedside CRP. Review in 2 h, safety-net advice given.",
      },
      vitals: { temp: "37.2", hr: "88", bp: "126/78", spo2: "99", rr: "16" },
      labs: [
        {
          id: "lab-5a",
          assay: "crp",
          label: "C-reactive protein",
          value: 4,
          unit: "mg/L",
          flag: "normal",
          confidence: 0.95,
          intensity: 0.11,
          capturedAt: minsAgo(64),
        },
      ],
      createdAt: minsAgo(140),
      updatedAt: minsAgo(64),
      demo: true,
    },
  ];
}