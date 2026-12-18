import React from 'react';
import { Play, Volume2, VolumeX } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';

interface StartScreenProps {
  isMuted: boolean;
  onToggleMute: () => void;
  onStart: () => void;
}

export const StartScreen: React.FC<StartScreenProps> = ({
  isMuted,
  onToggleMute,
  onStart,
}) => {
  return (
    <div className="min-h-dvh w-full flex flex-col justify-between px-5 py-6 max-w-xl mx-auto">
      {/* Top utility row */}
      <header className="flex items-center justify-between gap-4">
        <PWAInstallButton compact />
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={isMuted ? 'Activar sonido' : 'Silenciar sonido'}
          className="ml-auto inline-flex items-center gap-2 min-h-[44px] px-3 rounded-lg border border-yellow-400/30 bg-[#0b121e]/80 text-xs font-medium text-slate-300 hover:text-white hover:border-yellow-400/60 transition whitespace-nowrap shrink-0"
        >
          {isMuted ? (
            <VolumeX className="w-4 h-4 text-slate-400" />
          ) : (
            <Volume2 className="w-4 h-4 text-cyan-300" />
          )}
          <span>{isMuted ? 'Silenciado' : 'Sonido'}</span>
        </button>
      </header>

      {/* Hero Core */}
      <main className="flex-1 flex flex-col items-center justify-center text-center py-8">
        {/* Holographic Grid Emblem */}
        <div className="mb-7 relative flex items-center justify-center w-24 h-24 rounded-2xl border border-yellow-400/50 bg-[#0b121e]/90 shadow-[0_0_32px_rgba(250,204,21,0.18)]">
          <svg
            viewBox="0 0 96 96"
            className="w-16 h-16"
            aria-hidden="true"
          >
            <rect
              x="12"
              y="12"
              width="72"
              height="72"
              rx="8"
              fill="none"
              stroke="#FACC15"
              strokeOpacity="0.45"
              strokeWidth="2"
            />
            <line x1="36" y1="12" x2="36" y2="84" stroke="#FACC15" strokeOpacity="0.2" strokeWidth="1.5" />
            <line x1="60" y1="12" x2="60" y2="84" stroke="#FACC15" strokeOpacity="0.2" strokeWidth="1.5" />
            <line x1="12" y1="36" x2="84" y2="36" stroke="#FACC15" strokeOpacity="0.2" strokeWidth="1.5" />
            <line x1="12" y1="60" x2="84" y2="60" stroke="#FACC15" strokeOpacity="0.2" strokeWidth="1.5" />
            <path
              d="M24 72 L24 48 L48 48 L48 24 L72 24"
              fill="none"
              stroke="#22D3EE"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="24" cy="72" r="5" fill="#FACC15" />
            <circle cx="72" cy="24" r="6" fill="#10B981" />
          </svg>
        </div>

        <h1 className="font-display text-5xl sm:text-6xl font-bold tracking-tight text-yellow-300 drop-shadow-[0_0_20px_rgba(250,204,21,0.35)] text-balance">
          VECTOR ZERO
        </h1>

        <p className="mt-4 font-mono-hud text-base sm:text-lg text-cyan-300 tracking-wide">
          Para Toni — acceso concedido
        </p>

        <p className="mt-3 max-w-sm text-sm sm:text-base text-slate-300 leading-relaxed">
          Infiltra 5 núcleos de seguridad conectando el inicio con el nodo EXE antes de que se agote el tiempo.
        </p>

        <div className="mt-8 w-full max-w-xs">
          <button
            type="button"
            onClick={onStart}
            className="w-full min-h-[54px] inline-flex items-center justify-center gap-3 rounded-xl bg-yellow-400 px-6 py-3.5 font-display text-lg font-bold tracking-wider text-slate-950 shadow-[0_0_28px_rgba(250,204,21,0.45)] hover:bg-yellow-300 active:scale-[0.98] transition whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
          >
            <Play className="w-5 h-5 fill-slate-950 shrink-0" />
            <span>JUGAR</span>
          </button>
        </div>
      </main>

      <footer className="text-center text-xs text-slate-500">
        Desliza en móvil · Flechas o WASD en ordenador
      </footer>
    </div>
  );
};
