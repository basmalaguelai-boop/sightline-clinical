export function speechAvailable() {
  if (typeof window === "undefined") return false;
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

/**
 * Wraps the browser's speech engine. It is the single seam a bundled
 * on-device model (Whisper via WASM) drops into: same callbacks, same shape.
 */
export function createRecognizer(handlers = {}) {
  if (typeof window === "undefined") return null;
  const Ctor = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Ctor) return null;

  const rec = new Ctor();
  rec.continuous = true;
  rec.interimResults = true;
  rec.lang = navigator.language || "en-GB";

  rec.onresult = (event) => {
    let finalText = "";
    let interim = "";
    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      const result = event.results[i];
      if (result.isFinal) finalText += `${result[0].transcript} `;
      else interim += result[0].transcript;
    }
    handlers.onResult?.({ finalText, interim });
  };
  rec.onerror = (event) => handlers.onError?.(event.error || "speech-error");
  rec.onend = () => handlers.onEnd?.();
  return rec;
}

export const DEMO_DICTATION =
  "Subjective: fifty-eight year old man, forty minutes of central crushing chest pain radiating to the left arm, associated with sweating and nausea. Pain score eight out of ten. He denies pleuritic pain and has no previous cardiac history. Objective: temperature thirty-six point eight, heart rate one hundred and twelve, blood pressure one hundred and forty-eight over ninety-two, saturations ninety-six percent on room air, respiratory rate twenty-two. He looks clammy, heart sounds one and two with no murmur, chest clear to auscultation, no calf tenderness. Assessment: acute coronary syndrome, anterior territory, high risk. Plan: aspirin three hundred milligrams and ticagrelor one hundred and eighty milligrams loading dose, morphine two milligrams intravenously, urgent twelve lead ECG and troponin at the bedside, activate primary PCI pathway, keep nil by mouth and repeat lactate in one hour.";

export const DEMO_DICTATION_ALT =
  "Subjective: thirty-one year old woman, two days of right sided flank pain with fevers and dysuria. No vomiting, no visible haematuria. Objective: temperature thirty-eight point four, heart rate one hundred and six, blood pressure one hundred and four over sixty-six, saturations ninety-nine percent, respiratory rate twenty. Tender right renal angle, abdomen soft, no peritonism. Assessment: acute pyelonephritis, sepsis screen negative. Plan: intravenous ceftriaxone one gram, urine dipstick and culture, bedside lactate, analgesia, reassess after fluids and consider admission.";