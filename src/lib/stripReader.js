export const ASSAYS = [
  {
    key: "hemoglobin",
    label: "Haemoglobin",
    short: "Hb",
    unit: "g/dL",
    low: 12,
    high: 17,
    criticalLow: 7,
    min: 4,
    max: 20,
    gamma: 1.15,
    precision: 1,
    note: "Anaemia screen on whole blood",
  },
  {
    key: "crp",
    label: "C-reactive protein",
    short: "CRP",
    unit: "mg/L",
    low: 0,
    high: 5,
    criticalHigh: 200,
    min: 0,
    max: 250,
    gamma: 1.35,
    precision: 0,
    note: "Inflammation marker",
  },
  {
    key: "glucose",
    label: "Glucose",
    short: "Glu",
    unit: "mg/dL",
    low: 70,
    high: 140,
    criticalLow: 50,
    criticalHigh: 250,
    min: 40,
    max: 400,
    gamma: 1,
    precision: 0,
    note: "Capillary-equivalent reading",
  },
  {
    key: "creatinine",
    label: "Creatinine",
    short: "Cr",
    unit: "mg/dL",
    low: 0.6,
    high: 1.3,
    criticalHigh: 3,
    min: 0.3,
    max: 6,
    gamma: 1.2,
    precision: 1,
    note: "Renal function screen",
  },
  {
    key: "lactate",
    label: "Lactate",
    short: "Lac",
    unit: "mmol/L",
    low: 0.5,
    high: 2,
    criticalHigh: 4,
    min: 0.4,
    max: 12,
    gamma: 1.1,
    precision: 1,
    note: "Sepsis / hypoperfusion screen",
  },
];

export function getAssay(key) {
  return ASSAYS.find((a) => a.key === key) || ASSAYS[0];
}

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/** Geometry of the reading window, as fractions of the strip image width. */
export const ROI = {
  background: { x: 0.1, w: 0.1 },
  test: { x: 0.42, w: 0.045 },
  control: { x: 0.6, w: 0.045 },
  y: [0.24, 0.76],
};

function sampleBand(ctx, width, height, region) {
  const y0 = Math.floor(height * ROI.y[0]);
  const y1 = Math.floor(height * ROI.y[1]);
  const x0 = Math.max(0, Math.floor((region.x - region.w / 2) * width));
  const x1 = Math.min(width, Math.ceil((region.x + region.w / 2) * width));
  const w = Math.max(1, x1 - x0);
  const h = Math.max(1, y1 - y0);
  const data = ctx.getImageData(x0, y0, w, h).data;
  let sum = 0;
  let sumSq = 0;
  let n = 0;
  for (let i = 0; i < data.length; i += 4) {
    const l = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
    sum += l;
    sumSq += l * l;
    n += 1;
  }
  const mean = sum / n;
  return { mean, sd: Math.sqrt(Math.max(0, sumSq / n - mean * mean)), x0, y0, w, h };
}

/**
 * Colorimetric read of a lateral-flow strip. Everything happens on the canvas
 * already in the page — the pixels never leave the device.
 */
export function analyzeStrip(canvas) {
  if (!canvas) return null;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const { width, height } = canvas;
  if (!width || !height) return null;

  const bg = sampleBand(ctx, width, height, ROI.background);
  const test = sampleBand(ctx, width, height, ROI.test);
  const control = sampleBand(ctx, width, height, ROI.control);

  const darkness = (roi) => clamp((bg.mean - roi.mean) / Math.max(12, bg.mean), 0, 1);
  const controlIntensity = darkness(control);
  const testIntensity = darkness(test);
  const ratio = clamp(testIntensity / Math.max(0.06, controlIntensity), 0, 1.1);

  const notes = [];
  let valid = true;
  if (bg.mean < 55) {
    valid = false;
    notes.push("Frame too dark — add light or move away from shadow.");
  }
  if (bg.mean > 246) {
    valid = false;
    notes.push("Frame blown out — reduce glare on the strip.");
  }
  if (controlIntensity < 0.09) {
    valid = false;
    notes.push("Control line not detected. Re-seat the cartridge and rescan.");
  }
  if (test.sd > 34) notes.push("Test window uneven — hold the strip flatter.");

  const confidence = valid
    ? clamp(1 - test.sd / 60 - Math.abs(control.sd) / 120, 0.35, 0.99)
    : clamp(1 - test.sd / 90, 0.15, 0.5);

  return {
    valid,
    controlIntensity,
    testIntensity,
    ratio,
    confidence,
    notes,
    geometry: {
      background: bg,
      test,
      control,
      width,
      height,
    },
  };
}

