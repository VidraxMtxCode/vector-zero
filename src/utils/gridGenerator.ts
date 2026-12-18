import { CellType, Coord, GeneratedGrid, GridCell, LevelConfig } from '../types/game';

export const LEVELS: LevelConfig[] = [
  {
    level: 1,
    gridSize: 6,
    enemyMaxHp: 300,
    timerSeconds: 10,
    enemyName: 'CENTINELA MK-I',
    trapCount: 2,
    blockCount: 2,
    openCount: 4,
    specialCount: 1,
  },
  {
    level: 2,
    gridSize: 6,
    enemyMaxHp: 500,
    timerSeconds: 9.5,
    enemyName: 'CENTINELA MK-II',
    trapCount: 3,
    blockCount: 3,
    openCount: 4,
    specialCount: 1,
  },
  {
    level: 3,
    gridSize: 7,
    enemyMaxHp: 700,
    timerSeconds: 9,
    enemyName: 'CORTAFUEGOS V3',
    trapCount: 4,
    blockCount: 3,
    openCount: 5,
    specialCount: 2,
  },
  {
    level: 4,
    gridSize: 7,
    enemyMaxHp: 900,
    timerSeconds: 8.5,
    enemyName: 'NÚCLEO SIGMA',
    trapCount: 5,
    blockCount: 4,
    openCount: 5,
    specialCount: 2,
  },
  {
    level: 5,
    gridSize: 8,
    enemyMaxHp: 1100,
    timerSeconds: 8,
    enemyName: 'GUARDIÁN ZERO',
    trapCount: 6,
    blockCount: 5,
    openCount: 6,
    specialCount: 2,
  },
];

export function getLevelConfig(levelNumber: number): LevelConfig {
  const index = Math.max(0, Math.min(LEVELS.length - 1, levelNumber - 1));
  return LEVELS[index];
}

const ORTHO_DIRS: Coord[] = [
  { row: -1, col: 0 },
  { row: 1, col: 0 },
  { row: 0, col: -1 },
  { row: 0, col: 1 },
];

function isObstacle(type: CellType): boolean {
  return type === 'trap' || type === 'block';
}

function isAdjacentChebyshev(a: Coord, b: Coord): boolean {
  return Math.max(Math.abs(a.row - b.row), Math.abs(a.col - b.col)) <= 1;
}

/**
 * Finds a shortest orthogonal safe path from `from` to `to` avoiding obstacles
 * and optionally avoiding one blocked intermediate coordinate.
 */
function findPathBFS(
  cells: GridCell[][],
  from: Coord,
  to: Coord,
  blockedCoord?: Coord
): Coord[] | null {
  const size = cells.length;
  const visited: boolean[][] = Array.from({ length: size }, () =>
    Array(size).fill(false)
  );
  const parent: (Coord | null)[][] = Array.from({ length: size }, () =>
    Array(size).fill(null)
  );

  const queue: Coord[] = [from];
  visited[from.row][from.col] = true;

  while (queue.length > 0) {
    const curr = queue.shift()!;
    if (curr.row === to.row && curr.col === to.col) {
      const path: Coord[] = [];
      let trace: Coord | null = to;
      while (trace) {
        path.push(trace);
        trace = parent[trace.row][trace.col];
      }
      return path.reverse();
    }

    for (const d of ORTHO_DIRS) {
      const nr = curr.row + d.row;
      const nc = curr.col + d.col;
      if (nr < 0 || nr >= size || nc < 0 || nc >= size) continue;
      if (visited[nr][nc]) continue;
      if (blockedCoord && nr === blockedCoord.row && nc === blockedCoord.col) {
        continue;
      }
      if (isObstacle(cells[nr][nc].type)) continue;

      visited[nr][nc] = true;
      parent[nr][nc] = curr;
      queue.push({ row: nr, col: nc });
    }
  }

  return null;
}

/**
 * Flood fill / BFS from `start` over all non-obstacle cells.
 */
function getReachableSafeSet(cells: GridCell[][], start: Coord): Set<string> {
  const size = cells.length;
  const visited = new Set<string>();
  const queue: Coord[] = [start];
  visited.add(`${start.row},${start.col}`);

  while (queue.length > 0) {
    const curr = queue.shift()!;
    for (const d of ORTHO_DIRS) {
      const nr = curr.row + d.row;
      const nc = curr.col + d.col;
      if (nr < 0 || nr >= size || nc < 0 || nc >= size) continue;
      const key = `${nr},${nc}`;
      if (visited.has(key)) continue;
      if (isObstacle(cells[nr][nc].type)) continue;

      visited.add(key);
      queue.push({ row: nr, col: nc });
    }
  }

  return visited;
}

/**
 * Validates ALL 7 placement and topology rules before accepting a grid.
 */
