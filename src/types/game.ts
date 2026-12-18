export type ScreenState = 'START' | 'TUTORIAL' | 'PLAYING' | 'GAME_OVER' | 'VICTORY';

export type CellType =
  | 'start'
  | 'exe'
  | 'empty'
  | 'open'
  | 'special'
  | 'trap'
  | 'block';

export type SpecialEffectType = 'TIME_BONUS' | 'DOUBLE_MULT' | 'SHIELD';

export interface Coord {
  row: number;
  col: number;
}

export interface GridCell {
  row: number;
  col: number;
  type: CellType;
  consumed: boolean;
}

export interface LevelConfig {
  level: number;
  gridSize: number;
  enemyMaxHp: number;
  timerSeconds: number;
  enemyName: string;
  blockCount: number;
  trapCount: number;
  openCount: number;
  specialCount: number;
}

export interface GeneratedGrid {
  cells: GridCell[][];
  start: Coord;
  exe: Coord;
  size: number;
}

export interface DamagePopup {
  id: number;
  amount: number;
  multiplier: number;
}

export interface SpecialToast {
  id: number;
  effect: SpecialEffectType;
  label: string;
}