export function flagFor(assay, value) {
  if (assay.criticalLow !== undefined && value <= assay.criticalLow) return "critical";
  if (assay.criticalHigh !== undefined && value >= assay.criticalHigh) return "critical";
  if (value < assay.low) return "low";
  if (value > assay.high) return "high";
  return "normal";
}

export function readAssay(assay, metrics) {
  if (!metrics) return null;
  const ratio = clamp(metrics.ratio, 0, 1);
  const raw = assay.min + (assay.max - assay.min) * Math.pow(ratio, assay.gamma);
  const value = Number(raw.toFixed(assay.precision));
  return {
    value,
    flag: flagFor(assay, value),
    ratio,
    confidence: metrics.confidence,
    intensity: metrics.testIntensity,
    controlIntensity: metrics.controlIntensity,
    valid: metrics.valid,
  };
}

export function referenceRange(assay) {
  if (assay.low === 0) return `< ${assay.high} ${assay.unit}`;
  return `${assay.low}–${assay.high} ${assay.unit}`;
}

/** Draws a synthetic cartridge so the reader can be demonstrated without a printed card. */
export function drawSimulatedCartridge(canvas, testIntensity = 0.5) {
  if (!canvas) return;
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#F3EFE6";
  ctx.fillRect(0, 0, w, h);

  // backing card
  const padY = h * 0.1;
  ctx.fillStyle = "#FDFBF6";
  ctx.fillRect(w * 0.02, padY, w * 0.96, h - padY * 2);
  ctx.strokeStyle = "#E4DED1";
  ctx.lineWidth = 1;
  ctx.strokeRect(w * 0.02 + 0.5, padY + 0.5, w * 0.96 - 1, h - padY * 2 - 1);

  // nitrocellulose membrane
  const memY = h * ROI.y[0];
  const memH = h * (ROI.y[1] - ROI.y[0]);
  const grad = ctx.createLinearGradient(0, memY, 0, memY + memH);
  grad.addColorStop(0, "#F7F4EC");
  grad.addColorStop(0.5, "#FCFAF4");
  grad.addColorStop(1, "#F5F1E7");
  ctx.fillStyle = grad;
  ctx.fillRect(w * 0.06, memY, w * 0.88, memH);

  // sample pad
  ctx.fillStyle = "#EFE9DC";
  ctx.fillRect(w * 0.06, memY, w * 0.08, memH);

  const drawLine = (cx, strength, tint) => {
    if (strength <= 0.01) return;
    const lw = w * 0.03;
    const g = ctx.createLinearGradient(cx - lw, 0, cx + lw, 0);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(0.5, `rgba(${tint},${0.18 + strength * 0.78})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(cx - lw, memY + memH * 0.08, lw * 2, memH * 0.84);
  };

  drawLine(w * ROI.test.x, testIntensity, "86, 44, 132");
  drawLine(w * ROI.control.x, 0.82, "150, 40, 40");

  // paper grain
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const noise = (Math.random() - 0.5) * 6;
    d[i] = clamp(d[i] + noise, 0, 255);
    d[i + 1] = clamp(d[i + 1] + noise, 0, 255);
    d[i + 2] = clamp(d[i + 2] + noise, 0, 255);
  }
  ctx.putImageData(img, 0, 0);
}