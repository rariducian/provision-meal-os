import React, { useState } from 'react';
import {
  motion,
  useMotionValue,
  useTransform,
  AnimatePresence,
  PanInfo,
} from 'framer-motion';
import {
  Check,
  X,
  ArrowCounterClockwise,
  CaretRight,
  Baby,
  Tag,
  CookingPot,
  Fire,
  Repeat,
} from '@phosphor-icons/react';
import { PartnerId, Recipe } from '../data/mealData';

interface SwipeDeckProps {
  candidates: Recipe[];
  approvedIds: string[];
  maxMeals: number;
  activePartner: PartnerId;
  partnerVotes: Record<string, Record<PartnerId, 'YES' | 'NO' | 'PENDING'>>;
  twistEnabled: Record<string, boolean>;
  cookedHistory: Record<
    string,
    { lastDate: string; rating: string; naomiVerdict: string; timesCooked: number }
  >;
  canUndo: boolean;
  onSwipe: (recipeId: string, decision: 'YES' | 'NO') => void;
  onUndo: () => void;
  onToggleTwist: (recipeId: string) => void;
  onInspect: (recipe: Recipe) => void;
  onResetDeck: () => void;
  onOpenPlan: () => void;
}

const SWIPE_THRESHOLD = 95;

export const SwipeDeck: React.FC<SwipeDeckProps> = ({
  candidates,
  approvedIds,
  maxMeals,
  activePartner,
  partnerVotes,
  twistEnabled,
  cookedHistory,
  canUndo,
  onSwipe,
  onUndo,
  onToggleTwist,
  onInspect,
  onResetDeck,
  onOpenPlan,
}) => {
  const [exitDir, setExitDir] = useState<'YES' | 'NO' | null>(null);
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-220, 0, 220], [-10, 0, 10]);
  const yesOpacity = useTransform(x, [25, 110], [0, 1]);
  const noOpacity = useTransform(x, [-110, -25], [1, 0]);

  const slotsFull = approvedIds.length >= maxMeals;
  const current = candidates[0];
  const next = candidates[1];

  const triggerSwipe = (decision: 'YES' | 'NO') => {
    if (!current) return;
    if (decision === 'YES' && slotsFull) return;
    setExitDir(decision);
    setTimeout(() => {
      onSwipe(current.id, decision);
      x.set(0);
      setExitDir(null);
    }, 170);
  };

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x > SWIPE_THRESHOLD && !slotsFull) {
      triggerSwipe('YES');
    } else if (info.offset.x < -SWIPE_THRESHOLD) {
      triggerSwipe('NO');
    }
  };

  if (slotsFull) {
    return (
      <div className="flex flex-col justify-center min-h-[460px] py-4">
        <div className="ios-card rounded-[24px] p-6 space-y-5">
          <div className="flex items-center justify-between">
            <span className="font-mono-tech text-[11px] tracking-[0.14em] text-[#34D399] uppercase">
              3 / 3 Slots Locked
            </span>
            <span className="text-xs text-[#8CA3C4]">Weekly cap reached</span>
          </div>
          <div className="space-y-1.5">
            <h2 className="text-[22px] font-semibold tracking-tight text-[#F2F6FD]">
              Weekly Plan Ready
            </h2>
            <p className="text-[14px] text-[#9BB4D8] leading-relaxed">
              Your 3 batch meals cover Thu–Wed with zero cooking on busy market nights. Review
              partner sign-off, 2-shop list, or calendar invites.
            </p>
          </div>
          <div className="flex flex-col gap-2.5 pt-1">
            <button
              type="button"
              onClick={onOpenPlan}
              className="min-h-[50px] w-full rounded-2xl bg-[#2589FF] text-[#040811] font-semibold text-[15px] active:scale-[0.98] transition-transform cursor-pointer"
            >
              Review Weekly Plan
            </button>
            <button
              type="button"
              onClick={onUndo}
              disabled={!canUndo}
              className="min-h-[46px] w-full rounded-2xl bg-white/[0.06] text-[#CBD9EE] font-medium text-[14px] disabled:opacity-40 active:scale-[0.98] transition-transform cursor-pointer"
            >
              Undo Last Swipe
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!current) {
    return (
      <div className="ios-card rounded-[24px] p-6 text-center space-y-4 my-8">
        <p className="font-mono-tech text-xs tracking-[0.14em] text-[#38BDF8] uppercase">
          Queue Complete · {approvedIds.length}/{maxMeals} Approved
        </p>
        <p className="text-[14px] text-[#9BB4D8]">
          All RecipeTin Eats &amp; specials candidates reviewed for this week.
        </p>
        <button
          type="button"
          onClick={onResetDeck}
          className="min-h-[46px] px-6 rounded-2xl bg-[#2589FF]/15 border border-[#2589FF]/50 text-[#38BDF8] font-medium text-[14px] active:scale-[0.98] transition cursor-pointer"
        >
          Reload Skipped Meals
        </button>
      </div>
    );
  }

  const votes = partnerVotes[current.id] || current.defaultPartnerVote;
  const otherPartner: PartnerId = activePartner === 'MANN' ? 'TIFFANY' : 'MANN';
  const otherVote = votes[otherPartner];
  const history = cookedHistory[current.id] || current.previouslyCooked;
  const isTwistOn = Boolean(twistEnabled[current.id]);

  return (
    <div className="flex flex-col h-full justify-between gap-4">
      {/* Card Stack */}
      <div className="relative flex-1 min-h-[465px] max-h-[575px] w-full">
        {next && (
          <div className="absolute inset-0 scale-[0.95] translate-y-3 opacity-35 pointer-events-none rounded-[24px] overflow-hidden ios-group">
            <img
              src={next.image}
              alt={next.title}
              className="w-full h-56 object-cover opacity-60"
            />
          </div>
        )}

        <AnimatePresence mode="popLayout" initial={false}>
          <motion.article
            key={current.id}
            style={{ x, rotate }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.85}
            onDragEnd={handleDragEnd}
            initial={{ scale: 0.96, opacity: 0, y: 10 }}
            animate={
              exitDir === 'YES'
                ? { x: 360, opacity: 0, rotate: 12 }
                : exitDir === 'NO'
                ? { x: -360, opacity: 0, rotate: -12 }
                : { x: 0, opacity: 1, scale: 1, y: 0 }
            }
            exit={{ opacity: 0 }}
            transition={{ type: 'spring', stiffness: 280, damping: 26 }}
            className="absolute inset-0 rounded-[24px] overflow-hidden ios-card flex flex-col cursor-grab active:cursor-grabbing select-none"
          >
            {/* Swipe Stamp Overlays */}
            <motion.div
              style={{ opacity: yesOpacity }}
              className="pointer-events-none absolute top-4 left-4 z-20 px-3.5 py-1.5 rounded-full border border-[#34D399] bg-[#060A12]/85 font-semibold text-xs tracking-[0.14em] text-[#34D399] uppercase"
            >
              Approve
            </motion.div>
            <motion.div
              style={{ opacity: noOpacity }}
              className="pointer-events-none absolute top-4 right-4 z-20 px-3.5 py-1.5 rounded-full border border-[#F87171] bg-[#060A12]/85 font-semibold text-xs tracking-[0.14em] text-[#F87171] uppercase"
            >
              Pass
            </motion.div>

            {/* Full-Bleed Real RecipeTin Eats Photo */}
            <div className="relative h-[235px] shrink-0 overflow-hidden bg-[#080E1A]">
              <img
                src={current.image}
                alt={current.title}
                draggable={false}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A1120] via-[#0A1120]/25 to-black/25" />

              {/* Frosted Top Badges */}
              <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#060A12]/78 backdrop-blur-md border border-[#34D399]/40 font-mono-tech text-[11px] font-medium text-[#34D399]">
                  <Tag size={12} weight="bold" />
                  Save ${current.savingsAud.toFixed(2)} · {current.stores.join(' + ')}
                </span>
                <span
                  className={`px-2.5 py-1 rounded-full bg-[#060A12]/78 backdrop-blur-md border text-[11px] font-medium ${
                    otherVote === 'YES'
                      ? 'border-[#38BDF8]/50 text-[#38BDF8]'
                      : 'border-white/15 text-[#9BB4D8]'
                  }`}
                >
                  {otherPartner === 'TIFFANY' ? 'Tiff' : 'Mann'}: {otherVote === 'YES' ? 'Yes' : 'Pending'}
                </span>
              </div>

              {/* Clean Title Overlay */}
              <div className="absolute bottom-3 left-4 right-4">
                <div className="flex items-center gap-2 text-[11px] font-medium text-[#93C5FD] mb-0.5">
                  <span className="inline-flex items-center gap-1">
                    {current.appliance === 'INSTANT POT' ? (
                      <CookingPot size={13} />
                    ) : (
                      <Fire size={13} />
                    )}
                    {current.appliance === 'INSTANT POT' ? 'Instant Pot' : 'Oven'}
                  </span>
                  <span className="opacity-50">·</span>
                  <span>{current.batchDays}-day batch</span>
                  <span className="opacity-50">·</span>
                  <span>{current.sourceName}</span>
                </div>
                <h2 className="text-[20px] font-semibold leading-snug tracking-tight text-white line-clamp-2">
                  {current.title}
                </h2>
              </div>
            </div>

            {/* Clean Airy Card Body (Apple HIG Progressive Disclosure) */}
            <div className="flex-1 px-4 py-3.5 flex flex-col justify-between gap-3">
              {/* Repeat / Twist Pill if previously cooked */}
              {history ? (
                <div className="rounded-2xl bg-[#10203D] border border-[#2589FF]/40 px-3.5 py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#38BDF8]">
                      <Repeat size={13} weight="bold" />
                      Cooked {history.timesCooked}× · Twist ready
                    </div>
                    <p className="text-[13px] text-[#EDF3FC] truncate mt-0.5">
                      {current.twist.title}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleTwist(current.id);
                    }}
                    className={`shrink-0 min-h-[34px] px-3 rounded-full text-xs font-semibold transition cursor-pointer ${
                      isTwistOn
                        ? 'bg-[#2589FF] text-[#040914]'
                        : 'bg-white/[0.08] text-[#38BDF8]'
                    }`}
                  >
                    {isTwistOn ? 'Twist On' : 'Try Twist'}
                  </button>
                </div>
              ) : (
                <p className="text-[13px] text-[#9BB4D8] truncate">
                  {current.specialsHighlight}
                </p>
              )}

              {/* 4-Metric Clean Telemetry Strip */}
              <div className="grid grid-cols-4 gap-2">
                <div className="rounded-2xl bg-white/[0.04] py-2.5 px-1 text-center">
                  <div className="font-mono-tech text-[15px] font-semibold text-[#F2F6FD]">
                    {current.macros.proteinG}g
                  </div>
                  <div className="text-[11px] text-[#8CA3C4] mt-0.5">Protein</div>
                </div>
                <div className="rounded-2xl bg-white/[0.04] py-2.5 px-1 text-center">
                  <div className="font-mono-tech text-[15px] font-semibold text-[#F2F6FD]">
                    {current.macros.fibreG}g
                  </div>
                  <div className="text-[11px] text-[#8CA3C4] mt-0.5">Fibre</div>
                </div>
                <div className="rounded-2xl bg-white/[0.04] py-2.5 px-1 text-center">
                  <div className="font-mono-tech text-[15px] font-semibold text-[#34D399]">
                    {current.macros.sodiumMg}mg
                  </div>
                  <div className="text-[11px] text-[#8CA3C4] mt-0.5">Low-Na</div>
                </div>
                <div className="rounded-2xl bg-white/[0.04] py-2.5 px-1 text-center">
                  <div className="font-mono-tech text-[15px] font-semibold text-[#38BDF8]">
                    {current.activeMinutes}m
                  </div>
                  <div className="text-[11px] text-[#8CA3C4] mt-0.5">Active</div>
                </div>
              </div>

              {/* Naomi Split + Tap for Full Recipe Row (44pt+ touch target) */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onInspect(current);
                }}
                className="w-full min-h-[54px] rounded-2xl bg-[#0D1A31] border border-white/[0.08] px-3.5 py-2.5 flex items-center justify-between gap-3 text-left active:scale-[0.99] transition cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#38BDF8]">
                    <Baby size={14} weight="bold" />
                    Naomi (12m+) · Split at Step {current.babyProtocol.splitAtStep}
                  </div>
                  <p className="text-[12px] text-[#B8CCE8] truncate mt-0.5">
                    {current.babyProtocol.instruction}
                  </p>
                </div>
                <CaretRight size={16} className="text-[#7F97BA] shrink-0" />
              </button>
            </div>
          </motion.article>
        </AnimatePresence>
      </div>

      {/* One-Handed iOS Thumb-Zone Controls (56px height) */}
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 pt-0.5">
        <button
          type="button"
          onClick={() => triggerSwipe('NO')}
          className="h-14 rounded-full bg-[#1C111A] border border-[#F87171]/35 text-[#FCA5A5] font-semibold text-[15px] flex items-center justify-center gap-2 active:scale-[0.96] transition cursor-pointer"
        >
          <X size={19} weight="bold" />
          Pass
        </button>

        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          aria-label="Undo last swipe"
          className="h-14 w-14 rounded-full bg-white/[0.06] border border-white/[0.1] text-[#A5BCDE] flex items-center justify-center disabled:opacity-30 active:scale-[0.95] transition cursor-pointer"
        >
          <ArrowCounterClockwise size={20} weight="bold" />
        </button>

        <button
          type="button"
          onClick={() => triggerSwipe('YES')}
          className="h-14 rounded-full bg-[#2589FF] text-[#040914] font-semibold text-[15px] flex items-center justify-center gap-2 shadow-[0_8px_24px_-8px_rgba(37,137,255,0.65)] active:scale-[0.96] transition cursor-pointer"
        >
          <Check size={19} weight="bold" />
          Approve
        </button>
      </div>
    </div>
  );
};
