import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Download, RotateCcw, Volume2, VolumeX, Zap, Wind, Coins } from 'lucide-react';
import {
  FireworkParticle,
  GamePhase,
  GRAVITY,
  PASTA_TIERS,
  PastaId,
  PIXELS_PER_METER,
  PopText,
  ROMA_DISTANCE_METERS,
  TrailPoint,
} from './game/types';
import { renderGameScene } from './game/renderer';
import { sound } from './game/sound';

interface Upgrades {
  powerLevel: number;
  aeroLevel: number;
  bonusLevel: number;
}

function getPowerCost(lv: number): number {
  return Math.round(25 * Math.pow(1.75, lv - 1));
}

function getAeroCost(lv: number): number {
  return Math.round(35 * Math.pow(1.95, lv - 1));
}

function getBonusCost(lv: number): number {
  return Math.round(30 * Math.pow(1.85, lv - 1));
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // React UI state synced cleanly with simulation
  const [phase, setPhase] = useState<GamePhase>('AIMING');
  const [currentDistM, setCurrentDistM] = useState(0);
  const [bestDistM, setBestDistM] = useState(0);
  const [euros, setEuros] = useState(0);
  const [lastEarned, setLastEarned] = useState(0);
  const [isNewRecord, setIsNewRecord] = useState(false);
  const [romaReached, setRomaReached] = useState(false);
  const [muted, setMuted] = useState(false);
  const [selectedPastaIndex, setSelectedPastaIndex] = useState(0);
  const [upgrades, setUpgrades] = useState<Upgrades>({
    powerLevel: 1,
    aeroLevel: 1,
    bonusLevel: 1,
  });

  // Mutable simulation ref for 60fps requestAnimationFrame loop
  const simRef = useRef({
    phase: 'AIMING' as GamePhase,
    time: 0,
    angleDeg: 45,
    angleDir: 1,
    powerRatio: 0,
    powerDir: 1,
    pastaX: 0,
    pastaY: 0,
    pastaVx: 0,
    pastaVy: 0,
    pastaRot: 0,
    camX: 0,
    zoom: 1,
    launchAnimTime: 0,
    bestDistM: 0,
    trail: [] as TrailPoint[],
    fireworks: [] as FireworkParticle[],
    popTexts: [] as PopText[],
    upgrades: { powerLevel: 1, aeroLevel: 1, bonusLevel: 1 },
    pastaId: 'spaghetti' as PastaId,
    fireworkTimer: 0,
    celebrateFireworksLeft: 0,
  });

  useEffect(() => {
    simRef.current.upgrades = upgrades;
  }, [upgrades]);

  useEffect(() => {
    const unlockedMax = Math.min(PASTA_TIERS.length - 1, upgrades.aeroLevel - 1);
    const clamped = Math.min(selectedPastaIndex, unlockedMax);
    simRef.current.pastaId = PASTA_TIERS[clamped].id;
  }, [selectedPastaIndex, upgrades.aeroLevel]);

  const spawnTricoloreFirework = useCallback((wx: number, wy: number) => {
    const colors = ['#009246', '#FFFFFF', '#CE2B37'];
    const s = simRef.current;
    for (let i = 0; i < 36; i++) {
      const ang = (i / 36) * Math.PI * 2 + (Math.random() - 0.5) * 0.2;
      const spd = 110 + Math.random() * 190;
      s.fireworks.push({
        x: wx,
        y: wy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        color: colors[i % 3],
        life: 0.95 + Math.random() * 0.45,
        maxLife: 1.4,
        size: 3.8 + Math.random() * 2.5,
      });
    }
    sound.playFireworkPop();
  }, []);

  const resetForNextThrow = useCallback(() => {
    const s = simRef.current;
    s.phase = 'AIMING';
    s.angleDeg = 45;
    s.angleDir = 1;
    s.powerRatio = 0;
    s.powerDir = 1;
    s.pastaX = 0;
    s.pastaY = 0;
    s.pastaVx = 0;
    s.pastaVy = 0;
    s.pastaRot = 0;
    s.camX = 0;
    s.zoom = 1;
    s.trail = [];
    s.popTexts = [];
    s.celebrateFireworksLeft = 0;
    setCurrentDistM(0);
    setLastEarned(0);
    setIsNewRecord(false);
    setPhase('AIMING');
  }, []);

  const handleAction = useCallback(() => {
    const s = simRef.current;
    if (s.phase === 'AIMING') {
      sound.playAimLock();
      s.phase = 'POWERING';
      s.powerRatio = 0.05;
      s.powerDir = 1;
      setPhase('POWERING');
    } else if (s.phase === 'POWERING') {
      // Launch pasta!
      const rad = (s.angleDeg * Math.PI) / 180;
      const maxSpeed = 540 * Math.pow(1.24, s.upgrades.powerLevel - 1);
      const speed = maxSpeed * (0.42 + 0.58 * s.powerRatio);

      s.pastaX = 12;
      s.pastaY = 58;
      s.pastaVx = Math.cos(rad) * speed;
      s.pastaVy = Math.sin(rad) * speed;
      s.pastaRot = 0;
      s.trail = [];
      s.popTexts = [];
      s.launchAnimTime = 0;
      s.phase = 'FLYING';

      sound.playLaunch(s.powerRatio);
      setPhase('FLYING');
    } else if (s.phase === 'RESULT') {
      resetForNextThrow();
    }
  }, [resetForNextThrow]);

  // Keyboard spacebar handler
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        handleAction();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleAction]);

  // Main 60fps simulation & render loop
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();

    const step = (ts: number) => {
      const dt = Math.min(0.035, (ts - lastTs) / 1000);
      lastTs = ts;

      const s = simRef.current;
      s.time += dt;

      if (s.phase === 'AIMING') {
        s.angleDeg += s.angleDir * 78 * dt;
        if (s.angleDeg >= 75) {
          s.angleDeg = 75;
          s.angleDir = -1;
        } else if (s.angleDeg <= 15) {
          s.angleDeg = 15;
          s.angleDir = 1;
        }
        s.camX += (0 - s.camX) * Math.min(1, dt * 6);
        s.zoom += (1 - s.zoom) * Math.min(1, dt * 6);
      } else if (s.phase === 'POWERING') {
        s.powerRatio += s.powerDir * 1.95 * dt;
        if (s.powerRatio >= 1) {
          s.powerRatio = 1;
          s.powerDir = -1;
        } else if (s.powerRatio <= 0.05) {
          s.powerRatio = 0.05;
          s.powerDir = 1;
        }
      } else if (s.phase === 'FLYING') {
        s.launchAnimTime += dt;
        const tier = PASTA_TIERS.find((t) => t.id === s.pastaId) ?? PASTA_TIERS[0];
        // Higher aeroLevel beyond 5 still improves drag slightly
        const extraAeroFactor = Math.max(0.55, 1 - Math.max(0, s.upgrades.aeroLevel - 5) * 0.08);
        const drag = tier.drag * extraAeroFactor;

        // Aerodynamic drag & lift
        s.pastaVx -= s.pastaVx * drag * dt;
        const liftAccel = tier.lift * Math.min(280, Math.abs(s.pastaVx) * 0.25);
        s.pastaVy += (-GRAVITY + liftAccel - s.pastaVy * drag * 0.65) * dt;

        s.pastaX += s.pastaVx * dt;
        s.pastaY += s.pastaVy * dt;
        s.pastaRot += (s.pastaVx * 0.014 + 3.2) * dt;

        // Golden ravioli sparkle trail
        if (s.pastaId === 'ravioli' && Math.random() < 0.45) {
          s.fireworks.push({
            x: s.pastaX + (Math.random() - 0.5) * 16,
            y: s.pastaY + (Math.random() - 0.5) * 16,
            vx: -s.pastaVx * 0.1 + (Math.random() - 0.5) * 30,
            vy: (Math.random() - 0.5) * 40,
            color: '#FFE066',
            life: 0.4,
            maxLife: 0.4,
            size: 3,
          });
        }

        // Ground collision & bounce
        if (s.pastaY <= 0) {
          s.pastaY = 0;
          if (Math.abs(s.pastaVy) > 55) {
            s.pastaVy = -s.pastaVy * tier.restitution;
            s.pastaVx *= 0.84;
            sound.playBounce(Math.min(1, Math.abs(s.pastaVy) / 360));
            s.popTexts.push({
              x: s.pastaX,
              y: 36,
              text: 'BOING!',
              life: 0.55,
              maxLife: 0.55,
              color: '#FBBF24',
            });
          } else {
            s.pastaVy = 0;
            // Ground friction slide
            s.pastaVx *= Math.pow(0.06, dt);
            if (Math.abs(s.pastaVx) < 18) {
              s.pastaVx = 0;
              s.phase = 'RESULT';
              const finalM = Math.max(0, s.pastaX / PIXELS_PER_METER);
              const bonusMult = Math.pow(1.55, s.upgrades.bonusLevel - 1);
              const earned = Math.max(5, Math.round(finalM * 1.6 * bonusMult));

              setCurrentDistM(finalM);
              setLastEarned(earned);
              setEuros((prev) => prev + earned);
              setPhase('RESULT');

              if (finalM >= ROMA_DISTANCE_METERS) {
                setRomaReached(true);
              }

              if (finalM > s.bestDistM) {
                s.bestDistM = finalM;
                setBestDistM(finalM);
                setIsNewRecord(true);
                s.celebrateFireworksLeft = 5;
                s.fireworkTimer = 0.02;
                sound.playNewRecord();
              } else {
                sound.playAimLock();
              }

              s.popTexts.push({
                x: s.pastaX,
                y: 52,
                text: `+€${earned.toLocaleString()}`,
                life: 1.5,
                maxLife: 1.5,
                color: '#4ADE80',
              });
            }
          }
        }

        // Trail update
        s.trail.push({ x: s.pastaX, y: s.pastaY + 12, age: 0 });
        if (s.trail.length > 48) s.trail.shift();

        // Update live distance readout
        const distM = Math.max(0, s.pastaX / PIXELS_PER_METER);
        setCurrentDistM(distM);

        // Smooth camera tracking + altitude zoom-out
        const canvas = canvasRef.current;
        const viewH = canvas ? canvas.clientHeight : 720;
        const usableH = Math.max(220, viewH - 96);
        const desiredZoomForHeight = (usableH * 0.68) / Math.max(240, s.pastaY + 180);
        const speedZoom = 1 - Math.min(0.45, Math.hypot(s.pastaVx, s.pastaVy) / 5200);
        const targetZoom = Math.max(0.32, Math.min(1, Math.min(desiredZoomForHeight, speedZoom)));

        s.zoom += (targetZoom - s.zoom) * Math.min(1, dt * 3.8);
        const targetCamX = Math.max(0, s.pastaX - 80 / s.zoom + s.pastaVx * 0.14);
        s.camX += (targetCamX - s.camX) * Math.min(1, dt * 6.5);
      }

      // Age trail points
      for (let i = s.trail.length - 1; i >= 0; i--) {
        s.trail[i].age += dt;
        if (s.trail[i].age > 0.85) s.trail.splice(i, 1);
      }

      // Celebratory Tricolore Fireworks
      if (s.celebrateFireworksLeft > 0) {
        s.fireworkTimer -= dt;
        if (s.fireworkTimer <= 0) {
          s.celebrateFireworksLeft -= 1;
          s.fireworkTimer = 0.24;
          const offsetX = (Math.random() - 0.35) * (240 / Math.max(0.4, s.zoom));
          const offsetY = 120 + Math.random() * 190;
          spawnTricoloreFirework(s.pastaX + offsetX, offsetY);
        }
      }

      // Update firework particles
      for (let i = s.fireworks.length - 1; i >= 0; i--) {
        const p = s.fireworks[i];
        p.life -= dt;
        if (p.life <= 0) {
          s.fireworks.splice(i, 1);
          continue;
        }
        p.vy -= 220 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }

      // Update floating pop texts
      for (let i = s.popTexts.length - 1; i >= 0; i--) {
        const pt = s.popTexts[i];
        pt.life -= dt;
        pt.y += 42 * dt;
        if (pt.life <= 0) s.popTexts.splice(i, 1);
      }

      // Render Canvas
      const canvas = canvasRef.current;
      if (canvas) {
        const dpr = window.devicePixelRatio || 1;
        const cw = canvas.clientWidth;
        const ch = canvas.clientHeight;
        if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
          canvas.width = Math.round(cw * dpr);
          canvas.height = Math.round(ch * dpr);
        }
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.save();
          ctx.scale(dpr, dpr);
          renderGameScene(ctx, {
            width: cw,
            height: ch,
            time: s.time,
            phase: s.phase,
            angleDeg: s.angleDeg,
            powerRatio: s.powerRatio,
            pastaX: s.pastaX,
            pastaY: s.pastaY,
            pastaVx: s.pastaVx,
            pastaVy: s.pastaVy,
            pastaRot: s.pastaRot,
            pastaId: s.pastaId,
            camX: s.camX,
            zoom: s.zoom,
            bestDistanceM: s.bestDistM,
            trail: s.trail,
            fireworks: s.fireworks,
            popTexts: s.popTexts,
            launchAnimTime: s.launchAnimTime,
          });
          ctx.restore();
        }
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [spawnTricoloreFirework]);

  const powerCost = getPowerCost(upgrades.powerLevel);
  const aeroCost = getAeroCost(upgrades.aeroLevel);
  const bonusCost = getBonusCost(upgrades.bonusLevel);
  const unlockedTierMax = Math.min(PASTA_TIERS.length - 1, upgrades.aeroLevel - 1);
  const activeTier = PASTA_TIERS[Math.min(selectedPastaIndex, unlockedTierMax)];
  const nextTier =
    upgrades.aeroLevel < PASTA_TIERS.length ? PASTA_TIERS[upgrades.aeroLevel] : null;
  const bonusMult = Math.pow(1.55, upgrades.bonusLevel - 1);

  const buyPower = () => {
    if (euros < powerCost) return;
    setEuros((e) => e - powerCost);
    setUpgrades((u) => ({ ...u, powerLevel: u.powerLevel + 1 }));
    sound.playUpgrade();
  };

  const buyAero = () => {
    if (euros < aeroCost) return;
    setEuros((e) => e - aeroCost);
    const nextLv = upgrades.aeroLevel + 1;
    setUpgrades((u) => ({ ...u, aeroLevel: nextLv }));
    setSelectedPastaIndex(Math.min(PASTA_TIERS.length - 1, nextLv - 1));
    sound.playUpgrade();
  };

  const buyBonus = () => {
    if (euros < bonusCost) return;
    setEuros((e) => e - bonusCost);
    setUpgrades((u) => ({ ...u, bonusLevel: u.bonusLevel + 1 }));
    sound.playUpgrade();
  };

  const toggleMute = () => {
    const next = !muted;
    sound.muted = next;
    setMuted(next);
  };

  const downloadStandaloneHtml = () => {
    const link = document.createElement('a');
    link.href = '/volare-pasta.html';
    link.download = 'volare-pasta-game.html';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="h-screen w-screen bg-[#161412] flex items-center justify-center p-2 sm:p-4 overflow-hidden">
      {/* 16:9 Responsive Stage */}
      <div className="relative aspect-video w-full max-w-[min(96vw,calc(94vh*16/9))] rounded-xl overflow-hidden shadow-2xl border border-white/10 bg-[#3C91D8]">
        {/* Main Game Canvas */}
        <canvas
          ref={canvasRef}
          onClick={handleAction}
          className="block w-full h-full cursor-pointer"
        />

        {/* Top Translucent HUD */}
        <header className="pointer-events-none absolute top-0 left-0 right-0 flex items-center justify-between px-4 py-2.5 bg-gradient-to-b from-stone-950/75 via-stone-950/45 to-transparent text-white">
          <div className="flex items-center gap-4 sm:gap-6">
            <h1 className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-amber-300 whitespace-nowrap shrink-0">
              Volare Pasta!
            </h1>

            <div className="flex items-center gap-3 sm:gap-5 text-xs sm:text-sm">
              <div className="flex items-baseline gap-1.5 whitespace-nowrap">
                <span className="text-stone-300 font-medium">현재 거리</span>
                <span className="font-mono-num font-bold text-white text-sm sm:text-base">
                  {currentDistM.toFixed(1)}m
                </span>
              </div>

              <span className="text-stone-500" aria-hidden="true">
                ·
              </span>

              <div className="flex items-baseline gap-1.5 whitespace-nowrap">
                <span className="text-stone-300 font-medium">최고 기록</span>
                <span className="font-mono-num font-bold text-amber-300 text-sm sm:text-base">
                  {bestDistM.toFixed(1)}m
                </span>
              </div>

              <span className="text-stone-500" aria-hidden="true">
                ·
              </span>

              <div className="flex items-baseline gap-1.5 whitespace-nowrap">
                <span className="text-stone-300 font-medium">보유 화폐</span>
                <span className="font-mono-num font-bold text-emerald-300 text-sm sm:text-base">
                  €{euros.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          <div className="pointer-events-auto flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={downloadStandaloneHtml}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-900/75 hover:bg-stone-800 border border-white/15 text-xs font-semibold text-stone-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title="단일 HTML 파일 다운로드"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">HTML 저장</span>
            </button>

            <button
              type="button"
              onClick={toggleMute}
              className="p-2 rounded-lg bg-stone-900/75 hover:bg-stone-800 border border-white/15 text-stone-100 transition-colors cursor-pointer"
              aria-label={muted ? '소리 켜기' : '소리 끄기'}
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* Center Floating Prompt during Aim/Power or Result */}
        {phase === 'AIMING' && (
          <div className="pointer-events-none absolute top-14 left-1/2 -translate-x-1/2 bg-stone-950/75 text-white px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold tracking-tight whitespace-nowrap">
            클릭 또는 스페이스바(Space)로 발사 각도 고정
          </div>
        )}

        {phase === 'POWERING' && (
          <div className="pointer-events-none absolute top-14 left-1/2 -translate-x-1/2 bg-amber-600/90 text-white px-4 py-1.5 rounded-lg text-xs sm:text-sm font-bold tracking-tight whitespace-nowrap">
            지금 클릭 또는 스페이스바로 파스타 발사!
          </div>
        )}

        {phase === 'RESULT' && (
          <div className="pointer-events-none absolute top-16 left-6 sm:left-10 bg-stone-950/82 backdrop-blur-sm border border-white/15 rounded-xl px-5 py-3.5 text-white shadow-xl">
            <div className="text-xs font-semibold text-amber-300">
              {isNewRecord
                ? 'NUOVO RECORD! 최고 기록 경신!'
                : romaReached
                ? 'MAMMA MIA! 로마 콜로세움 돌파!'
                : '투척 완료!'}
            </div>
            <div className="mt-1 flex items-baseline gap-3">
              <span className="font-mono-num text-2xl sm:text-3xl font-extrabold text-white">
                {currentDistM.toFixed(1)}m
              </span>
              <span className="font-mono-num text-sm sm:text-base font-bold text-emerald-300">
                +€{lastEarned.toLocaleString()}
              </span>
            </div>
            <div className="mt-1 text-xs text-stone-300">
              오른쪽 상점에서 강화 후 <span className="text-white font-semibold">다시 던지기</span>를 누르세요
            </div>
          </div>
        )}

        {/* Right-Side Always-Visible Translucent Upgrade Shop */}
        <aside className="absolute top-14 right-3 bottom-3 w-[236px] sm:w-[264px] bg-stone-950/78 backdrop-blur-md border border-white/15 rounded-xl p-3 flex flex-col justify-between text-white shadow-2xl">
          <div className="space-y-2.5 overflow-y-auto pr-0.5">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <h2 className="text-sm font-bold tracking-tight text-amber-300">주방 업그레이드</h2>
              <span className="font-mono-num text-xs text-stone-300">
                목표 {ROMA_DISTANCE_METERS.toLocaleString()}m
              </span>
            </div>

            {/* Pasta Selection Tabs */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] text-stone-300">
                <span>파스타 종류</span>
                <span className="font-semibold text-amber-200">{activeTier.nameKo}</span>
              </div>
              <div className="grid grid-cols-5 gap-1">
                {PASTA_TIERS.map((tier, idx) => {
                  const unlocked = idx <= unlockedTierMax;
                  const active = idx === Math.min(selectedPastaIndex, unlockedTierMax);
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      disabled={!unlocked}
                      onClick={() => setSelectedPastaIndex(idx)}
                      title={unlocked ? tier.nameKo : `${tier.nameKo} (공기역학 Lv.${idx + 1} 해금)`}
                      className={`py-1 rounded text-[11px] font-bold transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-amber-400 text-stone-950'
                          : unlocked
                          ? 'bg-white/10 hover:bg-white/20 text-stone-100'
                          : 'bg-white/5 text-stone-500 cursor-not-allowed'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Upgrade 1: Launch Power */}
            <div className="bg-white/5 border border-white/10 rounded-lg p-2 space-y-1.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                  <Zap className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>투척 파워</span>
                </div>
                <span className="font-mono-num text-[11px] text-amber-300">
                  Lv.{upgrades.powerLevel}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-stone-300">초기 발사 속도 +24%</span>
                <button
                  type="button"
                  onClick={buyPower}
                  disabled={euros < powerCost}
                  className={`px-2.5 py-1 rounded-md text-xs font-mono-num font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    euros >= powerCost
                      ? 'bg-emerald-500 hover:bg-emerald-400 text-stone-950'
                      : 'bg-white/10 text-stone-500 cursor-not-allowed'
                  }`}
                >
                  €{powerCost.toLocaleString()}
                </button>
              </div>
            </div>

            {/* Upgrade 2: Aerodynamics & Pasta Grade */}
            <div className="bg-white/5 border border-white/10 rounded-lg p-2 space-y-1.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                  <Wind className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                  <span>공기역학</span>
                </div>
                <span className="font-mono-num text-[11px] text-sky-300">
                  Lv.{upgrades.aeroLevel}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-stone-300 truncate">
                  {nextTier ? `다음: ${nextTier.nameKo}` : '공기 저항 추가 감소'}
                </span>
                <button
                  type="button"
                  onClick={buyAero}
                  disabled={euros < aeroCost}
                  className={`px-2.5 py-1 rounded-md text-xs font-mono-num font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    euros >= aeroCost
                      ? 'bg-emerald-500 hover:bg-emerald-400 text-stone-950'
                      : 'bg-white/10 text-stone-500 cursor-not-allowed'
                  }`}
                >
                  €{aeroCost.toLocaleString()}
                </button>
              </div>
            </div>

            {/* Upgrade 3: Euro Multiplier */}
            <div className="bg-white/5 border border-white/10 rounded-lg p-2 space-y-1.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                  <Coins className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>보너스 배율</span>
                </div>
                <span className="font-mono-num text-[11px] text-emerald-300">
                  x{bonusMult.toFixed(1)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-stone-300">획득 유로(€) +55%</span>
                <button
                  type="button"
                  onClick={buyBonus}
                  disabled={euros < bonusCost}
                  className={`px-2.5 py-1 rounded-md text-xs font-mono-num font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    euros >= bonusCost
                      ? 'bg-emerald-500 hover:bg-emerald-400 text-stone-950'
                      : 'bg-white/10 text-stone-500 cursor-not-allowed'
                  }`}
                >
                  €{bonusCost.toLocaleString()}
                </button>
              </div>
            </div>
          </div>

          {/* Primary Action Button */}
          <button
            type="button"
            onClick={phase === 'RESULT' ? resetForNextThrow : handleAction}
            disabled={phase === 'FLYING'}
            className={`mt-2 w-full py-2.5 px-4 rounded-lg text-sm font-extrabold flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              phase === 'RESULT'
                ? 'bg-red-600 hover:bg-red-500 text-white'
                : phase === 'AIMING'
                ? 'bg-amber-400 hover:bg-amber-300 text-stone-950'
                : phase === 'POWERING'
                ? 'bg-orange-500 hover:bg-orange-400 text-white'
                : 'bg-white/10 text-stone-400 cursor-not-allowed'
            }`}
          >
            {phase === 'RESULT' && <RotateCcw className="w-4 h-4" />}
            <span>
              {phase === 'AIMING'
                ? '각도 고정 (Space)'
                : phase === 'POWERING'
                ? '파스타 발사! (Space)'
                : phase === 'FLYING'
                ? '비행 중...'
                : '다시 던지기 (Space)'}
            </span>
          </button>
        </aside>
      </div>
    </div>
  );
}
