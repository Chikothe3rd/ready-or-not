"use client";

import { useEffect, useRef, useState } from "react";
import { Mic, Square } from "lucide-react";
import { deviceStore, savePractice } from "@/lib/practice/client";
import { practiceOrder, type PracticeResult } from "@/lib/practice/types";
import type { SpeakingQuestion, SpeakingSet } from "@/lib/practice/speaking";

const LIMIT = 120;
const RATINGS: Array<[string, PracticeResult]> = [["Hard", 0], ["Okay", 1], ["Good", 2]];

/** One question: answer aloud, then compare, then rate yourself. */
export function SpokenAnswer({ question, project, onRated }: { question: SpeakingQuestion; project?: string; onRated: (r: PracticeResult) => void }) {
  const [phase, setPhase] = useState<"ready" | "talking" | "review">("ready");
  const [left, setLeft] = useState(LIMIT);
  const [audio, setAudio] = useState("");
  const [micNote, setMicNote] = useState("");
  const [notes, setNotes] = useState("");
  const recorder = useRef<MediaRecorder | null>(null);
  const url = useRef("");
  const text = question.question.replaceAll("{project}", project?.trim() || "your project");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage exists only in the browser
    setNotes(deviceStore.get(`note_${question.id}`));
    return () => {
      if (recorder.current?.state === "recording") recorder.current.stop();
      recorder.current?.stream.getTracks().forEach((t) => t.stop());
      if (url.current) URL.revokeObjectURL(url.current);
    };
  }, [question.id]);

  useEffect(() => {
    if (phase !== "talking") return;
    const end = Date.now() + LIMIT * 1000;
    const timer = setInterval(() => {
      const next = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setLeft(next);
      if (next === 0) stop();
    }, 250);
    return () => clearInterval(timer);
  }, [phase]);

  function stop() {
    if (recorder.current?.state === "recording") recorder.current.stop();
    setPhase("review");
  }

  async function start(record: boolean) {
    setMicNote("");
    if (record) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const chunks: Blob[] = [];
        const rec = new MediaRecorder(stream);
        rec.ondataavailable = (e) => chunks.push(e.data);
        rec.onstop = () => {
          stream.getTracks().forEach((t) => t.stop());
          url.current = URL.createObjectURL(new Blob(chunks, { type: rec.mimeType }));
          setAudio(url.current);
        };
        rec.start();
        recorder.current = rec;
      } catch {
        setMicNote("The microphone is off or blocked, so this answer isn’t recorded. The timer still works.");
      }
    }
    setLeft(LIMIT);
    setPhase("talking");
  }

  return (
    <div>
      <p className="text-[21px] font-bold leading-snug sm:text-[24px]">{text}</p>

      {phase === "ready" && (
        <div className="mt-6">
          <p className="text-[15px] text-muted">Think for a few seconds, then answer aloud. You have two minutes.</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" className="btn btn-main" onClick={() => start(true)}><Mic className="h-4 w-4" aria-hidden /> Answer and record</button>
            <button type="button" className="btn btn-quiet" onClick={() => start(false)}>Answer without recording</button>
          </div>
          <p className="mt-3 text-[13px] text-muted">Recordings stay on this device and disappear when you leave the page.</p>
        </div>
      )}

      {phase === "talking" && (
        <div className="mt-6">
          <p className={`text-[56px] font-bold leading-none tabular-nums ${left <= 15 ? "text-warn" : ""}`} role="timer">
            {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
          </p>
          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-soft">
            <div className="h-full bg-brand" style={{ width: `${(left / LIMIT) * 100}%` }} />
          </div>
          {micNote && <p className="note note-warn mt-4">{micNote}</p>}
          <button type="button" className="btn btn-main mt-5" onClick={stop}><Square className="h-4 w-4" aria-hidden /> I’ve finished</button>
        </div>
      )}

      {phase === "review" && (
        <div className="mt-6 space-y-5">
          {audio && (
            <div>
              <p className="label">Listen to yourself</p>
              <audio controls src={audio} className="w-full" />
            </div>
          )}
          <div>
            <p className="label">A strong answer covers</p>
            <ul className="list-disc space-y-1.5 pl-5 text-[15px]">
              {question.covers.map((c) => <li key={c}>{c}</li>)}
            </ul>
          </div>
          <div className="note"><strong>They may ask next:</strong> {question.followUp}</div>
          <div>
            <label className="label" htmlFor={`n-${question.id}`}>Your notes (saved on this device)</label>
            <textarea
              id={`n-${question.id}`}
              className="field"
              rows={2}
              maxLength={1000}
              value={notes}
              onChange={(e) => {
                setNotes(e.target.value);
                deviceStore.set(`note_${question.id}`, e.target.value);
              }}
            />
          </div>
          <div>
            <p className="label">How did that go?</p>
            <div className="grid grid-cols-3 gap-2">
              {RATINGS.map(([label, value]) => (
                <button key={label} type="button" className="btn btn-quiet" onClick={() => onRated(value)}>{label}</button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function SpeakingPractice({ sets, results: initial, initialSet }: { sets: SpeakingSet[]; results: Record<string, PracticeResult>; initialSet?: string }) {
  const [setId, setSetId] = useState(sets.find((s) => s.id === initialSet)?.id ?? sets[0].id);
  const [results, setResults] = useState(initial);
  const [queue, setQueue] = useState(() => practiceOrder((sets.find((s) => s.id === initialSet) ?? sets[0]).questions, initial));
  const [index, setIndex] = useState(0);
  const [project, setProject] = useState("");
  const [error, setError] = useState(false);
  const active = sets.find((s) => s.id === setId)!;
  const question = queue[index];

  // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage exists only in the browser
  useEffect(() => setProject(deviceStore.get("project")), []);

  function open(id: string) {
    setSetId(id);
    setQueue(practiceOrder(sets.find((s) => s.id === id)!.questions, results));
    setIndex(0);
  }

  async function rate(result: PracticeResult) {
    setResults((r) => ({ ...r, [question.id]: result }));
    setIndex((i) => i + 1);
    setError(!(await savePractice("speaking", question.id, result)));
  }

  return (
    <div className="grid gap-6 md:grid-cols-[230px_1fr]">
      <div>
        <label className="label md:sr-only" htmlFor="set">Question set</label>
        <select id="set" className="field md:hidden" value={setId} onChange={(e) => open(e.target.value)}>
          {sets.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <div className="hidden gap-1.5 md:grid">
          {sets.map((s) => {
            const good = s.questions.filter((q) => results[q.id] === 2).length;
            return (
              <button key={s.id} type="button" aria-pressed={s.id === setId} className="choice" onClick={() => open(s.id)}>
                <span className="block font-semibold">{s.name}</span>
                <span className="text-[13px] text-muted">{good} of {s.questions.length} good</span>
              </button>
            );
          })}
        </div>
      </div>

      <section className="panel p-5 sm:p-7" aria-live="polite">
        {active.id === "project" && (
          <div className="mb-6 max-w-sm">
            <label className="label" htmlFor="project">Your project’s name</label>
            <input id="project" className="field" maxLength={60} placeholder="For example, my final-year project" value={project}
              onChange={(e) => { setProject(e.target.value); deviceStore.set("project", e.target.value); }} />
          </div>
        )}
        {error && <p className="note note-warn mb-4">That result wasn’t saved. Check your connection.</p>}
        {question ? (
          <>
            <p className="mb-3 text-[14px] text-muted">Question {index + 1} of {queue.length}</p>
            <SpokenAnswer key={`${question.id}-${index}`} question={question} project={project} onRated={rate} />
          </>
        ) : (
          <div>
            <h2 className="text-[22px] font-bold">You finished “{active.name}”</h2>
            <p className="mt-2 text-muted">Next time, the ones you marked hard come first.</p>
            <button type="button" className="btn btn-main mt-5" onClick={() => open(setId)}>Go again</button>
          </div>
        )}
      </section>
    </div>
  );
}
