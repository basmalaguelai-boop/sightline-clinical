import { useEffect, useRef, useState } from "react";
import { Mic, Square, Sparkles, Eraser, Wand2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import Waveform from "@/components/dictation/Waveform";
import { createRecognizer, speechAvailable, DEMO_DICTATION, DEMO_DICTATION_ALT } from "@/lib/transcribe";
import { structureNote } from "@/lib/soap";

export default function DictationStudio({ encounter, save }) {
  const [recording, setRecording] = useState(false);
  const [stream, setStream] = useState(null);
  const [interim, setInterim] = useState("");
  const [transcript, setTranscript] = useState(encounter.transcript || "");
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState("");
  const [supported, setSupported] = useState(true);
  const recRef = useRef(null);
  const streamRef = useRef(null);
  const latest = useRef(transcript);
  const structured = useRef("");

  useEffect(() => {
    latest.current = transcript;
  }, [transcript]);

  useEffect(() => {
    setSupported(speechAvailable());
  }, []);

  // A dictation that arrived without a note (a re-opened encounter) writes its note on open.
  useEffect(() => {
    const hasNote = ["s", "o", "a", "p"].some((key) => (encounter.soap?.[key] || "").trim());
    if (!hasNote && (encounter.transcript || "").trim()) structure(encounter.transcript);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!recording) return undefined;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [recording]);

  useEffect(
    () => () => {
      try {
        recRef.current?.stop();
      } catch {
        /* already stopped */
      }
      streamRef.current?.getTracks().forEach((t) => t.stop());
    },
    []
  );

  async function start() {
    setError("");
    setInterim("");
    setSeconds(0);
    let media = null;
    try {
      media = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = media;
      setStream(media);
    } catch {
      setError("Microphone permission was declined. You can still type or paste the dictation below.");
      return;
    }

    const recognizer = createRecognizer({
      onResult: ({ finalText, interim: live }) => {
        if (finalText) {
          setTranscript((t) => {
            const next = `${t}${t && !t.endsWith(" ") ? " " : ""}${finalText.trim()} `;
            latest.current = next;
            return next;
          });
        }
        setInterim(live);
      },
      onError: (code) => {
        setError(code === "not-allowed" ? "Speech engine blocked by the browser." : `Speech engine stopped (${code}).`);
      },
      onEnd: () => {
        setRecording(false);
        setInterim("");
        media?.getTracks().forEach((t) => t.stop());
        setStream(null);
        autoStructure();
      },
    });

    if (!recognizer) {
      setError("This browser has no speech engine. Type or paste the dictation, or load a demo.");
      media.getTracks().forEach((t) => t.stop());
      setStream(null);
      return;
    }

    recRef.current = recognizer;
    try {
      recognizer.start();
      setRecording(true);
    } catch {
      setError("The speech engine could not start. Try again.");
    }
  }

  function stop() {
    setRecording(false);
    setInterim("");
    try {
      recRef.current?.stop();
    } catch {
      /* ignore */
    }
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setStream(null);
    autoStructure();
  }

  function structure(source = transcript) {
    const text = String(source || "").trim();
    if (!text) {
      toast.error("Nothing to structure yet.");
      return;
    }
    const { soap, vitals } = structureNote(text);
    const captured = Object.values(soap).filter(Boolean).length;
    structured.current = text;
    save({
      transcript: text,
      soap,
      vitals: { ...(encounter.vitals || {}), ...vitals },
      status: encounter.status === "awaiting" ? "drafting" : encounter.status,
    });
    toast.success(`SOAP note generated — ${captured} of 4 sections filled`);
  }

  /** The note writes itself the moment dictation ends, unless this text was already structured. */
  function autoStructure() {
    const text = latest.current.trim();
    if (!text || text === structured.current) return;
    structure(text);
  }

  const clock = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  const words = transcript.trim() ? transcript.trim().split(/\s+/).length : 0;

  return (
    <section className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-[var(--line)] border-t-[3px] border-t-[var(--green)] bg-white shadow-[0_1px_2px_rgba(20,24,27,0.04)]">
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[var(--line)] px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="grid h-[22px] w-[22px] place-items-center rounded-[7px] bg-[var(--green)] text-[#fcfaf8]">
            <Mic className="h-3 w-3" strokeWidth={2} />
          </span>
          <h2 className="text-[13.5px] font-semibold tracking-tight text-[var(--ink)]">Capture</h2>
        </div>
        <span className="num text-[11px] text-[#6b6559]">{clock}</span>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-3 p-4">
        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={recording ? stop : start}
            aria-label={recording ? "Stop recording" : "Start recording"}
            className={`relative grid h-[68px] w-[68px] shrink-0 place-items-center rounded-full text-white transition-transform active:scale-95 ${
              recording ? "bg-[var(--red)]" : "bg-[var(--green)]"
            }`}
          >
            {recording && <span className="absolute inset-0 animate-ping rounded-full bg-[#a8231b]/25" />}
            {recording ? <Square className="h-6 w-6" strokeWidth={1.8} /> : <Mic className="h-6 w-6" strokeWidth={1.6} />}
          </button>
          <div className="min-w-0 flex-1">
            <div className="overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--paper)] px-2 py-1">
              <Waveform stream={stream} active={recording} />
            </div>
            <p className="label-micro mt-1.5 text-muted-foreground">
              {recording ? "Listening · tap to stop" : "Tap to dictate"}
            </p>
          </div>
        </div>

        {!supported && (
          <p className="flex shrink-0 items-start gap-1.5 rounded-lg bg-[var(--amber-soft)] px-2.5 py-2 text-[11px] leading-relaxed text-[var(--amber)]">
            <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" />
            No speech engine here — type below or load a demo.
          </p>
        )}
        {error && (
          <p className="flex shrink-0 items-start gap-1.5 rounded-lg bg-[var(--red-soft)] px-2.5 py-2 text-[11px] leading-relaxed text-[var(--red)]">
            <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" />
            {error}
          </p>
        )}

        <div className="flex shrink-0 flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setTranscript(DEMO_DICTATION)}
            className="inline-flex items-center gap-1 rounded-full border border-[var(--line)] px-2.5 py-1 text-[11px] font-medium text-[#5b564c] transition-colors hover:border-[var(--green)] hover:text-[var(--green)]"
          >
            <Sparkles className="h-3 w-3" strokeWidth={1.8} /> Chest pain demo
          </button>
          <button
            type="button"
            onClick={() => setTranscript(DEMO_DICTATION_ALT)}
            className="inline-flex items-center gap-1 rounded-full border border-[var(--line)] px-2.5 py-1 text-[11px] font-medium text-[#5b564c] transition-colors hover:border-[var(--green)] hover:text-[var(--green)]"
          >
            <Sparkles className="h-3 w-3" strokeWidth={1.8} /> Flank pain demo
          </button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col">
          <div className="flex shrink-0 items-center justify-between">
            <span className="label-micro text-muted-foreground">Transcript</span>
            <button
              type="button"
              onClick={() => setTranscript("")}
              className="inline-flex items-center gap-1 text-[11px] text-muted-foreground transition-colors hover:text-[var(--red)]"
            >
              <Eraser className="h-3 w-3" /> Clear
            </button>
          </div>
          <textarea
            value={transcript + (interim ? interim : "")}
            onChange={(e) => {
              setInterim("");
              setTranscript(e.target.value);
            }}
            placeholder="Speak, or type the dictation here. The note is written from this."
            className="mt-1.5 min-h-[150px] flex-1 resize-none rounded-xl bg-[var(--paper)] px-3 py-2.5 text-[12.5px] leading-relaxed text-[var(--ink)] outline-none placeholder:text-[#b7b1a3] focus:ring-1 focus:ring-[var(--green)] xl:min-h-0"
          />
        </div>

        <div className="flex shrink-0 items-center justify-between gap-2 border-t border-[var(--line)] pt-3">
          <span className="num text-[10.5px] text-muted-foreground">
            {words ? `${words} words` : "No dictation"}
          </span>
          <button
            type="button"
            onClick={() => structure()}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--green)] px-3.5 py-2 text-[12px] font-semibold text-white transition-colors hover:bg-[#0b5b4c]"
          >
            <Wand2 className="h-3.5 w-3.5" strokeWidth={1.9} /> Generate SOAP note
          </button>
        </div>
        <p className="shrink-0 text-[10px] leading-relaxed text-muted-foreground">
          Structuring, suggestion ranking and redaction all run on this device.
        </p>
      </div>
    </section>
  );
}