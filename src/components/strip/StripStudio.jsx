import { useEffect, useRef, useState } from "react";
import { Camera, ImagePlus, Loader2, Plus, ScanLine } from "lucide-react";
import { toast } from "sonner";
import LabList from "@/components/encounter/LabList";
import {
  ASSAYS,
  analyzeStrip,
  drawSimulatedCartridge,
  getAssay,
  readAssay,
  referenceRange,
} from "@/lib/stripReader";

const MODES = [
  { key: "simulated", label: "Simulated cartridge", icon: ScanLine },
  { key: "camera", label: "Camera", icon: Camera },
  { key: "upload", label: "Photo", icon: ImagePlus },
];

const FLAG_STYLE = {
  low: "bg-[var(--amber-soft)] text-[var(--amber)]",
  high: "bg-[var(--amber-soft)] text-[var(--amber)]",
  critical: "bg-[var(--red-soft)] text-[var(--red)]",
  normal: "bg-[var(--green-soft)] text-[var(--green)]",
};

export default function StripStudio({ encounter, save }) {
  const [assayKey, setAssayKey] = useState("hemoglobin");
  const [mode, setMode] = useState("simulated");
  const [intensity, setIntensity] = useState(0.55);
  const [stream, setStream] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const canvasRef = useRef(null);
  const videoRef = useRef(null);
  const fileRef = useRef(null);
  const assay = getAssay(assayKey);

  // Simulated cartridge redraws whenever the target line strength changes.
  useEffect(() => {
    if (mode !== "simulated") return;
    drawSimulatedCartridge(canvasRef.current, intensity);
    setMetrics(null);
    setResult(null);
  }, [mode, intensity]);

  // Camera preview.
  useEffect(() => {
    let media = null;
    let raf = null;
    if (mode !== "camera") {
      setStream(null);
      return undefined;
    }
    let cancelled = false;

    const run = async () => {
      try {
        media = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        if (cancelled) {
          media.getTracks().forEach((t) => t.stop());
          return;
        }
        setStream(media);
        const video = videoRef.current;
        if (!video) return;
        video.srcObject = media;
        await video.play();
        const paint = () => {
          const canvas = canvasRef.current;
          if (canvas && video.videoWidth) {
            const ctx = canvas.getContext("2d");
            const scale = Math.max(canvas.width / video.videoWidth, canvas.height / video.videoHeight);
            const dw = video.videoWidth * scale;
            const dh = video.videoHeight * scale;
            ctx.drawImage(video, (canvas.width - dw) / 2, (canvas.height - dh) / 2, dw, dh);
          }
          raf = requestAnimationFrame(paint);
        };
        paint();
      } catch {
        toast.error("Camera unavailable. Use the photo option instead.");
        setMode("upload");
      }
    };
    run();

    return () => {
      cancelled = true;
      if (raf) cancelAnimationFrame(raf);
      media?.getTracks().forEach((t) => t.stop());
    };
  }, [mode]);

  async function read() {
    setBusy(true);
    setResult(null);
    const started = performance.now();
    await new Promise((r) => setTimeout(r, 180));
    const found = analyzeStrip(canvasRef.current);
    const next = found ? readAssay(assay, found) : null;
    setMetrics(found);
    setResult(next);
    setBusy(false);
    const elapsed = ((performance.now() - started) / 1000).toFixed(2);
    if (found && !found.valid) toast.error(found.notes[0] || "Reading not valid");
    else if (next) toast.success(`${assay.label} read in ${elapsed}s`);
  }

  function onPhoto(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      const scale = Math.max(canvas.width / img.width, canvas.height / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.drawImage(img, (canvas.width - dw) / 2, (canvas.height - dh) / 2, dw, dh);
      URL.revokeObjectURL(url);
      setMetrics(null);
      setResult(null);
    };
    img.src = url;
  }

  function addToNote() {
    if (!result) return;
    const lab = {
      id: `lab-${Date.now()}`,
      assay: assay.key,
      label: assay.label,
      value: result.value,
      unit: assay.unit,
      flag: result.flag,
      confidence: result.confidence,
      intensity: result.intensity,
      capturedAt: new Date().toISOString(),
    };
    save({
      labs: [...(encounter.labs || []), lab],
      status: encounter.status === "awaiting" ? "drafting" : encounter.status,
    });
    setResult(null);
    setMetrics(null);
    toast.success(`${assay.label} ${result.value} ${assay.unit} added`);
  }

  const confidence = result ? Math.round(result.confidence * 100) : 0;

  return (
    <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
      <section className="rounded-2xl border border-[var(--line)] bg-white p-5">
        <div className="flex flex-wrap items-center gap-1 rounded-full border border-[var(--line)] bg-[var(--paper)] p-1">
          {MODES.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setMode(item.key)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11.5px] font-medium transition-colors ${
                mode === item.key ? "bg-white text-[var(--ink)] shadow-sm" : "text-[#7a7365]"
              }`}
            >
              <item.icon className="h-3.5 w-3.5" strokeWidth={1.8} />
              {item.label}
            </button>
          ))}
        </div>

        <div className="relative mt-4 overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--paper)]">
          <canvas ref={canvasRef} width={720} height={260} className="block h-auto w-full" />
          <video ref={videoRef} playsInline muted className="pointer-events-none absolute h-px w-px opacity-0" />

          <div className="pointer-events-none absolute inset-0">
            <div
              className="absolute rounded-sm border border-dashed border-white/80"
              style={{ left: "39.75%", width: "4.5%", top: "24%", height: "52%" }}
            />
            <div
              className="absolute rounded-sm border border-dashed border-white/80"
              style={{ left: "57.75%", width: "4.5%", top: "24%", height: "52%" }}
            />
            <div
              className="absolute rounded-sm border border-dashed border-[#0e6e5c]/50"
              style={{ left: "73%", width: "10%", top: "24%", height: "52%" }}
            />
            <span className="label-micro absolute left-[39%] top-[16%] text-[9px] text-[#4b4438]">T</span>
            <span className="label-micro absolute left-[57%] top-[16%] text-[9px] text-[#4b4438]">C</span>
            <span className="label-micro absolute left-[73%] top-[16%] text-[9px] text-[#4b4438]">ref</span>
            {busy && <span className="scanline absolute inset-x-0 top-0 h-px bg-[#0e6e5c]/70" />}
          </div>
        </div>

        {mode === "simulated" && (
          <div className="mt-4">
            <div className="flex items-center justify-between">
              <span className="label-micro text-muted-foreground">Test line strength</span>
              <span className="num text-[11px] text-[#6b6559]">{Math.round(intensity * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={intensity}
              onChange={(e) => setIntensity(Number(e.target.value))}
              className="mt-2 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-[var(--paper-2)] accent-[var(--green)]"
            />
            <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
              The cartridge is drawn pixel by pixel, then measured with the same colorimetry used on a real strip —
              control-line normalised, background subtracted.
            </p>
          </div>
        )}

        {mode === "upload" && (
          <div className="mt-4">
            <input ref={fileRef} type="file" accept="image/*" onChange={onPhoto} className="hidden" />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] px-3 py-1.5 text-[11.5px] font-medium text-[#5b564c] hover:border-[var(--green)]"
            >
              <ImagePlus className="h-3.5 w-3.5" /> Choose a photo of the strip
            </button>
          </div>
        )}

        {mode === "camera" && !stream && (
          <p className="mt-3 text-[11.5px] text-[var(--amber)]">Waiting for the camera…</p>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={read}
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-full bg-[var(--ink)] px-4 py-2.5 text-[12.5px] font-semibold text-white disabled:opacity-60"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ScanLine className="h-4 w-4" strokeWidth={1.9} />}
            {busy ? "Reading…" : "Read strip"}
          </button>
          <span className="text-[11px] text-muted-foreground">
            {metrics
              ? `test ${(metrics.testIntensity * 100).toFixed(0)}% · control ${(metrics.controlIntensity * 100).toFixed(0)}%`
              : "Align the strip inside the guide"}
          </span>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {ASSAYS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                setAssayKey(item.key);
                setResult(null);
                setMetrics(null);
              }}
              className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                assayKey === item.key
                  ? "border-[var(--green)] bg-[var(--green-soft)] text-[var(--green)]"
                  : "border-[var(--line)] text-[#7a7365] hover:border-[#cfc8b8]"
              }`}
            >
              {item.short}
            </button>
          ))}
        </div>
      </section>

      <div className="space-y-4">
        <section className="rounded-2xl border border-[var(--line)] bg-white p-5">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-[14px] font-semibold text-[var(--ink)]">{assay.label}</h2>
              <p className="mt-0.5 text-[11.5px] text-muted-foreground">
                {assay.note} · ref {referenceRange(assay)}
              </p>
            </div>
            {result && (
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${FLAG_STYLE[result.flag]}`}>
                {result.flag}
              </span>
            )}
          </div>

          {result ? (
            <>
              <div className="mt-4 flex items-end gap-2">
                <span className="serif text-[46px] leading-none text-[var(--ink)]">{result.value}</span>
                <span className="mb-1.5 text-[12px] text-muted-foreground">{assay.unit}</span>
              </div>
              <div className="mt-4 space-y-2">
                <div>
                  <div className="flex justify-between text-[10.5px] text-muted-foreground">
                    <span>Confidence</span>
                    <span className="num">{confidence}%</span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[var(--paper-2)]">
                    <div className="h-full rounded-full bg-[var(--green)]" style={{ width: `${confidence}%` }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-[10.5px] text-muted-foreground">
                    <span>Signal ratio</span>
                    <span className="num">{result.ratio.toFixed(2)}</span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[var(--paper-2)]">
                    <div className="h-full rounded-full bg-[var(--amber)]" style={{ width: `${result.ratio * 100}%` }} />
                  </div>
                </div>
              </div>
              {metrics?.notes?.length > 0 && (
                <ul className="mt-3 space-y-1">
                  {metrics.notes.map((note) => (
                    <li key={note} className="text-[11px] leading-relaxed text-[var(--amber)]">
                      {note}
                    </li>
                  ))}
                </ul>
              )}
              <button
                type="button"
                onClick={addToNote}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--green)] px-4 py-2.5 text-[12.5px] font-semibold text-white"
              >
                <Plus className="h-4 w-4" strokeWidth={2.2} /> Add to note
              </button>
            </>
          ) : (
            <div className="mt-6 grid place-items-center gap-2 rounded-xl border border-dashed border-[var(--line)] px-4 py-8 text-center">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-[var(--paper-2)] text-[#a8a294]">
                <ScanLine className="h-4 w-4" strokeWidth={1.6} />
              </span>
              <p className="text-[12.5px] font-medium text-[var(--ink)]">No reading yet</p>
              <p className="max-w-[30ch] text-[11.5px] leading-relaxed text-muted-foreground">
                Place the strip in the frame and press read. Values are calculated from pixel intensity.
              </p>
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-[var(--line)] bg-white p-5">
          <h2 className="mb-1 text-[14px] font-semibold text-[var(--ink)]">On this note</h2>
          <LabList
            labs={encounter.labs || []}
            onRemove={(id) => save({ labs: (encounter.labs || []).filter((l) => l.id !== id) })}
          />
        </section>
      </div>
    </div>
  );
}