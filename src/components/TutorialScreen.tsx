import React from 'react';
import { ArrowLeft, Play, Shield, TriangleAlert, Zap } from 'lucide-react';

interface TutorialScreenProps {
  onBack: () => void;
  onContinue: () => void;
}

export const TutorialScreen: React.FC<TutorialScreenProps> = ({
  onBack,
  onContinue,
}) => {
  return (
    <div className="min-h-dvh w-full flex flex-col justify-between px-5 py-5 max-w-xl mx-auto">
      <header className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 min-h-[44px] px-3 rounded-lg border border-slate-700/80 bg-[#0b121e]/80 text-sm text-slate-300 hover:text-white hover:border-cyan-400/50 transition whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver</span>
        </button>
        <span className="font-mono-hud text-xs text-cyan-300 tracking-wide">
          PROTOCOLO DE INFILTRACIÓN
        </span>
      </header>

      <main className="flex-1 flex flex-col justify-center py-4">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-yellow-300 text-balance">
          Guía rápida de nodos
        </h1>
        <p className="mt-1.5 text-sm text-slate-300 leading-relaxed">
          Conecta <strong className="text-yellow-300">IN</strong> con <strong className="text-emerald-300">EXE</strong>. Puedes retroceder un paso o pulsar <strong className="text-cyan-300">RESET</strong>, pero sin cruzarte con tu camino.
        </p>

        {/* Legend Grid */}
        <div className="mt-5 space-y-2.5">
          <div className="flex items-center gap-3.5 rounded-xl border border-emerald-400/35 bg-[#0b121e]/90 p-3">
            <div className="w-11 h-11 shrink-0 rounded-md border border-emerald-400 bg-emerald-500/20 flex items-center justify-center font-mono-hud text-xs font-bold text-emerald-300">
              EXE
            </div>
            <div>
              <p className="text-sm font-semibold text-emerald-300">Objetivo verde (EXE)</p>
              <p className="text-xs text-slate-300">Ejecuta el ataque: 100 × multiplicador de daño.</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-xl border border-cyan-400/35 bg-[#0b121e]/90 p-3">
            <div className="w-11 h-11 shrink-0 rounded-md border border-cyan-400 bg-sky-500/20 flex flex-col items-center justify-center leading-none">
              <span className="font-mono-hud text-[8px] font-bold text-cyan-300">OPEN</span>
              <span className="font-mono-hud text-[10px] font-bold text-white">+1</span>
            </div>
            <div>
              <p className="text-sm font-semibold text-cyan-300">Nodo azul (OPEN)</p>
              <p className="text-xs text-slate-300">Suma +1 al multiplicador de daño en este intento.</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-xl border border-yellow-400/35 bg-[#0b121e]/90 p-3">
            <div className="w-11 h-11 shrink-0 rounded-md border border-yellow-300 bg-yellow-400/20 flex items-center justify-center">
              <Zap className="w-5 h-5 text-yellow-300" />
            </div>
            <div>
              <p className="text-sm font-semibold text-yellow-300">Nodo amarillo (Especial)</p>
              <p className="text-xs text-slate-300">Efecto aleatorio: +3 segundos, daño ×2 o escudo.</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-xl border border-red-500/35 bg-[#0b121e]/90 p-3">
            <div className="w-11 h-11 shrink-0 rounded-md border border-red-500 bg-red-950/60 flex items-center justify-center">
              <TriangleAlert className="w-5 h-5 text-red-400" />
            </div>
            <div>
              <p className="text-sm font-semibold text-red-400">Trampa roja (Triángulo)</p>
              <p className="text-xs text-slate-300">Falla el hackeo, pierdes 3s y 1 vida (salvo con escudo <Shield className="inline w-3.5 h-3.5 text-yellow-300" />).</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-xl border border-slate-600/50 bg-[#0b121e]/90 p-3">
            <div className="w-11 h-11 shrink-0 rounded-md border border-slate-500 bg-slate-700/70 flex items-center justify-center">
              <div className="w-5 h-5 rounded-sm bg-slate-500/50 border border-slate-400/40" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-200">Bloqueo gris</p>
              <p className="text-xs text-slate-300">Muro sólido. No se puede atravesar.</p>
            </div>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-cyan-400/25 bg-cyan-500/10 px-4 py-3 text-xs sm:text-sm text-cyan-100">
          Controles: desliza el dedo sobre la rejilla en móvil o usa las flechas / WASD en ordenador.
        </div>
      </main>

      <footer className="pt-2">
        <button
          type="button"
          onClick={onContinue}
          className="w-full min-h-[52px] inline-flex items-center justify-center gap-2.5 rounded-xl bg-cyan-400 px-6 py-3 font-display text-lg font-bold tracking-wide text-slate-950 shadow-[0_0_24px_rgba(34,211,238,0.4)] hover:bg-cyan-300 active:scale-[0.98] transition whitespace-nowrap"
        >
          <Play className="w-5 h-5 fill-slate-950 shrink-0" />
          <span>EMPEZAR HACKEO</span>
        </button>
      </footer>
    </div>
  );
};
