import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Check,
  Timer,
  Play,
  Pause,
  ArrowCounterClockwise,
  Sun,
  Baby,
  CookingPot,
  Fire,
} from '@phosphor-icons/react';
import { Recipe } from '../data/mealData';

interface CookModeModalProps {
  recipe: Recipe | null;
  isTwistOn: boolean;
  onClose: () => void;
}

interface ExtractedTimer {
  id: string;
  label: string;
  totalSeconds: number;
}

function extractTimersFromStep(step: string, idx: number): ExtractedTimer[] {
  const matches = Array.from(step.matchAll(/(\d+)\s*min/gi));
  return matches.map((m, mIdx) => {
    const mins = parseInt(m[1], 10);
    return {
      id: `t-${idx}-${mIdx}`,
      label: `${mins} min`,
      totalSeconds: mins * 60,
    };
  });
}

function formatClock(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const CookModeModal: React.FC<CookModeModalProps> = ({
  recipe,
  isTwistOn,
  onClose,
}) => {
  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>({});
  const [wakeLocked, setWakeLocked] = useState(true);
  const [activeTimer, setActiveTimer] = useState<{
    id: string;
    label: string;
    total: number;
    remaining: number;
    running: boolean;
  } | null>(null);

  useEffect(() => {
    setCheckedSteps({});
    setActiveTimer(null);
  }, [recipe?.id]);

  // Screen Wake Lock API (with graceful fallback)
  useEffect(() => {
    if (!recipe || !wakeLocked) return;
    let sentinel: { release: () => Promise<void> } | null = null;
    const nav = navigator as Navigator & {
      wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> };
    };
    if (nav.wakeLock) {
      nav.wakeLock
        .request('screen')
        .then((s) => {
          sentinel = s;
        })
        .catch(() => {});
    }
    return () => {
      if (sentinel) {
        sentinel.release().catch(() => {});
      }
    };
  }, [recipe, wakeLocked]);

  useEffect(() => {
    if (!activeTimer || !activeTimer.running) return;
    const interval = window.setInterval(() => {
      setActiveTimer((prev) => {
        if (!prev || !prev.running) return prev;
        if (prev.remaining <= 1) {
          return { ...prev, remaining: 0, running: false };
        }
        return { ...prev, remaining: prev.remaining - 1 };
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [activeTimer?.running, activeTimer?.id]);

  if (!recipe) return null;

  const allSteps = isTwistOn
    ? [...recipe.steps, `TWIST FINISH (${recipe.twist.title}): ${recipe.twist.finishStep}`]
    : recipe.steps;

  const completedCount = Object.values(checkedSteps).filter(Boolean).length;
  const progressPct = Math.round((completedCount / allSteps.length) * 100);

  const toggleStep = (idx: number) => {
    setCheckedSteps((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const startTimer = (t: ExtractedTimer) => {
    setActiveTimer({
      id: t.id,
      label: `${recipe.appliance} · ${t.label}`,
      total: t.totalSeconds,
      remaining: t.totalSeconds,
      running: true,
    });
  };

  const ringRadius = 26;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringFraction = activeTimer ? activeTimer.remaining / Math.max(1, activeTimer.total) : 1;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 tokyo-grid-bg flex flex-col"
      >
        {/* Top Cook Mode Bar */}
        <header className="px-4 pt-[max(0.85rem,env(safe-area-inset-top))] pb-3 border-b-[1.5px] border-[#111111] tokyo-glass space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 font-mono-tech text-[11px] font-semibold text-[#5C6455] uppercase">
                {recipe.appliance === 'INSTANT POT' ? (
                  <CookingPot size={14} weight="bold" className="text-[#111111]" />
                ) : (
                  <Fire size={14} weight="bold" className="text-[#111111]" />
                )}
                COOK MODE · {recipe.appliance}
              </div>
              <h2 className="font-editorial text-[24px] font-extrabold text-[#111111] uppercase leading-tight truncate">
                {recipe.title}
              </h2>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setWakeLocked((v) => !v)}
                className={`min-h-[38px] px-3 rounded-full text-[12px] font-semibold flex items-center gap-1.5 cursor-pointer border border-[#111111] transition ${
                  wakeLocked
                    ? 'bg-[#D4FF00] text-[#111111]'
                    : 'bg-white text-[#5C6455]'
                }`}
              >
                <Sun size={14} weight="bold" />
                {wakeLocked ? 'Awake' : 'Sleep OK'}
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label="Exit Cook Mode"
                className="w-10 h-10 rounded-full bg-[#111111] text-white flex items-center justify-center cursor-pointer"
              >
                <X size={18} weight="bold" />
              </button>
            </div>
          </div>

          {/* Step Completion Bar */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-2 rounded-full bg-white border border-[#111111]/25 overflow-hidden">
              <div
                className="h-full bg-[#111111] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="font-mono-tech text-[11px] font-semibold text-[#111111] shrink-0 uppercase">
              {completedCount}/{allSteps.length} STEPS
            </span>
          </div>

          {/* Signature Circular Ring Countdown Timer (Tokyo Editorial Board) */}
          {activeTimer && (
            <div className="tokyo-card rounded-[16px] px-4 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="relative w-15 h-15 flex items-center justify-center shrink-0">
                  <svg className="w-15 h-15 -rotate-90" viewBox="0 0 64 64">
                    <circle
                      cx="32"
                      cy="32"
                      r={ringRadius}
                      fill="none"
                      stroke="#E5E3DA"
                      strokeWidth="4"
                    />
                    <circle
                      cx="32"
                      cy="32"
                      r={ringRadius}
                      fill="none"
                      stroke="#111111"
                      strokeWidth="4"
                      strokeDasharray={ringCirc}
                      strokeDashoffset={ringCirc * (1 - ringFraction)}
                      strokeLinecap="round"
                    />
                  </svg>
                  <span className="absolute font-mono-tech text-[12px] font-bold text-[#111111]">
                    {activeTimer.remaining === 0 ? 'DONE' : formatClock(activeTimer.remaining)}
                  </span>
                </div>
                <div>
                  <div className="font-mono-tech text-[10px] font-semibold text-[#5C6455] uppercase">
                    {activeTimer.label}
                  </div>
                  <div className="font-editorial text-[24px] font-extrabold leading-none text-[#111111] mt-0.5">
                    {activeTimer.remaining === 0 ? 'TIMER DONE' : formatClock(activeTimer.remaining)}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setActiveTimer((p) => (p ? { ...p, running: !p.running } : p))
                  }
                  className="w-11 h-11 rounded-full bg-[#111111] text-[#D4FF00] flex items-center justify-center cursor-pointer"
                  aria-label={activeTimer.running ? 'Pause timer' : 'Resume timer'}
                >
                  {activeTimer.running ? (
                    <Pause size={18} weight="fill" />
                  ) : (
                    <Play size={18} weight="fill" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveTimer((p) =>
                      p ? { ...p, total: p.total + 60, remaining: p.remaining + 60 } : p
                    )
                  }
                  className="min-h-[44px] px-3 rounded-full bg-[#F7F6F2] border border-[#111111]/25 text-[12px] font-mono-tech font-semibold text-[#111111] cursor-pointer"
                >
                  +1m
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTimer(null)}
                  aria-label="Clear timer"
                  className="w-10 h-10 rounded-full bg-white border border-[#111111]/20 text-[#111111] flex items-center justify-center cursor-pointer"
                >
                  <ArrowCounterClockwise size={16} />
                </button>
              </div>
            </div>
          )}
        </header>

        {/* Scrollable Large Tap-to-Check Steps */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 max-w-xl mx-auto w-full">
          {/* Naomi Reminder Sticker Banner */}
          <div className="tokyo-sticker rounded-[16px] p-3.5 flex items-start gap-2.5">
            <Baby size={18} weight="bold" className="text-[#111111] shrink-0 mt-0.5" />
            <div className="text-[13px] text-[#111111] leading-snug">
              <span className="font-bold">
                NAOMI (12M+) SPLIT AT STEP {recipe.babyProtocol.splitAtStep}:
              </span>{' '}
              {recipe.babyProtocol.instruction}
            </div>
          </div>

          {allSteps.map((step, idx) => {
            const done = Boolean(checkedSteps[idx]);
            const isSplit = step.includes('[NAOMI SPLIT]');
            const timers = extractTimersFromStep(step, idx);

            return (
              <div
                key={idx}
                className={`rounded-[16px] border-[1.5px] transition ${
                  done
                    ? 'bg-[#F7F6F2] border-[#111111]/20 opacity-55'
                    : isSplit
                    ? 'bg-[#D4FF00]/35 border-[#111111]'
                    : 'bg-white border-[#111111]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleStep(idx)}
                  className="w-full min-h-[72px] p-4 flex items-start gap-3.5 text-left cursor-pointer"
                >
                  <span
                    className={`mt-0.5 w-7 h-7 rounded-[7px] border-[1.5px] border-[#111111] flex items-center justify-center shrink-0 transition font-mono-tech text-xs font-bold ${
                      done
                        ? 'bg-[#111111] text-[#D4FF00]'
                        : 'bg-white text-[#111111]'
                    }`}
                  >
                    {done ? <Check size={15} weight="bold" /> : idx + 1}
                  </span>
                  <span
                    className={`text-[15px] leading-relaxed ${
                      done ? 'line-through text-[#5C6455]' : 'text-[#111111]'
                    }`}
                  >
                    {step}
                  </span>
                </button>

                {timers.length > 0 && !done && (
                  <div className="px-4 pb-3.5 pl-14 flex flex-wrap gap-2">
                    {timers.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => startTimer(t)}
                        className="min-h-[38px] px-3.5 rounded-full bg-[#111111] text-[#D4FF00] text-[12px] font-mono-tech font-semibold inline-flex items-center gap-1.5 active:scale-[0.97] transition cursor-pointer"
                      >
                        <Timer size={15} weight="bold" />
                        START {t.label.toUpperCase()} TIMER
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
