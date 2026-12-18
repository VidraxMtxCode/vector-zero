import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  compact = false,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        aria-label="Instalar aplicación"
        className={`inline-flex items-center justify-center gap-2 rounded-lg border border-cyan-400/50 bg-cyan-500/15 text-cyan-200 hover:bg-cyan-500/25 active:scale-[0.98] transition whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
          compact ? 'min-h-[44px] min-w-[44px] px-3 text-xs font-medium' : 'min-h-[44px] px-4 py-2 text-sm font-medium'
        }`}
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>{compact ? 'Instalar' : 'Instalar app'}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          aria-label="Cómo instalar en iOS"
          className={`inline-flex items-center justify-center gap-2 rounded-lg border border-yellow-400/40 bg-yellow-400/10 text-yellow-200 hover:bg-yellow-400/20 active:scale-[0.98] transition whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400 ${
            compact ? 'min-h-[44px] min-w-[44px] px-3 text-xs font-medium' : 'min-h-[44px] px-4 py-2 text-sm font-medium'
          }`}
        >
          <Share className="w-4 h-4 shrink-0" />
          <span>{compact ? 'Instalar' : 'Instalar en iPhone'}</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
          >
            <div className="w-full max-w-sm rounded-2xl border border-cyan-400/40 bg-[#0b121e] p-6 shadow-2xl shadow-cyan-950/60">
              <div className="flex items-center justify-between gap-4">
                <h3
                  id="ios-install-title"
                  className="font-display text-lg font-bold text-yellow-300"
                >
                  Instalar en iPhone / iPad
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Cerrar guía"
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/70 transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <ol className="mt-4 space-y-3 text-sm text-slate-300 leading-relaxed">
                <li>
                  1. Pulsa el botón <strong className="text-cyan-300">Compartir</strong> en la barra inferior de Safari.
                </li>
                <li>
                  2. Desliza hacia abajo y selecciona <strong className="text-yellow-300">Añadir a pantalla de inicio</strong>.
                </li>
                <li>
                  3. Confirma con <strong className="text-white">Añadir</strong> para jugar sin conexión a pantalla completa.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-6 w-full min-h-[44px] rounded-lg bg-cyan-500/20 border border-cyan-400/50 text-cyan-200 font-medium text-sm hover:bg-cyan-500/30 transition"
              >
                Entendido
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
