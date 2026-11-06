export const TIPS = {
  mouse: [
    'Click a building to open a project',
    'Drag the map to look around',
    'WASD or arrow keys move me too',
    'In a hurry? Try List view ↗',
  ],
  touch: ['Tap a building to open a project', 'Drag the map to look around', 'In a hurry? Try List view ↗'],
};

export type StatusState = {
  moving: boolean;
  /** Building the character is walking to, if any. */
  destination?: string | null;
  /** Project (or About) currently open in the panel, if any. */
  reading?: string | null;
  tip: number;
  touch: boolean;
  /** False until the visitor's first interaction. */
  greeted: boolean;
};

/** What the character says in its speech bubble. */
export function characterStatus(s: StatusState): string {
  if (s.moving) return s.destination ? `Walking to ${s.destination}…` : 'Exploring the town…';
  if (s.reading) return `Reading about ${s.reading}`;
  if (!s.greeted) return `Hi, I'm Chau! ${s.touch ? 'Tap' : 'Click'} a building to see a project`;
  const tips = s.touch ? TIPS.touch : TIPS.mouse;
  return tips[s.tip % tips.length]!;
}
