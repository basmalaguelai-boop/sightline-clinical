const ONES = {
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9,
  ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16,
  seventeen: 17, eighteen: 18, nineteen: 19,
};
const TENS = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };

/** Turns dictated numbers ("thirty-eight point six", "one hundred and four") into digits. */
export function wordsToNumbers(input) {
  const tokens = String(input || "").replace(/-/g, " ").split(/\s+/);
  const out = [];
  let whole = null;
  let frac = null;

  const flush = () => {
    if (whole === null) return;
    out.push(frac ? `${whole}.${frac}` : String(whole));
    whole = null;
    frac = null;
  };

  for (const raw of tokens) {
    const t = raw.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (!t) {
      flush();
      out.push(raw);
      continue;
    }
    if (t === "point") {
      if (whole === null) whole = 0;
      frac = "";
      continue;
    }
    if (t === "and") {
      if (whole !== null) continue;
      out.push(raw);
      continue;
    }
    if (frac !== null) {
      if (ONES[t] !== undefined && ONES[t] < 10) {
        frac += String(ONES[t]);
        continue;
      }
      flush();
      out.push(raw);
      continue;
    }
    if (/^\d+$/.test(t)) {
      flush();
      out.push(t);
      continue;
    }
    if (ONES[t] !== undefined) {
      whole = (whole === null ? 0 : whole) + ONES[t];
      continue;
    }
    if (TENS[t] !== undefined) {
      whole = (whole === null ? 0 : whole) + TENS[t];
      continue;
    }
    if (t === "hundred") {
      whole = (whole === null ? 1 : whole) * 100;
      continue;
    }
    flush();
    out.push(raw);
  }
  flush();
  return out.join(" ");
}

const CUES = [
  [/^subjective\b[\s:.–-]*/i, "s"],
  [/^history of present illness\b[\s:.–-]*/i, "s"],
  [/^history\b[\s:.–-]*/i, "s"],
  [/^objective\b[\s:.–-]*/i, "o"],
  [/^examination\b[\s:.–-]*/i, "o"],
  [/^exam\b[\s:.–-]*/i, "o"],
  [/^assessment\b[\s:.–-]*/i, "a"],
  [/^impression\b[\s:.–-]*/i, "a"],
  [/^diagnosis\b[\s:.–-]*/i, "a"],
  [/^plan\b[\s:.–-]*/i, "p"],
  [/^management\b[\s:.–-]*/i, "p"],
  [/^s\s*[:.–-]\s*/i, "s"],
  [/^o\s*[:.–-]\s*/i, "o"],
  [/^a\s*[:.–-]\s*/i, "a"],
  [/^p\s*[:.–-]\s*/i, "p"],
];

const SIGNALS = {
  s: /\b(reports?|complain\w*|denies|feels?|history|since|started|worse|better|nausea|vomit\w*|cough|fever|pain|short of breath|dizzy|onset|allerg\w*|medication\w*|says|states|swelling)\b/i,
  o: /\b(temperature|heart rate|pulse|blood pressure|saturations?|spo2|respiratory rate|exam\w*|crackles|crepitations|tender\w*|guarding|alert|abdomen\w*|chest exam|jvp|oedema|edema|photophobia|neurolog\w*|murmur|rash|rebound)\b/i,
  a: /\b(assessment|impression|consistent with|likely|suspect\w*|diagnosis|differential|sepsis|pneumonia|fracture|curb|news2?|score|migraine|appendicitis|heart failure)\b/i,
  p: /\b(start|prescrib\w*|order|admit|discharge|refer|follow up|reassess|review|analgesi\w*|fluid|antibiotic\w*|mg|iv|nil by mouth|safety-net|repeat|plan)\b/i,
};

function classify(sentence) {
  let best = null;
  let bestScore = 0;
  for (const key of ["s", "o", "a", "p"]) {
    const matches = sentence.match(new RegExp(SIGNALS[key].source, "gi"));
    const score = matches ? matches.length : 0;
    if (score > bestScore) {
      best = key;
      bestScore = score;
    }
  }
  return best;
}

export function extractVitals(text) {
  const t = wordsToNumbers(text);
  const vitals = {};
  const temp = t.match(/\b(?:temperature|temp)\b[^\d]{0,14}(\d{2}(?:\.\d)?)/i);
  if (temp) vitals.temp = temp[1];
  const hr = t.match(/\b(?:heart rate|pulse|hr)\b[^\d]{0,14}(\d{2,3})/i);
  if (hr) vitals.hr = hr[1];
  const bp = t.match(/\b(?:blood pressure|bp)\b[^\d]{0,14}(\d{2,3})\s*(?:over|\/)\s*(\d{2,3})/i);
  if (bp) vitals.bp = `${bp[1]}/${bp[2]}`;
  const spo2 = t.match(/\b(?:saturations?|spo2|o2 sat\w*)\b[^\d]{0,16}(\d{2,3})/i);
  if (spo2) vitals.spo2 = spo2[1];
  const rr = t.match(/\b(?:respiratory rate|resp rate|rr)\b[^\d]{0,14}(\d{1,2})/i);
  if (rr) vitals.rr = rr[1];
  return vitals;
}

/** Splits a raw dictation into SOAP sections and pulls the vitals out of it. */
export function structureNote(transcript) {
  const normalised = wordsToNumbers(String(transcript || "").replace(/\s+/g, " ").trim());
  const sentences = normalised.split(/(?<=[.!?])\s+/).filter(Boolean);
  const buckets = { s: [], o: [], a: [], p: [] };
  let current = "s";

  for (const raw of sentences) {
    let sentence = raw.trim();
    let matchedCue = false;
    for (const [re, key] of CUES) {
      if (re.test(sentence)) {
        current = key;
        sentence = sentence.replace(re, "");
        matchedCue = true;
        break;
      }
    }
    if (!sentence) continue;
    if (!matchedCue) {
      const guess = classify(sentence);
      if (guess) current = guess;
    }
    buckets[current].push(sentence.charAt(0).toUpperCase() + sentence.slice(1));
  }

  return {
    soap: {
      s: buckets.s.join(" "),
      o: buckets.o.join(" "),
      a: buckets.a.join(" "),
      p: buckets.p.join(" "),
    },
    vitals: extractVitals(normalised),
  };
}

export function labLines(labs) {
  if (!labs || !labs.length) return "";
  return labs
    .map((l) => `${l.label} ${l.value} ${l.unit}${l.flag && l.flag !== "normal" ? ` (${l.flag})` : ""}`)
    .join(" · ");
}

/** The objective section as it should read on the note, labs folded in. */
export function objectiveWithLabs(objective, labs) {
  const lines = labLines(labs);
  if (!lines) return objective || "";
  const base = objective ? `${objective}\n\n` : "";
  return `${base}Bedside POC: ${lines}.`;
}