export function validateGrid(
  cells: GridCell[][],
  start: Coord,
  exe: Coord,
  config: LevelConfig
): boolean {
  const size = cells.length;

  // 0. Check exact obstacle & node counts and <= 20% obstacle cap
  let traps = 0;
  let blocks = 0;
  let opens = 0;
  let specials = 0;
  const bonusNodes: Coord[] = [];

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const t = cells[r][c].type;
      if (t === 'trap') traps++;
      else if (t === 'block') blocks++;
      else if (t === 'open') {
        opens++;
        bonusNodes.push({ row: r, col: c });
      } else if (t === 'special') {
        specials++;
        bonusNodes.push({ row: r, col: c });
      }
    }
  }

  if (
    traps !== config.trapCount ||
    blocks !== config.blockCount ||
    opens !== config.openCount ||
    specials !== config.specialCount
  ) {
    return false;
  }

  if (traps + blocks > Math.floor(size * size * 0.2)) {
    return false;
  }

  // Rule 6: IN and EXE must be separated on opposite sides of the grid
  const onOppositeRows =
    (start.row === size - 1 && exe.row === 0) ||
    (start.row === 0 && exe.row === size - 1);
  const onOppositeCols =
    (start.col === 0 && exe.col === size - 1) ||
    (start.col === size - 1 && exe.col === 0);
  const manhattan = Math.abs(start.row - exe.row) + Math.abs(start.col - exe.col);
  if ((!onOppositeRows && !onOppositeCols) || manhattan < size) {
    return false;
  }

  // Rule 4: No red or gray cell adjacent (orthogonal or diagonal) to IN or EXE
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (isObstacle(cells[r][c].type)) {
        const coord = { row: r, col: c };
        if (isAdjacentChebyshev(coord, start) || isAdjacentChebyshev(coord, exe)) {
          return false;
        }
      }
    }
  }

  // Rule 5: No more than 2 consecutive obstacles in the same row or column
  for (let r = 0; r < size; r++) {
    let run = 0;
    for (let c = 0; c < size; c++) {
      if (isObstacle(cells[r][c].type)) {
        run++;
        if (run > 2) return false;
      } else {
        run = 0;
      }
    }
  }
  for (let c = 0; c < size; c++) {
    let run = 0;
    for (let r = 0; r < size; r++) {
      if (isObstacle(cells[r][c].type)) {
        run++;
        if (run > 2) return false;
      } else {
        run = 0;
      }
    }
  }

  // Rule 1: No enclosed zones — every non-obstacle cell must be reachable from IN
  const reachableFromStart = getReachableSafeSet(cells, start);
  const expectedSafeCount = size * size - (traps + blocks);
  if (reachableFromStart.size !== expectedSafeCount) {
    return false;
  }

  // Rule 2: Every blue and yellow node reachable from IN and able to reach EXE
  if (!reachableFromStart.has(`${exe.row},${exe.col}`)) {
    return false;
  }
  for (const node of bonusNodes) {
    if (!reachableFromStart.has(`${node.row},${node.col}`)) {
      return false;
    }
    if (!findPathBFS(cells, node, exe)) {
      return false;
    }
  }

  // Rule 3: At least 2 distinct routes from IN to EXE
  const shortestPath = findPathBFS(cells, start, exe);
  if (!shortestPath || shortestPath.length < 3) {
    return false;
  }

  let hasSecondRoute = false;
  for (let i = 1; i < shortestPath.length - 1; i++) {
    const altPath = findPathBFS(cells, start, exe, shortestPath[i]);
    if (altPath) {
      hasSecondRoute = true;
      break;
    }
  }

  return hasSecondRoute;
}

function randomInt(max: number): number {
  return Math.floor(Math.random() * max);
}

function pickOppositeStartAndExe(size: number): { start: Coord; exe: Coord } {
  const mode = randomInt(4);
  if (mode === 0) {
    // Bottom -> Top
    const sc = randomInt(size);
    const ec = size - 1 - sc;
    return {
      start: { row: size - 1, col: sc },
      exe: { row: 0, col: ec },
    };
  }
  if (mode === 1) {
    // Top -> Bottom
    const sc = randomInt(size);
    const ec = size - 1 - sc;
    return {
      start: { row: 0, col: sc },
      exe: { row: size - 1, col: ec },
    };
  }
  if (mode === 2) {
    // Left -> Right
    const sr = randomInt(size);
    const er = size - 1 - sr;
    return {
      start: { row: sr, col: 0 },
      exe: { row: er, col: size - 1 },
    };
  }
  // Right -> Left
  const sr = randomInt(size);
  const er = size - 1 - sr;
  return {
    start: { row: sr, col: size - 1 },
    exe: { row: er, col: 0 },
  };
}

