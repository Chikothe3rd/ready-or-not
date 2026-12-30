"use client";

import { useState } from "react";
import { savePractice } from "@/lib/practice/client";
import { practiceOrder, type PracticeResult } from "@/lib/practice/types";
import type { Card, Deck } from "@/lib/practice/cards";

export function FlipCard({ card, onResult }: { card: Card; onResult: (r: PracticeResult) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <div className="flex min-h-44 flex-col justify-center rounded-xl bg-soft p-6">
        <p className="text-[21px] font-bold leading-snug">{card.front}</p>
        {open && <p className="mt-4 text-[17px] leading-relaxed">{card.back}</p>}
        {open && card.source && <a href={card.source} target="_blank" rel="noreferrer" className="link mt-3 text-[14px]">Source</a>}
      </div>
      {open ? (
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button type="button" className="btn btn-quiet" onClick={() => onResult(0)}>Show me again</button>
          <button type="button" className="btn btn-main" onClick={() => onResult(2)}>I knew it</button>
        </div>
      ) : (
        <button type="button" className="btn btn-main mt-4 w-full" onClick={() => setOpen(true)}>Show the answer</button>
      )}
    </div>
  );
}

export function Flashcards({ decks, results: initial }: { decks: Deck[]; results: Record<string, PracticeResult> }) {
  const [results, setResults] = useState(initial);
  const [deckId, setDeckId] = useState(decks[0].id);
  const [queue, setQueue] = useState<Card[]>(() => practiceOrder(decks[0].cards, initial));
  const [turn, setTurn] = useState(0);
  const deck = decks.find((d) => d.id === deckId)!;
  const card = queue[0];
  const known = deck.cards.filter((c) => results[c.id] === 2).length;

  function open(id: string) {
    setDeckId(id);
    setQueue(practiceOrder(decks.find((d) => d.id === id)!.cards, results));
    setTurn((t) => t + 1);
  }

  function answer(result: PracticeResult) {
    void savePractice("card", card.id, result);
    setResults((r) => ({ ...r, [card.id]: result }));
    // A missed card comes back after the next three.
    setQueue(([first, ...rest]) => (result === 2 ? rest : [...rest.slice(0, 3), first, ...rest.slice(3)]));
    setTurn((t) => t + 1);
  }

  return (
    <div className="mx-auto max-w-xl">
      <label className="label" htmlFor="deck">Pack</label>
      <select id="deck" className="field" value={deckId} onChange={(e) => open(e.target.value)}>
        {decks.map((d) => <option key={d.id} value={d.id}>{d.name} ({d.cards.length})</option>)}
      </select>
      <p className="my-4 text-[14px] text-muted">{known} of {deck.cards.length} known. {deck.note}</p>
      {card ? (
        <FlipCard key={turn} card={card} onResult={answer} />
      ) : (
        <div className="panel p-6">
          <h2 className="text-[20px] font-bold">Pack finished</h2>
          <p className="mt-1 text-muted">Come back tomorrow. Cards stick better with a gap.</p>
          <button type="button" className="btn btn-quiet mt-4" onClick={() => open(deckId)}>Go through it again</button>
        </div>
      )}
    </div>
  );
}
