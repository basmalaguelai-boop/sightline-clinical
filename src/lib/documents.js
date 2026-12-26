import { objectiveWithLabs } from "@/lib/soap";
import { referenceRange, getAssay } from "@/lib/stripReader";
import { shortDate } from "@/lib/format";

const ESI = {
  1: "Immediate — resuscitation",
  2: "Emergent — same-day senior review",
  3: "Urgent — review within the hour",
  4: "Less urgent — routine review",
  5: "Non-urgent — routine review",
};

function labBlock(labs) {
  if (!labs || !labs.length) return "No bedside strip results recorded.";
  return labs
    .map((lab) => {
      const assay = getAssay(lab.assay);
      const flag = lab.flag && lab.flag !== "normal" ? ` — ${lab.flag.toUpperCase()}` : " — within range";
      return `• ${lab.label} ${lab.value} ${lab.unit}${flag} (ref ${referenceRange(assay)})`;
    })
    .join("\n");
}

function planBullets(plan) {
  if (!plan) return ["• No plan recorded."];
  return plan
    .split(/(?<=[.!?])\s+/)
    .filter(Boolean)
    .map((line) => `• ${line.trim()}`);
}

export function buildDocuments(encounter) {
  if (!encounter) return [];
  const p = encounter.patient || {};
  const soap = encounter.soap || {};
  const bay = `${encounter.location?.ward || "ED"} ${encounter.location?.bed || ""}`.trim();
  const today = shortDate(new Date().toISOString());
  const objective = objectiveWithLabs(soap.o, encounter.labs);

  const identity = [
    `Patient        ${p.name || "—"}`,
    `MRN            ${p.mrn || "—"}`,
    `Date of birth  ${p.dob ? shortDate(p.dob) : "—"}`,
    `Bay            ${bay}`,
    `Triage         ESI ${encounter.acuity || 3} · ${ESI[encounter.acuity || 3]}`,
    `Allergies      ${p.allergies || "None known"}`,
  ].join("\n");

  const discharge = [
    "DISCHARGE SUMMARY",
    "Scribe Pulse Emergency Department",
    "",
    identity,
    `Encounter      ${today}`,
    "",
    "PRESENTING COMPLAINT",
    encounter.complaint || "Not recorded.",
    "",
    "CLINICAL SUMMARY",
    `Subjective   ${soap.s || "—"}`,
    "",
    `Objective    ${objective || "—"}`,
    "",
    `Assessment   ${soap.a || "—"}`,
    "",
    "POINT-OF-CARE RESULTS",
    labBlock(encounter.labs),
    "",
    "MANAGEMENT",
    soap.p || "No plan recorded.",
    "",
    "DISPOSITION",
    `Discharged from the emergency department on ${today}. Safety-net advice given; the patient is aware of when to return.`,
    "",
    "Prepared at the bedside. This document was generated on the treating device and has not left it.",
  ].join("\n");

  const referral = [
    "REFERRAL LETTER",
    "Scribe Pulse Emergency Department",
    "",
    `To             Medical receiving team`,
    `From           Emergency department, ${bay}`,
    `Date           ${today}`,
    `Urgency        ESI ${encounter.acuity || 3} · ${ESI[encounter.acuity || 3]}`,
    "",
    `Re             ${p.name || "—"}${p.age ? `, ${p.age}${p.sex || ""}` : ""}`,
    `MRN            ${p.mrn || "—"}`,
    `Allergies      ${p.allergies || "None known"}`,
    "",
    "REASON FOR REFERRAL",
    encounter.complaint || "See assessment below.",
    "",
    "SUMMARY",
    `${soap.s || "—"}`,
    "",
    `${objective || "—"}`,
    "",
    "ASSESSMENT",
    soap.a || "—",
    "",
    "INVESTIGATIONS AT THE BEDSIDE",
    labBlock(encounter.labs),
    "",
    "REQUEST",
    soap.p
      ? `${soap.p}\n\nRequesting senior review and ongoing management. Please contact the emergency department with any queries.`
      : "Requesting senior review and ongoing management.",
    "",
    "Kind regards,",
    "Emergency department clinician (on device)",
  ].join("\n");

  const instructions = [
    "YOUR VISIT TODAY",
    `${p.name ? p.name.split(" ")[0] : "You"} — you were seen in the emergency department for ${
      (encounter.complaint || "your symptoms").toLowerCase()
    }.`,
    "",
    "WHAT WE FOUND",
    soap.a || "The team is still completing your assessment.",
    "",
    "WHAT WE MEASURED",
    (encounter.labs || []).length
      ? encounter.labs
          .map((lab) => `• ${lab.label}: ${lab.value} ${lab.unit}${lab.flag !== "normal" ? ` (${lab.flag})` : ""}`)
          .join("\n")
      : "No bedside tests were needed today.",
    "",
    "WHAT TO DO NEXT",
    planBullets(soap.p).join("\n"),
    "",
    "WHEN TO GET HELP URGENTLY",
    "• Difficulty breathing, or chest pain that does not settle",
    "• Fever above 38.5 °C that will not come down",
    "• Confusion, fainting, or a new rash that does not fade under pressure",
    "• Being unable to keep fluids down, or passing much less urine than usual",
    "Call your emergency number or return to the department straight away.",
    "",
    "YOUR FOLLOW-UP",
    "Your discharge letter has been prepared for your GP or the referring team. Bring this sheet with you.",
    "",
    `Prepared for you on ${today}.`,
  ].join("\n");

  return [
    { key: "discharge", label: "Discharge summary", body: discharge },
    { key: "referral", label: "Referral letter", body: referral },
    { key: "instructions", label: "Patient instructions", body: instructions },
  ];
}