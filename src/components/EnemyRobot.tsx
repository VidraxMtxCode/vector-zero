import React from 'react';
import { DamagePopup } from '../types/game';

interface EnemyRobotProps {
  level: number;
  enemyName: string;
  hp: number;
  maxHp: number;
  isHit: boolean;
  damagePopup: DamagePopup | null;
}

export const EnemyRobot: React.FC<EnemyRobotProps> = ({
  level,
  enemyName,
  hp,
  maxHp,
  isHit,
  damagePopup,
}) => {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  const isCritical = pct <= 30;

  return (
    <section
      aria-label={`Enemigo ${enemyName}`}
      className="relative w-full rounded-xl border border-yellow-400/30 bg-[#0b121e]/90 px-4 py-3 shadow-[0_0_24px_rgba(250,204,21,0.08)]"
    >
      <div className="flex items-center gap-3.5">
        {/* Custom Sci-Fi Robot SVG Silhouette */}
        <div
          className={`relative shrink-0 w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center rounded-lg border border-cyan-400/25 bg-[#06090f] ${
            isHit ? 'animate-robot-hit border-red-400/70' : ''
          }`}
        >
          <svg
            viewBox="0 0 96 96"
            className="w-14 h-14 sm:w-16 sm:h-16"
            aria-hidden="true"
          >
            {/* Antenna / Crown scales subtly with level */}
            <line
              x1="48"
              y1="6"
              x2="48"
              y2="16"
              stroke={isCritical ? '#EF4444' : '#22D3EE'}
              strokeWidth="3"
              strokeLinecap="round"
            />
            <circle
              cx="48"
              cy="6"
              r="3.5"
              fill={isCritical ? '#EF4444' : '#FACC15'}
            />
            {level >= 3 && (
              <>
                <path d="M24 22 L16 12 L28 18 Z" fill="#FACC15" fillOpacity="0.7" />
                <path d="M72 22 L80 12 L68 18 Z" fill="#FACC15" fillOpacity="0.7" />
              </>
            )}

            {/* Shoulders / Armor */}
            <path
              d="M16 62 L24 52 L72 52 L80 62 L84 82 L68 86 L28 86 L12 82 Z"
              fill="#111C2D"
              stroke="#FACC15"
              strokeOpacity="0.55"
              strokeWidth="2"
            />

            {/* Chest Core */}
            <polygon
              points="48,60 58,70 48,80 38,70"
              fill="#06090F"
              stroke={isCritical ? '#EF4444' : '#22D3EE'}
              strokeWidth="2.2"
            />
            <circle
              cx="48"
              cy="70"
              r="3.5"
              fill={isCritical ? '#EF4444' : '#22D3EE'}
            />

            {/* Head Chassis */}
            <path
              d="M26 22 L34 15 L62 15 L70 22 L72 44 L62 50 L34 50 L24 44 Z"
              fill="#0F172A"
              stroke={isHit ? '#EF4444' : '#22D3EE'}
              strokeWidth="2.2"
            />

            {/* Visor */}
            <rect
              x="31"
              y="26"
              width="34"
              height="10"
              rx="3"
              fill="#06090F"
              stroke="#FACC15"
              strokeOpacity="0.45"
              strokeWidth="1.5"
            />
            {/* Glowing Eyes */}
            <rect
              x="35"
              y="29"
              width="10"
              height="4"
              rx="1.5"
              fill={isHit ? '#FFFFFF' : isCritical ? '#EF4444' : '#FACC15'}
            />
            <rect
              x="51"
              y="29"
              width="10"
              height="4"
              rx="1.5"
              fill={isHit ? '#FFFFFF' : isCritical ? '#EF4444' : '#FACC15'}
            />
            {/* Mouth Grille */}
            <line x1="38" y1="43" x2="58" y2="43" stroke="#22D3EE" strokeOpacity="0.6" strokeWidth="2" strokeDasharray="3 3" />
          </svg>
        </div>

        {/* Enemy Name + Animated HP Bar */}
        <div className="flex-1 min-w-0">
          <div className="flex items-baseline justify-between gap-2 mb-1.5">
            <h2 className="font-display text-sm sm:text-base font-bold tracking-wide text-yellow-300 truncate">
              {enemyName}
            </h2>
            <span className="font-mono-hud text-xs sm:text-sm font-bold text-slate-200 whitespace-nowrap shrink-0">
              HP {hp} / {maxHp}
            </span>
          </div>

          <div
            className="relative h-3.5 w-full overflow-hidden rounded-md border border-yellow-400/35 bg-[#06090f]"
            role="progressbar"
            aria-valuenow={hp}
            aria-valuemin={0}
            aria-valuemax={maxHp}
          >
            <div
              className={`h-full transition-all duration-300 ease-out ${
                isCritical
                  ? 'bg-gradient-to-r from-red-600 to-rose-400 shadow-[0_0_12px_rgba(239,68,68,0.8)]'
                  : 'bg-gradient-to-r from-cyan-500 to-yellow-400 shadow-[0_0_12px_rgba(34,211,238,0.6)]'
              }`}
              style={{ width: `${pct}%` }}
            />
          </div>

          <div className="mt-1.5 flex items-center justify-between text-xs text-slate-400">
            <span>Nivel {level} de 5</span>
            <span className={isCritical ? 'text-red-400 font-medium' : 'text-cyan-300/90'}>
              {isCritical ? 'Núcleo crítico' : 'Sistema protegido'}
            </span>
          </div>
        </div>
      </div>

      {/* Big Animated Floating Damage Popup */}
      {damagePopup && (
        <div
          key={damagePopup.id}
          aria-live="assertive"
          className="pointer-events-none absolute inset-x-0 -bottom-5 z-30 flex justify-center"
        >
          <div className="animate-damage-pop rounded-lg border border-cyan-300/60 bg-[#06090f]/95 px-4 py-1.5 shadow-[0_0_24px_rgba(34,211,238,0.65)]">
            <span className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-cyan-300 drop-shadow-[0_0_12px_rgba(34,211,238,0.9)]">
              {damagePopup.amount} damage
            </span>
          </div>
        </div>
      )}
    </section>
  );
};
