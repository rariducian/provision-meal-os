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
    remaining: number;
    running: boolean;
  } | null>(null);

  // Reset per recipe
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
        .catch(() => {
          // Graceful fallback in non-HTTPS / desktop environments
        });
    }
    return () => {
      if (sentinel) {
        sentinel.release().catch(() => {});
      }
    };
  }, [recipe, wakeLocked]);

  // Live 1-second timer tick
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
      label: `${recipe.appliance === 'INSTANT POT' ? 'Instant Pot' : 'Oven'} · ${t.label}`,
      remaining: t.totalSeconds,
      running: true,
    });
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-[#050911] flex flex-col"
      >
        {/* Top Cook Mode Bar */}
        <header className="px-4 pt-[max(0.85rem,env(safe-area-inset-top))] pb-3 border-b border-white/[0.1] ios-glass space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#38BDF8]">
                {recipe.appliance === 'INSTANT POT' ? (
                  <CookingPot size={14} weight="bold" />
                ) : (
                  <Fire size={14} weight="bold" />
                )}
                Cook Mode · {recipe.appliance === 'INSTANT POT' ? 'Instant Pot' : 'Oven'}
              </div>
              <h2 className="text-[18px] font-semibold text-white truncate">{recipe.title}</h2>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setWakeLocked((v) => !v)}
                className={`min-h-[38px] px-3 rounded-full text-[12px] font-medium flex items-center gap-1.5 cursor-pointer transition ${
                  wakeLocked
                    ? 'bg-[#34D399]/18 text-[#34D399] border border-[#34D399]/40'
                    : 'bg-white/[0.06] text-[#8CA3C4] border border-white/[0.1]'
                }`}
              >
                <Sun size={14} weight="bold" />
                {wakeLocked ? 'Awake' : 'Sleep OK'}
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label="Exit Cook Mode"
                className="w-10 h-10 rounded-full bg-white/[0.08] text-white flex items-center justify-center cursor-pointer"
              >
                <X size={18} weight="bold" />
              </button>
            </div>
          </div>

          {/* Step Completion Bar */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-1.5 rounded-full bg-white/[0.1] overflow-hidden">
              <div
                className="h-full bg-[#34D399] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="font-mono-tech text-[12px] text-[#9BB4D8] shrink-0">
              {completedCount}/{allSteps.length} steps
            </span>
          </div>

          {/* Floating Active Countdown Timer */}
          {activeTimer && (
            <div className="rounded-2xl bg-[#0F2142] border border-[#38BDF8]/50 px-4 py-3 flex items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-medium text-[#38BDF8]">{activeTimer.label}</div>
                <div
                  className={`font-mono-tech text-[26px] font-bold leading-tight ${
                    activeTimer.remaining === 0 ? 'text-[#34D399]' : 'text-white'
                  }`}
                >
                  {activeTimer.remaining === 0 ? 'DONE' : formatClock(activeTimer.remaining)}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setActiveTimer((p) => (p ? { ...p, running: !p.running } : p))
                  }
                  className="w-11 h-11 rounded-full bg-[#2589FF] text-[#040914] flex items-center justify-center cursor-pointer"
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
                      p ? { ...p, remaining: p.remaining + 60 } : p
                    )
                  }
                  className="min-h-[44px] px-3 rounded-full bg-white/[0.08] text-[12px] font-mono-tech text-white cursor-pointer"
                >
                  +1m
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTimer(null)}
                  aria-label="Clear timer"
                  className="w-10 h-10 rounded-full bg-white/[0.06] text-[#9BB4D8] flex items-center justify-center cursor-pointer"
                >
                  <ArrowCounterClockwise size={16} />
                </button>
              </div>
            </div>
          )}
        </header>

        {/* Scrollable Large Tap-to-Check Steps */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 max-w-xl mx-auto w-full">
          {/* Naomi Reminder Banner */}
          <div className="rounded-2xl bg-[#0D1E3B] border border-[#38BDF8]/40 p-3.5 flex items-start gap-2.5">
            <Baby size={18} weight="bold" className="text-[#38BDF8] shrink-0 mt-0.5" />
            <div className="text-[13px] text-[#DCE9FA] leading-snug">
              <span className="font-semibold text-[#38BDF8]">
                Naomi (12m+) Split at Step {recipe.babyProtocol.splitAtStep}:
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
                className={`rounded-2xl border transition ${
                  done
                    ? 'bg-white/[0.02] border-white/[0.06] opacity-55'
                    : isSplit
                    ? 'bg-[#102549] border-[#38BDF8]/60'
                    : 'bg-[#0C1425] border-white/[0.1]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleStep(idx)}
                  className="w-full min-h-[72px] p-4 flex items-start gap-3.5 text-left cursor-pointer"
                >
                  <span
                    className={`mt-0.5 w-7 h-7 rounded-full border flex items-center justify-center shrink-0 transition ${
                      done
                        ? 'bg-[#34D399] border-[#34D399] text-[#050A12]'
                        : 'border-[#38BDF8]/60 bg-white/[0.03] text-[#8CA3C4] font-mono-tech text-xs'
                    }`}
                  >
                    {done ? <Check size={15} weight="bold" /> : idx + 1}
                  </span>
                  <span
                    className={`text-[15px] leading-relaxed ${
                      done ? 'line-through text-[#7F97BA]' : 'text-[#F2F6FD]'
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
                        className="min-h-[38px] px-3.5 rounded-full bg-[#2589FF]/18 border border-[#38BDF8]/50 text-[#38BDF8] text-[13px] font-medium inline-flex items-center gap-1.5 active:scale-[0.97] transition cursor-pointer"
                      >
                        <Timer size={15} weight="bold" />
                        Start {t.label} timer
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