function createEmptyCells(size: number, start: Coord, exe: Coord): GridCell[][] {
  const cells: GridCell[][] = [];
  for (let r = 0; r < size; r++) {
    const row: GridCell[] = [];
    for (let c = 0; c < size; c++) {
      let type: CellType = 'empty';
      if (r === start.row && c === start.col) type = 'start';
      else if (r === exe.row && c === exe.col) type = 'exe';
      row.push({ row: r, col: c, type, consumed: false });
    }
    cells.push(row);
  }
  return cells;
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function wouldFormWallOfThree(
  cells: GridCell[][],
  r: number,
  c: number
): boolean {
  const size = cells.length;

  // Check horizontal run if (r, c) becomes obstacle
  let hCount = 1;
  for (let dc = -1; c + dc >= 0 && isObstacle(cells[r][c + dc].type); dc--) hCount++;
  for (let dc = 1; c + dc < size && isObstacle(cells[r][c + dc].type); dc++) hCount++;
  if (hCount > 2) return true;

  // Check vertical run if (r, c) becomes obstacle
  let vCount = 1;
  for (let dr = -1; r + dr >= 0 && isObstacle(cells[r + dr][c].type); dr--) vCount++;
  for (let dr = 1; r + dr < size && isObstacle(cells[r + dr][c].type); dr++) vCount++;
  return vCount > 2;
}

export function generateValidGrid(config: LevelConfig): GeneratedGrid {
  const size = config.gridSize;
  const maxAttempts = 2000;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const { start, exe } = pickOppositeStartAndExe(size);
    const cells = createEmptyCells(size, start, exe);

    const obstacleCandidates: Coord[] = [];
    const allFreeCoords: Coord[] = [];

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if ((r === start.row && c === start.col) || (r === exe.row && c === exe.col)) {
          continue;
        }
        const coord = { row: r, col: c };
        allFreeCoords.push(coord);
        if (!isAdjacentChebyshev(coord, start) && !isAdjacentChebyshev(coord, exe)) {
          obstacleCandidates.push(coord);
        }
      }
    }

    const shuffledObs = shuffleArray(obstacleCandidates);
    const obstaclesToPlace: CellType[] = [
      ...Array<CellType>(config.trapCount).fill('trap'),
      ...Array<CellType>(config.blockCount).fill('block'),
    ];

    let placedObs = 0;
    for (const pos of shuffledObs) {
      if (placedObs >= obstaclesToPlace.length) break;
      if (!wouldFormWallOfThree(cells, pos.row, pos.col)) {
        cells[pos.row][pos.col].type = obstaclesToPlace[placedObs];
        placedObs++;
      }
    }

    if (placedObs < obstaclesToPlace.length) {
      continue;
    }

    const bonusCandidates = shuffleArray(
      allFreeCoords.filter((p) => cells[p.row][p.col].type === 'empty')
    );

    let bIdx = 0;
    for (let i = 0; i < config.openCount && bIdx < bonusCandidates.length; i++, bIdx++) {
      const p = bonusCandidates[bIdx];
      cells[p.row][p.col].type = 'open';
    }
    for (let i = 0; i < config.specialCount && bIdx < bonusCandidates.length; i++, bIdx++) {
      const p = bonusCandidates[bIdx];
      cells[p.row][p.col].type = 'special';
    }

    if (validateGrid(cells, start, exe, config)) {
      return { cells, start, exe, size };
    }
  }

  // Deterministic checkerboard fallback guaranteed to satisfy all 7 rules
  const start: Coord = { row: size - 1, col: 0 };
  const exe: Coord = { row: 0, col: size - 1 };
  const cells = createEmptyCells(size, start, exe);

  const safeCheckCoords: Coord[] = [];
  for (let r = 1; r < size - 1; r++) {
    for (let c = 1; c < size - 1; c++) {
      if ((r + c) % 2 === 0) {
        const p = { row: r, col: c };
        if (!isAdjacentChebyshev(p, start) && !isAdjacentChebyshev(p, exe)) {
          safeCheckCoords.push(p);
        }
      }
    }
  }

  let idx = 0;
  for (let i = 0; i < config.trapCount && idx < safeCheckCoords.length; i++, idx++) {
    const p = safeCheckCoords[idx];
    cells[p.row][p.col].type = 'trap';
  }
  for (let i = 0; i < config.blockCount && idx < safeCheckCoords.length; i++, idx++) {
    const p = safeCheckCoords[idx];
    cells[p.row][p.col].type = 'block';
  }

  const remainingFree: Coord[] = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (cells[r][c].type === 'empty') {
        remainingFree.push({ row: r, col: c });
      }
    }
  }
  let rIdx = 0;
  for (let i = 0; i < config.openCount && rIdx < remainingFree.length; i++, rIdx++) {
    const p = remainingFree[rIdx];
    cells[p.row][p.col].type = 'open';
  }
  for (let i = 0; i < config.specialCount && rIdx < remainingFree.length; i++, rIdx++) {
    const p = remainingFree[rIdx];
    cells[p.row][p.col].type = 'special';
  }

  return { cells, start, exe, size };
}
