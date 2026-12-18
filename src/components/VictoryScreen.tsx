import React from 'react';
import { RotateCcw, ShieldCheck } from 'lucide-react';

interface VictoryScreenProps {
  onPlayAgain: () => void;
}

export const VictoryScreen: React.FC<VictoryScreenProps> = ({ onPlayAgain }) => {
  return (
    <div className="min-h-dvh w-full flex flex-col items-center justify-center px-5 py-8 max-w-xl mx-auto text-center">
      <div className="w-full rounded-2xl border border-emerald-400/50 bg-[#0b121e]/95 p-6 sm:p-8 shadow-[0_0_48px_rgba(16,185,129,0.22)]">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-400/60 bg-emerald-500/15 text-emerald-300 shadow-[0_0_24px_rgba(16,185,129,0.35)]">
          <ShieldCheck className="w-9 h-9" />
        </div>

        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-wide text-emerald-300 drop-shadow-[0_0_16px_rgba(16,185,129,0.5)] text-balance">
          SISTEMA HACKEADO
        </h1>

        <div className="mt-5 rounded-xl border border-yellow-400/35 bg-[#06090f]/90 p-5">
          <p className="font-mono-hud text-base sm:text-lg text-yellow-200 leading-relaxed">
            ACCESO CONCEDIDO. Has hackeado el sistema y también este regalo. Felices fiestas 🎄
          </p>
        </div>

        <div className="mt-4 flex items-center justify-center gap-3 text-xs text-slate-400">
          <span>5 / 5 núcleos superados</span>
          <span aria-hidden="true">·</span>
          <span>VECTOR ZERO</span>
        </div>

        <button
          type="button"
          onClick={onPlayAgain}
          className="mt-7 w-full min-h-[50px] inline-flex items-center justify-center gap-2.5 rounded-xl bg-yellow-400 px-6 py-3 font-display text-base font-bold tracking-wide text-slate-950 shadow-[0_0_24px_rgba(250,204,21,0.35)] hover:bg-yellow-300 active:scale-[0.98] transition whitespace-nowrap"
        >
          <RotateCcw className="w-4 h-4 shrink-0" />
          <span>Jugar de nuevo</span>
        </button>
      </div>
    </div>
  );
};
