/** Little islands and boats in the sea around the town, each carrying one fact from the CV. */
export type SeaNote = {
  id: 'cohort' | 'open' | 'degree' | 'stack';
  kind: 'lighthouse' | 'boat' | 'cap' | 'buoys';
  /** World-space anchor (art px): the base of the sprite. */
  x: number;
  y: number;
  /** Where the HTML note sits relative to the sprite. */
  place: 'above' | 'below';
  /** Height of the drawn decoration above its anchor (art px), so the note can sit right next to it. */
  h: number;
  title: string;
  text: string;
};

export const SEA_NOTES: SeaNote[] = [
  { id: 'cohort', kind: 'lighthouse', x: 250, y: 44, place: 'below', h: 30, title: 'Cohort 3', text: 'VinGroup Applied AI Talent Program' },
  { id: 'open', kind: 'boat', x: -250, y: 292, place: 'below', h: 30, title: 'Open to work', text: 'Hanoi · Da Nang · Ho Chi Minh City · full-time' },
  { id: 'degree', kind: 'cap', x: -310, y: 104, place: 'above', h: 16, title: 'B.Sc. Computer Science', text: 'UIT, VNU-HCM · 2026' },
  { id: 'stack', kind: 'buoys', x: 296, y: 232, place: 'below', h: 14, title: 'Daily stack', text: 'LangGraph · RAG · Langfuse · FastAPI' },
];
