import React from 'react';
import { RotateCcw, TriangleAlert } from 'lucide-react';

interface GameOverOverlayProps {
  level: number;
  enemyName: string;
  onRetryLevel: () => void;
}

export const GameOverOverlay: React.FC<GameOverOverlayProps> = ({
  level,
  enemyName,
  onRetryLevel,
}) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="gameover-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-5"
    >
      <div className="w-full max-w-sm rounded-2xl border border-red-500/60 bg-[#0b121e] p-6 text-center shadow-[0_0_40px_rgba(239,68,68,0.3)]">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl border border-red-500/50 bg-red-500/15 text-red-400">
          <TriangleAlert className="w-8 h-8" />
        </div>

        <h2
          id="gameover-title"
          className="font-display text-3xl font-bold tracking-wider text-red-400 drop-shadow-[0_0_12px_rgba(239,68,68,0.55)]"
        >
          GAME OVER
        </h2>

        <p className="mt-2 text-sm text-slate-300">
          Te has quedado sin vidas frente a <strong className="text-yellow-300">{enemyName}</strong> (Nivel {level}).
        </p>

        <button
          type="button"
          onClick={onRetryLevel}
          className="mt-6 w-full min-h-[50px] inline-flex items-center justify-center gap-2 rounded-xl bg-red-500 px-5 py-3 font-display text-base font-bold tracking-wide text-white shadow-[0_0_20px_rgba(239,68,68,0.4)] hover:bg-red-400 active:scale-[0.98] transition whitespace-nowrap"
        >
          <RotateCcw className="w-4 h-4 shrink-0" />
          <span>Reintentar</span>
        </button>
      </div>
    </div>
  );
};
