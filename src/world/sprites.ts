import { flipRows } from '../engine/pixels';

// 12×22 character. Rows 0–16 are the body, 17–20 the legs, 21 is padding.
const HEAD_FRONT = [
  '...kkkkkk...',
  '..khhhhhhk..',
  '.khhhhhhhhk.',
  '.khhHhhhhhk.',
  '.khsssssshk.',
  '.khsksskshk.',
  '.khpssssphk.',
  '..kssSSssk..',
  '...kssssk...',
];
const HEAD_BACK = [
  '...kkkkkk...',
  '..khhhhhhk..',
  '.khhhhhhhhk.',
  '.khhhhHhhhk.',
  '.khhhhhhhhk.',
  '.khhHhhhhhk.',
  '.khhhhhhhhk.',
  '..khhhhhhk..',
  '...kssssk...',
];
const TORSO_FRONT = [
  '..krrrrrrk..',
  '.krrrwwrrrk.',
  '.krrrrrrrrk.',
  'krRrrrrrrRrk',
  'ksRrrrrrrRsk',
  '.kRRRRRRRRk.',
  '..kbbbbbbk..',
  '..kbbbbbbk..',
];
const TORSO_BACK = TORSO_FRONT.map((r, i) => (i === 1 ? '.krrrrrrrrk.' : r));

const LEGS_IDLE = ['..kbbkkbbk..', '..kbk..kbk..', '..kBk..kBk..', '.kkkk..kkkk.', '............'];
const LEGS_LEFT = ['..kbbkkbbk..', '.kbbk..kbk..', '.kBk...kBk..', 'kkkk...kkk..', '............'];
const LEGS_RIGHT = flipRows(LEGS_LEFT);

const frames = (head: string[], torso: string[]) => [
  [...head, ...torso, ...LEGS_IDLE],
  [...head, ...torso, ...LEGS_LEFT],
  [...head, ...torso, ...LEGS_IDLE],
  [...head, ...torso, ...LEGS_RIGHT],
];

/** Facing the viewer (south-east; mirror for south-west). Frame 0 is idle. */
export const CHAR_FRONT: string[][] = frames(HEAD_FRONT, TORSO_FRONT);
/** Facing away (north-west; mirror for north-east). */
export const CHAR_BACK: string[][] = frames(HEAD_BACK, TORSO_BACK);

export const TREE = [
  '......kkkk......',
  '....kkLLLLkk....',
  '...kLLLgggLLk...',
  '..kLLggggggggk..',
  '.kLgggggggggggk.',
  '.kLggggggLggggk.',
  'kLgggggggggggGGk',
  'kgggggLggggggGGk',
  'kggggggggggGGGGk',
  '.kgggggggGGGGGk.',
  '.kGggggGGGGGGGk.',
  '..kGGGGGGGGGGk..',
  '...kkGGGGGGkk...',
  '.....kktTkk.....',
  '......ktTk......',
  '......ktTk......',
  '......ktTk......',
  '.....kttTTk.....',
  '......kkkk......',
];

export const LAMP = [
  '.kkkk.',
  'kyyyyk',
  'kyYYyk',
  '.kkkk.',
  '..kN..',
  '..kN..',
  '..kN..',
  '..kN..',
  '..kN..',
  '..kN..',
  '..kN..',
  '..kN..',
  '..kN..',
  '..kN..',
  '.kNNk.',
  'kNNNNk',
  '.kkkk.',
];

export const FLOWERS = [
  '.p...y..p.',
  'pyp.yoy.py',
  '.G...G..G.',
  '.G.G.G.GG.',
];

export const BENCH = [
  '..kkkkkkkkkk..',
  '.kttttttttttk.',
  'kTTTTTTTTTTTTk',
  'kttttttttttttk',
  'kTTTTTTTTTTTTk',
  '.kN........Nk.',
  '.kN........Nk.',
  '.kk........kk.',
];

export const CAR = [
  '....kkkkkkkk......',
  '...kccCCccCck.....',
  '..kcccCCcccCCkk...',
  '.kbbbbbbbbbbbbbbk.',
  'kbwwbbbbbbbbbbybbk',
  'kbbbbbbbbbbbbbbbbk',
  '.kBkkkBBBBBBkkkBk.',
  '..knNk......knNk..',
  '...kk........kk...',
];

export const PAPERS = [
  '.kkkkkk.',
  'kwwwwwwk',
  'knnnnnnk',
  'kwwwwwwk',
  'kwwnnwwk',
  'kwwwwwwk',
  '.kkkkkk.',
];

export const LIGHTHOUSE = [
  '...kkkk...',
  '..kyyyyk..',
  '..kYyyYk..',
  '.kkkkkkkk.',
  '..kwwwwk..',
  '..krrrrk..',
  '..kwwwwk..',
  '..krrrrk..',
  '.kwwwwwwk.',
  '.krrrrrrk.',
  '.kwwwwwwk.',
  '.krrrrrrk.',
  'kwwwwwwwwk',
  'kkkkkkkkkk',
];

export const BOAT = [
  '.........k..........',
  '.........kk.........',
  '.........kwk........',
  '.........kwwk.......',
  '.........kwwwk......',
  '........kkwwwwk.....',
  '.......kwkwwwwwk....',
  '......kwwkwwwwwwk...',
  '.....kwwwkwwwwwwwk..',
  '....kkkkkkkkkkkkkkk.',
  '..........k.........',
  'kkkkkkkkkkkkkkkkkkkk',
  '.kttttttttttttttttk.',
  '..kTTTTTTTTTTTTTTk..',
  '...kkkkkkkkkkkkkk...',
];

export const BUOY = [
  '..kk..',
  '.krrk.',
  '.kwwk.',
  'krrrrk',
  'kwwwwk',
  'krrrrk',
  '.kkkk.',
];

export const CAP = [
  '......kk......',
  '....kkNNkk....',
  '..kkNNNNNNkk..',
  'kkNNNNNNNNNNkk',
  '..kkNNNNNNkky.',
  '....kNNNNk..y.',
  '....kkkkkk..Y.',
];
