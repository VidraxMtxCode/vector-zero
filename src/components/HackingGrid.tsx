import React, { useRef } from 'react';
import { Shield, TriangleAlert, Zap } from 'lucide-react';
import { Coord, GridCell } from '../types/game';

interface HackingGridProps {
  cells: GridCell[][];
  path: Coord[];
  cursor: Coord;
  isLocked: boolean;
  isInterference?: boolean;
  onStepDirection: (dr: number, dc: number) => void;
}

export const HackingGrid: React.FC<HackingGridProps> = ({
  cells,
  path,
  cursor,
  isLocked,
  isInterference = false,
  onStepDirection,
}) => {
  const size = cells.length;
  const swipeOriginRef = useRef<{ x: number; y: number } | null>(null);

  const isVisited = (r: number, c: number) =>
    path.some((p) => p.row === r && p.col === c);

  const isCursor = (r: number, c: number) =>
    cursor.row === r && cursor.col === c;

  // Touch / Pointer swipe gesture handler (continuous multi-cell or single swipe)
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isLocked) return;
    swipeOriginRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isLocked || !swipeOriginRef.current) return;
    const dx = e.clientX - swipeOriginRef.current.x;
    const dy = e.clientY - swipeOriginRef.current.y;
    const threshold = 26;

    if (Math.abs(dx) < threshold && Math.abs(dy) < threshold) {
      return;
    }

    if (Math.abs(dx) > Math.abs(dy)) {
      onStepDirection(0, dx > 0 ? 1 : -1);
    } else {
      onStepDirection(dy > 0 ? 1 : -1, 0);
    }
    // Reset origin to allow smooth continuous dragging across adjacent cells
    swipeOriginRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUpOrCancel = () => {
    swipeOriginRef.current = null;
  };

  const handleCellTap = (r: number, c: number) => {
    if (isLocked) return;
    const dr = r - cursor.row;
    const dc = c - cursor.col;
    if (Math.abs(dr) + Math.abs(dc) === 1) {
      onStepDirection(dr, dc);
    }
  };

  // Compute glowing SVG polyline points across cell centers in percentage coordinates (0..100)
  const svgPoints = path
    .map((p) => {
      const x = ((p.col + 0.5) / size) * 100;
      const y = ((p.row + 0.5) / size) * 100;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUpOrCancel}
      onPointerCancel={handlePointerUpOrCancel}
      style={{ touchAction: 'none' }}
      className="relative w-full max-w-[390px] sm:max-w-[430px] aspect-square mx-auto select-none rounded-xl border-2 border-yellow-400/75 bg-[#06090f]/95 p-2 shadow-[0_0_28px_rgba(250,204,21,0.18),inset_0_0_18px_rgba(34,211,238,0.08)]"
    >
      {/* Glowing Vector Path SVG Layer */}
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-2 h-[calc(100%-1rem)] w-[calc(100%-1rem)] z-10"
        aria-hidden="true"
      >
        {path.length > 1 && (
          <>
            <polyline
              points={svgPoints}
              fill="none"
              stroke="#22D3EE"
              strokeOpacity="0.35"
              strokeWidth={size >= 8 ? 3.2 : 3.8}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <polyline
              points={svgPoints}
              fill="none"
              stroke="#67E8F9"
              strokeWidth={size >= 8 ? 1.4 : 1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        )}
      </svg>

      {/* Square Grid Cells */}
      <div
        className="relative z-20 grid h-full w-full gap-1 sm:gap-1.5"
        style={{
          gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${size}, minmax(0, 1fr))`,
        }}
      >
        {cells.flat().map((cell) => {
          const visited = isVisited(cell.row, cell.col);
          const active = isCursor(cell.row, cell.col);
          const prevCell = path.length >= 2 ? path[path.length - 2] : null;
          const isBacktrackTarget =
            prevCell !== null &&
            prevCell.row === cell.row &&
            prevCell.col === cell.col;
          const isAdjacent =
            Math.abs(cell.row - cursor.row) + Math.abs(cell.col - cursor.col) === 1;

          let cellStyle =
            'border-yellow-400/30 bg-[#0d1522]/85 text-slate-300';
          let content: React.ReactNode = null;

          if (cell.type === 'block') {
            cellStyle =
              'border-slate-600/80 bg-slate-700/70 text-slate-400 cursor-not-allowed';
            content = (
              <div
                className="w-3/5 h-3/5 rounded-sm bg-slate-500/45 border border-slate-400/40"
                aria-label="Bloqueo"
              />
            );
          } else if (cell.type === 'trap') {
            cellStyle =
              'border-red-500/75 bg-red-950/55 text-red-400 shadow-[inset_0_0_10px_rgba(239,68,68,0.22)]';
            content = (
              <TriangleAlert
                className="w-4 h-4 sm:w-5 sm:h-5 text-red-400 drop-shadow-[0_0_6px_rgba(239,68,68,0.75)]"
                aria-label="Trampa roja"
              />
            );
          } else if (cell.type === 'exe') {
            cellStyle =
              'border-emerald-400 bg-emerald-500/20 text-emerald-300 shadow-[0_0_14px_rgba(16,185,129,0.45),inset_0_0_12px_rgba(16,185,129,0.25)]';
            content = (
              <span className="font-mono-hud text-[10px] sm:text-xs font-bold tracking-wider text-emerald-300">
                EXE
              </span>
            );
          } else if (cell.type === 'start') {
            cellStyle = visited
              ? 'border-yellow-400/80 bg-yellow-400/15 text-yellow-300'
              : 'border-yellow-400/70 bg-yellow-400/10 text-yellow-300';
            content = (
              <span className="font-mono-hud text-[9px] sm:text-[10px] font-bold text-yellow-300">
                IN
              </span>
            );
          } else if (cell.type === 'open') {
            if (visited) {
              cellStyle =
                'border-cyan-400/50 bg-cyan-500/15 text-cyan-200/70 animate-cell-collect';
              content = (
                <span className="font-mono-hud text-[9px] font-bold text-cyan-300/70">
                  +1
                </span>
              );
            } else {
              cellStyle =
                'border-cyan-400/80 bg-sky-500/20 text-cyan-200 shadow-[inset_0_0_12px_rgba(34,211,238,0.25)]';
              content = (
                <div className="flex flex-col items-center leading-none">
                  <span className="font-mono-hud text-[8px] sm:text-[9px] font-bold text-cyan-300">
                    OPEN
                  </span>
                  <span className="font-mono-hud text-[9px] sm:text-[10px] font-bold text-white mt-0.5">
                    +1
                  </span>
                </div>
              );
            }
          } else if (cell.type === 'special') {
            if (visited) {
              cellStyle =
                'border-yellow-300/50 bg-yellow-400/15 text-yellow-200/70 animate-cell-collect';
              content = (
                <Shield className="w-3.5 h-3.5 text-yellow-300/60" />
              );
            } else {
              cellStyle =
                'border-yellow-300 bg-yellow-400/20 text-yellow-200 shadow-[inset_0_0_12px_rgba(250,204,21,0.3)]';
              content = (
                <Zap
                  className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-300 drop-shadow-[0_0_6px_rgba(250,204,21,0.8)]"
                  aria-label="Nodo especial"
                />
              );
            }
          } else if (visited) {
            cellStyle =
              'border-cyan-400/60 bg-cyan-500/15 text-cyan-200';
          }

          return (
            <button
              key={`${cell.row}-${cell.col}`}
              type="button"
              onClick={() => handleCellTap(cell.row, cell.col)}
              disabled={cell.type === 'block' || isLocked}
              aria-label={`Fila ${cell.row + 1} Columna ${cell.col + 1} ${cell.type}`}
              className={`relative flex items-center justify-center rounded-md border transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${cellStyle} ${
                isAdjacent && (!visited || isBacktrackTarget) && cell.type !== 'block'
                  ? 'hover:border-cyan-300/90 active:scale-95'
                  : ''
              } ${
                active
                  ? 'ring-2 ring-cyan-300 shadow-[0_0_18px_rgba(34,211,238,0.85)] scale-[1.03]'
                  : ''
              }`}
            >
              {content}

              {/* Active Cursor Reticle */}
              {active && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-1 rounded border border-cyan-200/90 shadow-[inset_0_0_8px_rgba(103,232,249,0.75)]"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Red Trap Interference Overlay (1.5s lock) */}
      {isInterference && (
        <div
          aria-hidden="true"
          className="animate-interference pointer-events-none absolute inset-0 z-30 flex items-center justify-center rounded-xl border-2 border-red-500/90"
        >
          <div className="rounded-lg border border-red-400/80 bg-[#06090f]/90 px-4 py-2 font-mono-hud text-xs sm:text-sm font-bold tracking-widest text-red-300 shadow-[0_0_24px_rgba(239,68,68,0.65)]">
            INTERFERENCIA DE SEÑAL
          </div>
        </div>
      )}
    </div>
  );
};
