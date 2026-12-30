"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Loader2, Play, X } from "lucide-react";
import { deviceStore, savePractice } from "@/lib/practice/client";
import type { CodingTask } from "@/lib/practice/coding";
import type { PracticeResult } from "@/lib/practice/types";

type Outcome = { results?: Array<[string, string, string, boolean]>; error?: string };

export function CodingPractice({ tasks, results: initial }: { tasks: CodingTask[]; results: Record<string, PracticeResult> }) {
  const [index, setIndex] = useState(() => Math.max(0, tasks.findIndex((t) => initial[t.id] !== 2)));
  const [results, setResults] = useState(initial);
  const [code, setCode] = useState(tasks[index].start);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "running">("idle");
  const [help, setHelp] = useState<"none" | "hint" | "answer">("none");
  const worker = useRef<{ w: Worker; ready: Promise<void> } | null>(null);
  const task = tasks[index];
  const solved = tasks.filter((t) => results[t.id] === 2).length;

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage exists only in the browser
    setCode(deviceStore.get(`code_${tasks[index].id}`) || tasks[index].start);
  }, [index, tasks]);
  useEffect(() => () => worker.current?.w.terminate(), []);

  function getWorker() {
    if (!worker.current) {
      const w = new Worker("/python-worker.js");
      const ready = new Promise<void>((ok, fail) => {
        w.onmessage = ({ data }) => (data.ready ? ok() : fail(new Error("broken")));
        w.onerror = () => fail(new Error("broken"));
      });
      worker.current = { w, ready };
    }
    return worker.current;
  }

  function discardWorker() {
    worker.current?.w.terminate();
    worker.current = null;
  }

  async function run() {
    setOutcome(null);
    setStatus("loading");
    const { w, ready } = getWorker();
    try {
      await ready;
    } catch {
      discardWorker();
      setStatus("idle");
      setOutcome({ error: "Python didn’t load. The first run downloads about 10 MB, so check your connection and try again." });
      return;
    }
    setStatus("running");
    const result = await new Promise<Outcome>((done) => {
      const timer = setTimeout(() => {
        discardWorker();
        done({ error: "Your code ran for more than 5 seconds, so it was stopped. Look for a loop that never ends." });
      }, 5000);
      w.onmessage = ({ data }) => { clearTimeout(timer); done(data); };
      w.postMessage({ code, tests: task.tests });
    });
    setStatus("idle");
    setOutcome(result);
    // Reading the answer first does not count as solving it.
    if (result.results?.every((r) => r[3]) && help !== "answer") {
      setResults((r) => ({ ...r, [task.id]: 2 }));
      void savePractice("coding", task.id, 2);
    }
  }

  function go(i: number) {
    setIndex(i);
    setOutcome(null);
    setHelp("none");
  }

  const passed = outcome?.results?.every((r) => r[3]);

  return (
    <div className="grid gap-6 md:grid-cols-[230px_1fr]">
      <div>
        <p className="mb-2 text-[14px] text-muted">{solved} of {tasks.length} solved</p>
        <select className="field md:hidden" aria-label="Task" value={index} onChange={(e) => go(Number(e.target.value))}>
          {tasks.map((t, i) => <option key={t.id} value={i}>{results[t.id] === 2 ? "✓ " : ""}{t.name}</option>)}
        </select>
        <div className="hidden gap-1.5 md:grid">
          {tasks.map((t, i) => (
            <button key={t.id} type="button" aria-pressed={i === index} className="choice !py-2" onClick={() => go(i)}>
              <span className="flex items-center justify-between font-semibold">{t.name}{results[t.id] === 2 && <Check className="h-4 w-4 text-brand" aria-label="solved" />}</span>
              <span className="text-[13px] text-muted">{t.topic}</span>
            </button>
          ))}
        </div>
      </div>

      <section className="panel min-w-0 p-5 sm:p-7">
        <h2 className="text-[22px] font-bold">{task.name}</h2>
        <p className="mt-2 text-[16px] leading-relaxed">{task.ask}</p>
        <pre className="note mt-4 whitespace-pre-wrap break-words text-[13px] leading-6">{task.tests.slice(0, 2).map(([c, w]) => `${c}  →  ${w}`).join("\n")}</pre>
        <label className="label mt-5" htmlFor="code">Your Python</label>
        <textarea
          id="code"
          className="field !bg-ink font-mono !text-[14px] leading-6 !text-white"
          rows={11}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          value={code}
          onChange={(e) => { setCode(e.target.value); deviceStore.set(`code_${task.id}`, e.target.value); }}
          onKeyDown={(e) => {
            if (e.key !== "Tab" || e.shiftKey) return;
            e.preventDefault();
            const el = e.currentTarget;
            const at = el.selectionStart;
            const next = `${code.slice(0, at)}    ${code.slice(el.selectionEnd)}`;
            setCode(next);
            deviceStore.set(`code_${task.id}`, next);
            requestAnimationFrame(() => el.setSelectionRange(at + 4, at + 4));
          }}
        />
        <p className="mt-1 text-[13px] text-muted">Tab adds spaces. Press Shift + Tab to leave the box.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className="btn btn-main" disabled={status !== "idle"} onClick={run}>
            {status === "idle" ? <Play className="h-4 w-4" aria-hidden /> : <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
            {status === "loading" ? "Loading Python…" : status === "running" ? "Running…" : "Run the tests"}
          </button>
          {help === "none" && <button type="button" className="btn btn-quiet" onClick={() => setHelp("hint")}>Hint</button>}
          {help === "hint" && <button type="button" className="btn btn-quiet" onClick={() => setHelp("answer")}>Show an answer</button>}
        </div>

        <div aria-live="polite" className="mt-4 space-y-3">
          {help !== "none" && <p className="note">{task.hint}</p>}
          {help === "answer" && <pre className="note overflow-x-auto text-[13px] leading-6" tabIndex={0} aria-label="An answer">{task.answer}</pre>}
          {outcome?.error && <pre className="note note-bad whitespace-pre-wrap break-words text-[13px]">{outcome.error}</pre>}
          {outcome?.results?.map(([call, want, got, ok]) => (
            <div key={call} className={`note flex gap-2.5 text-[13px] ${ok ? "note-good" : "note-bad"}`}>
              {ok ? <Check className="mt-0.5 h-4 w-4 shrink-0" aria-label="Passed" /> : <X className="mt-0.5 h-4 w-4 shrink-0" aria-label="Failed" />}
              <code className="min-w-0 break-words">{call}{ok ? ` → ${got}` : ` gave ${got}, but should give ${want}`}</code>
            </div>
          ))}
          {passed && (
            <div className="flex flex-wrap items-center gap-3">
              <p className="font-semibold">{help === "answer" ? "It works. Now try it again from memory." : "Solved. Now explain it aloud in one minute."}</p>
              {index < tasks.length - 1 && <button type="button" className="btn btn-main" onClick={() => go(index + 1)}>Next task</button>}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
