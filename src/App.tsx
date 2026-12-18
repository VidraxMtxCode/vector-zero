import { useCallback, useEffect, useRef, useState } from 'react';
import { Heart, RotateCcw, Shield, Timer, Volume2, VolumeX, Zap } from 'lucide-react';
import { EnemyRobot } from './components/EnemyRobot';
import { GameOverOverlay } from './components/GameOverOverlay';
import { HackingGrid } from './components/HackingGrid';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { StartScreen } from './components/StartScreen';
import { TutorialScreen } from './components/TutorialScreen';
import { VictoryScreen } from './components/VictoryScreen';
import {
  Coord,
  DamagePopup,
  GridCell,
  ScreenState,
  SpecialEffectType,
  SpecialToast,
} from './types/game';
import { generateValidGrid, getLevelConfig } from './utils/gridGenerator';
import { soundEngine } from './utils/soundEngine';

const MAX_LIVES = 3;

export default function App() {
  const [screen, setScreen] = useState<ScreenState>('START');
  const [isMuted, setIsMuted] = useState<boolean>(() => soundEngine.isMuted());

  // Progression state
  const [level, setLevel] = useState<number>(1);
  const [lives, setLives] = useState<number>(MAX_LIVES);
  const [enemyHp, setEnemyHp] = useState<number>(() => getLevelConfig(1).enemyMaxHp);

  // Active grid & attempt state
  const [cells, setCells] = useState<GridCell[][]>(() => generateValidGrid(getLevelConfig(1)).cells);
  const [path, setPath] = useState<Coord[]>([]);
  const [cursor, setCursor] = useState<Coord>({ row: 0, col: 0 });
  const [specialRoles, setSpecialRoles] = useState<Record<string, SpecialEffectType>>({});
  const [spentShieldCoords, setSpentShieldCoords] = useState<Set<string>>(() => new Set());
  const [timeLeft, setTimeLeft] = useState<number>(getLevelConfig(1).timerSeconds);
  const [maxTime, setMaxTime] = useState<number>(getLevelConfig(1).timerSeconds);

  // Transient feedback state
  const [isLocked, setIsLocked] = useState<boolean>(false);
  const [isInterference, setIsInterference] = useState<boolean>(false);
  const [isShaking, setIsShaking] = useState<boolean>(false);
  const [isRobotHit, setIsRobotHit] = useState<boolean>(false);
  const [damagePopup, setDamagePopup] = useState<DamagePopup | null>(null);
  const [specialToast, setSpecialToast] = useState<SpecialToast | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const timeoutRef = useRef<number | null>(null);
  const popupIdRef = useRef<number>(1);
  const startCoordRef = useRef<Coord>({ row: 0, col: 0 });
  const timeBonusClaimedRef = useRef<Set<string>>(new Set());

  const levelConfig = getLevelConfig(level);

  // Derived purely from current path (Rule 1, 2, 4)
  const blueInPath = path.filter(
    (p) => cells[p.row]?.[p.col]?.type === 'open'
  ).length;
  const doubleMultInPath = path.filter((p) => {
    const key = `${p.row},${p.col}`;
    return (
      cells[p.row]?.[p.col]?.type === 'special' &&
      specialRoles[key] === 'DOUBLE_MULT'
    );
  }).length;
  const multiplier = (1 + blueInPath) * Math.pow(2, doubleMultInPath);

  const activeShieldKey = path
    .map((p) => `${p.row},${p.col}`)
    .find((key) => {
      const [r, c] = key.split(',').map(Number);
      return (
        cells[r]?.[c]?.type === 'special' &&
        specialRoles[key] === 'SHIELD' &&
        !spentShieldCoords.has(key)
      );
    });
  const hasShield = activeShieldKey !== undefined;

  const clearPendingTransition = () => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  const spawnFreshGridForLevel = useCallback((lvl: number) => {
    const cfg = getLevelConfig(lvl);
    const generated = generateValidGrid(cfg);
    startCoordRef.current = generated.start;
    timeBonusClaimedRef.current = new Set();
    setCells(generated.cells);
    setCursor(generated.start);
    setPath([generated.start]);
    setSpecialRoles({});
    setSpentShieldCoords(new Set());
    setTimeLeft(cfg.timerSeconds);
    setMaxTime(cfg.timerSeconds);
    setIsLocked(false);
    setIsInterference(false);
    setStatusMessage(null);
  }, []);

  const handleResetPath = useCallback(() => {
    if (screen !== 'PLAYING' || isLocked || path.length <= 1) return;
    soundEngine.playMove();
    setCursor(startCoordRef.current);
    setPath([startCoordRef.current]);
  }, [screen, isLocked, path.length]);

  const startLevel = useCallback(
    (lvl: number) => {
      clearPendingTransition();
      const cfg = getLevelConfig(lvl);
      setLevel(lvl);
      setLives(MAX_LIVES);
      setEnemyHp(cfg.enemyMaxHp);
      setDamagePopup(null);
      setSpecialToast(null);
      setIsShaking(false);
      setIsRobotHit(false);
      spawnFreshGridForLevel(lvl);
      setScreen('PLAYING');
    },
    [spawnFreshGridForLevel]
  );

  const handleToggleMute = () => {
    const nextMuted = soundEngine.toggleMute();
    setIsMuted(nextMuted);
  };

  const triggerShake = () => {
    setIsShaking(false);
    window.requestAnimationFrame(() => setIsShaking(true));
    window.setTimeout(() => setIsShaking(false), 450);
  };

  const showToast = (effect: SpecialEffectType, label: string) => {
    popupIdRef.current += 1;
    const id = popupIdRef.current;
    setSpecialToast({ id, effect, label });
    window.setTimeout(() => {
      setSpecialToast((prev) => (prev?.id === id ? null : prev));
    }, 1350);
  };

  const handleAttemptFailure = useCallback(
    (reason: 'trap' | 'timeout') => {
      if (isLocked) return;
      setIsLocked(true);
      triggerShake();

      let lockDelayMs = 750;
      if (reason === 'trap') {
        soundEngine.playTrapFail();
        setIsInterference(true);
        setTimeLeft((prev) => Math.max(0, Number((prev - 3).toFixed(1))));
        setStatusMessage('TRAMPA ACTIVADA · -1 VIDA');
        lockDelayMs = 1500;
      } else {
        soundEngine.playTimeout();
        setStatusMessage('TIEMPO AGOTADO · -1 VIDA');
      }

      const nextLives = lives - 1;
      setLives(Math.max(0, nextLives));

      clearPendingTransition();
      timeoutRef.current = window.setTimeout(() => {
        setIsInterference(false);
        if (nextLives <= 0) {
          soundEngine.playGameOver();
          setScreen('GAME_OVER');
        } else {
          spawnFreshGridForLevel(level);
        }
      }, lockDelayMs);
    },
    [isLocked, lives, level, spawnFreshGridForLevel]
  );

  // Countdown timer loop
  useEffect(() => {
    if (screen !== 'PLAYING' || isLocked) return;

    let lastTick = performance.now();
    const interval = window.setInterval(() => {
      const now = performance.now();
      const deltaSec = (now - lastTick) / 1000;
      lastTick = now;

      setTimeLeft((prev) => {
        const next = prev - deltaSec;
        if (next <= 0) {
          return 0;
        }
        return next;
      });
    }, 50);

    return () => window.clearInterval(interval);
  }, [screen, isLocked]);

  // Detect timeout expiration cleanly
  useEffect(() => {
    if (screen === 'PLAYING' && !isLocked && timeLeft <= 0) {
      handleAttemptFailure('timeout');
    }
  }, [screen, isLocked, timeLeft, handleAttemptFailure]);

  const handleStepDirection = useCallback(
    (dr: number, dc: number) => {
      if (screen !== 'PLAYING' || isLocked) return;

      const nr = cursor.row + dr;
      const nc = cursor.col + dc;
      const size = cells.length;

      if (nr < 0 || nr >= size || nc < 0 || nc >= size) {
        return;
      }

      const targetCell = cells[nr][nc];
      if (targetCell.type === 'block') {
        soundEngine.playBlocked();
        return;
      }

      const prevCoord = path.length >= 2 ? path[path.length - 2] : null;
      const isBacktrack =
        prevCoord !== null && prevCoord.row === nr && prevCoord.col === nc;

      if (isBacktrack) {
        soundEngine.playMove();
        setCursor(prevCoord);
        setPath((prev) => prev.slice(0, -1));
        return;
      }

      const alreadyVisited = path.some((p) => p.row === nr && p.col === nc);
      if (alreadyVisited) {
        soundEngine.playBlocked();
        return;
      }

      const nextCoord = { row: nr, col: nc };
      setCursor(nextCoord);
      setPath((prev) => [...prev, nextCoord]);

      if (targetCell.type === 'open') {
        soundEngine.playOpenNode();
        return;
      }

      if (targetCell.type === 'special') {
        soundEngine.playSpecialNode();
        const coordKey = `${nr},${nc}`;

        let chosen = specialRoles[coordKey];
        if (!chosen) {
          const effects: SpecialEffectType[] = [
            'TIME_BONUS',
            'DOUBLE_MULT',
            'SHIELD',
          ];
          chosen = effects[Math.floor(Math.random() * effects.length)];
          setSpecialRoles((prev) => ({ ...prev, [coordKey]: chosen }));
        }

        if (chosen === 'TIME_BONUS') {
          if (!timeBonusClaimedRef.current.has(coordKey)) {
            timeBonusClaimedRef.current.add(coordKey);
            setTimeLeft((t) => t + 3);
            setMaxTime((mt) => mt + 3);
            showToast('TIME_BONUS', '+3 SEGUNDOS');
          } else {
            showToast('TIME_BONUS', '+3s YA APLICADO');
          }
        } else if (chosen === 'DOUBLE_MULT') {
          showToast('DOUBLE_MULT', 'DAÑO ×2');
        } else if (!spentShieldCoords.has(coordKey)) {
          showToast('SHIELD', 'ESCUDO ACTIVO');
        }
        return;
      }

      if (targetCell.type === 'trap') {
        if (activeShieldKey) {
          setSpentShieldCoords((prev) => {
            const next = new Set(prev);
            next.add(activeShieldKey);
            return next;
          });
          soundEngine.playShieldBlock();
          showToast('SHIELD', 'ESCUDO ABSORBIÓ TRAMPA');
          setCells((prev) =>
            prev.map((rowArr, rIdx) =>
              rIdx === nr
                ? rowArr.map((c, cIdx) =>
                    cIdx === nc ? { ...c, type: 'empty', consumed: true } : c
                  )
                : rowArr
            )
          );
        } else {
          handleAttemptFailure('trap');
        }
        return;
      }

      if (targetCell.type === 'exe') {
        setIsLocked(true);
        const damage = 100 * multiplier;
        soundEngine.playExecuteDamage();

        popupIdRef.current += 1;
        setDamagePopup({ id: popupIdRef.current, amount: damage, multiplier });
        setIsRobotHit(true);
        window.setTimeout(() => setIsRobotHit(false), 420);

        const nextHp = Math.max(0, enemyHp - damage);
        setEnemyHp(nextHp);

        clearPendingTransition();
        timeoutRef.current = window.setTimeout(() => {
          setDamagePopup(null);
          if (nextHp <= 0) {
            if (level >= 5) {
              soundEngine.playVictory();
              setScreen('VICTORY');
            } else {
              soundEngine.playLevelClear();
              startLevel(level + 1);
            }
          } else {
            spawnFreshGridForLevel(level);
          }
        }, 720);
        return;
      }

      soundEngine.playMove();
    },
    [
      screen,
      isLocked,
      cursor,
      cells,
      path,
      specialRoles,
      spentShieldCoords,
      activeShieldKey,
      multiplier,
      enemyHp,
      level,
      handleAttemptFailure,
      startLevel,
      spawnFreshGridForLevel,
    ]
  );

  // Desktop Arrow keys + WASD listener
  useEffect(() => {
    if (screen !== 'PLAYING') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (key === 'arrowup' || key === 'w') {
        e.preventDefault();
        handleStepDirection(-1, 0);
      } else if (key === 'arrowdown' || key === 's') {
        e.preventDefault();
        handleStepDirection(1, 0);
      } else if (key === 'arrowleft' || key === 'a') {
        e.preventDefault();
        handleStepDirection(0, -1);
      } else if (key === 'arrowright' || key === 'd') {
        e.preventDefault();
        handleStepDirection(0, 1);
      } else if (key === 'r') {
        e.preventDefault();
        handleResetPath();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [screen, handleStepDirection, handleResetPath]);

  useEffect(() => {
    return () => clearPendingTransition();
  }, []);

  const timerPct = Math.max(0, Math.min(100, (timeLeft / maxTime) * 100));
  const timerLow = timeLeft <= 3;

  return (
    <div className="holo-backdrop min-h-dvh w-full text-slate-100 overflow-x-hidden">
      {screen === 'START' && (
        <StartScreen
          isMuted={isMuted}
          onToggleMute={handleToggleMute}
          onStart={() => setScreen('TUTORIAL')}
        />
      )}

      {screen === 'TUTORIAL' && (
        <TutorialScreen
          onBack={() => setScreen('START')}
          onContinue={() => startLevel(1)}
        />
      )}

      {screen === 'VICTORY' && (
        <VictoryScreen onPlayAgain={() => startLevel(1)} />
      )}

      {(screen === 'PLAYING' || screen === 'GAME_OVER') && (
        <div
          className={`min-h-dvh w-full max-w-5xl mx-auto px-4 py-3 sm:py-5 flex flex-col justify-between gap-3 ${
            isShaking ? 'animate-screen-shake' : ''
          }`}
        >
          {/* Compact Top Bar */}
          <header className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="font-display text-base sm:text-lg font-bold tracking-wider text-yellow-300 whitespace-nowrap shrink-0">
                VECTOR ZERO
              </span>
              <span className="text-slate-600" aria-hidden="true">/</span>
              <span className="font-mono-hud text-xs sm:text-sm text-cyan-300 whitespace-nowrap shrink-0">
                LVL {level}/5
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {/* Lives */}
              <div
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-yellow-400/25 bg-[#0b121e]/90"
                aria-label={`${lives} vidas restantes`}
              >
                {Array.from({ length: MAX_LIVES }).map((_, idx) => {
                  const active = idx < lives;
                  return (
                    <Heart
                      key={idx}
                      className={`w-4 h-4 transition-transform ${
                        active
                          ? 'fill-red-500 text-red-400 drop-shadow-[0_0_6px_rgba(239,68,68,0.6)]'
                          : 'text-slate-600'
                      }`}
                    />
                  );
                })}
              </div>

              <PWAInstallButton compact />

              <button
                type="button"
                onClick={handleToggleMute}
                aria-label={isMuted ? 'Activar sonido' : 'Silenciar sonido'}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg border border-yellow-400/30 bg-[#0b121e]/90 text-slate-300 hover:text-white hover:border-cyan-400/60 transition"
              >
                {isMuted ? (
                  <VolumeX className="w-4 h-4 text-slate-400" />
                ) : (
                  <Volume2 className="w-4 h-4 text-cyan-300" />
                )}
              </button>
            </div>
          </header>

          {/* Main Responsive Workspace: Mobile Vertical -> Desktop 2-Column */}
          <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-center">
            <div className="lg:col-span-7 flex flex-col gap-3 w-full max-w-[440px] mx-auto">
              {/* Enemy Robot + HP */}
              <EnemyRobot
                level={level}
                enemyName={levelConfig.enemyName}
                hp={enemyHp}
                maxHp={levelConfig.enemyMaxHp}
                isHit={isRobotHit}
                damagePopup={damagePopup}
              />

              {/* Holographic Attempt HUD: Timer + Multiplier + Shield */}
              <div className="relative rounded-xl border border-cyan-400/30 bg-[#0b121e]/90 px-3.5 py-2.5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Timer
                      className={`w-4 h-4 shrink-0 ${
                        timerLow ? 'text-red-400' : 'text-yellow-300'
                      }`}
                    />
                    <span
                      className={`font-mono-hud text-base sm:text-lg font-bold ${
                        timerLow ? 'text-red-400' : 'text-yellow-300'
                      }`}
                    >
                      {timeLeft.toFixed(1)}s
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    {hasShield && (
                      <span className="inline-flex items-center gap-1 text-xs font-mono-hud font-bold text-yellow-300">
                        <Shield className="w-4 h-4 fill-yellow-400/25 text-yellow-300" />
                        ESCUDO
                      </span>
                    )}
                    <span className="font-mono-hud text-sm sm:text-base font-bold text-cyan-300">
                      MULT ×{multiplier}
                    </span>
                    <button
                      type="button"
                      onClick={handleResetPath}
                      disabled={isLocked || path.length <= 1}
                      aria-label="Reiniciar camino al inicio"
                      className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 rounded-lg border border-yellow-400/45 bg-yellow-400/10 text-xs font-mono-hud font-bold text-yellow-200 hover:bg-yellow-400/20 disabled:opacity-40 disabled:cursor-not-allowed active:scale-95 transition whitespace-nowrap"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>RESET</span>
                    </button>
                  </div>
                </div>

                {/* Timer Progress Bar */}
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#06090f] border border-slate-800">
                  <div
                    className={`h-full transition-all duration-75 ${
                      timerLow
                        ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.8)]'
                        : 'bg-yellow-400 shadow-[0_0_10px_rgba(250,204,21,0.6)]'
                    }`}
                    style={{ width: `${timerPct}%` }}
                  />
                </div>

                {/* Special Effect or Status Toast */}
                {specialToast && (
                  <div
                    key={specialToast.id}
                    className="animate-toast-rise pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 z-30 inline-flex items-center gap-1.5 rounded-lg border border-yellow-300/70 bg-[#06090f]/95 px-3 py-1 font-mono-hud text-xs font-bold text-yellow-300 shadow-[0_0_16px_rgba(250,204,21,0.45)] whitespace-nowrap"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>{specialToast.label}</span>
                  </div>
                )}

                {statusMessage && (
                  <div
                    role="alert"
                    className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center rounded-xl bg-red-950/90 border border-red-400/80 font-mono-hud text-xs sm:text-sm font-bold text-red-200 tracking-wide"
                  >
                    {statusMessage}
                  </div>
                )}
              </div>

              {/* Square Neon Grid */}
              <HackingGrid
                cells={cells}
                path={path}
                cursor={cursor}
                isLocked={isLocked}
                isInterference={isInterference}
                onStepDirection={handleStepDirection}
              />
            </div>

            {/* Desktop Tactical Legend & Info Panel (visible on lg+, compact footer on mobile) */}
            <aside className="hidden lg:flex lg:col-span-5 flex-col gap-4 rounded-2xl border border-yellow-400/25 bg-[#0b121e]/85 p-6">
              <div>
                <h3 className="font-display text-xl font-bold text-yellow-300">
                  Parámetros de red
                </h3>
                <p className="mt-1 text-sm text-slate-300">
                  Rejilla {levelConfig.gridSize}×{levelConfig.gridSize} · Daño base 100 × multiplicador ({100 * multiplier} daño actual al alcanzar EXE).
                </p>
              </div>

              <div className="h-px bg-yellow-400/15" />

              <ul className="space-y-2.5 text-sm text-slate-300">
                <li className="flex items-center justify-between">
                  <span className="text-cyan-300 font-medium">Azul (OPEN)</span>
                  <span className="font-mono-hud text-xs">+1 multiplicador</span>
                </li>
                <li className="flex items-center justify-between">
                  <span className="text-yellow-300 font-medium">Amarilla (Especial)</span>
                  <span className="font-mono-hud text-xs">+3s / ×2 / Escudo</span>
                </li>
                <li className="flex items-center justify-between">
                  <span className="text-red-400 font-medium">Roja (Triángulo)</span>
                  <span className="font-mono-hud text-xs">Fallo (-3s y -1 vida)</span>
                </li>
                <li className="flex items-center justify-between">
                  <span className="text-slate-400 font-medium">Gris (Bloqueo)</span>
                  <span className="font-mono-hud text-xs">Infranqueable</span>
                </li>
                <li className="flex items-center justify-between">
                  <span className="text-emerald-300 font-medium">Verde (EXE)</span>
                  <span className="font-mono-hud text-xs">Ejecuta ataque</span>
                </li>
              </ul>

              <div className="h-px bg-yellow-400/15" />

              <p className="text-xs text-slate-400 leading-relaxed">
                Usa <strong className="text-slate-200">flechas</strong> o <strong className="text-slate-200">WASD</strong> para moverte, retrocede un paso si lo necesitas o pulsa <strong className="text-yellow-300">R / RESET</strong> para reiniciar el trazado.
              </p>
            </aside>
          </main>

          {/* Mobile compact footer hint */}
          <footer className="lg:hidden text-center text-xs text-slate-400 pb-1">
            Retrocede 1 paso o pulsa <span className="text-yellow-300 font-medium">RESET</span> · Daño:{' '}
            <span className="font-mono-hud text-cyan-300 font-bold">
              {100 * multiplier}
            </span>
          </footer>
        </div>
      )}

      {screen === 'GAME_OVER' && (
        <GameOverOverlay
          level={level}
          enemyName={levelConfig.enemyName}
          onRetryLevel={() => startLevel(level)}
        />
      )}

      <OfflineIndicator />
    </div>
  );
}
