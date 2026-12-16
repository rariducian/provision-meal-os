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
  const rotate = useTransform(x, [-220, 0, 220], [-9, 0, 9]);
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
        <div className="tokyo-card rounded-[20px] p-6 space-y-5">
          <div className="flex items-center justify-between">
            <span className="tokyo-sticker px-2.5 py-1 rounded-md font-mono-tech text-[11px] font-semibold uppercase -rotate-1">
              3 / 3 PACK LOCKED
            </span>
            <span className="font-mono-tech text-[11px] text-[#5C6455] uppercase">
              MAX 3 MEALS
            </span>
          </div>
          <div className="space-y-1.5">
            <h2 className="font-editorial text-[30px] font-extrabold tracking-tight leading-none text-[#111111] uppercase">
              Weekly Batch Ready
            </h2>
            <p className="text-[14px] text-[#4A4F45] leading-relaxed">
              Your 3 batch meals cover Thu–Wed with zero cooking on busy market nights. Review
              partner sign-off, consolidated 2-shop list, or calendar invites.
            </p>
          </div>
          <div className="flex flex-col gap-2.5 pt-1">
            <button
              type="button"
              onClick={onOpenPlan}
              className="min-h-[52px] w-full rounded-full bg-[#111111] text-white font-editorial font-bold text-[17px] tracking-wider uppercase active:scale-[0.98] transition-transform cursor-pointer"
            >
              Review Weekly Pack
            </button>
            <button
              type="button"
              onClick={onUndo}
              disabled={!canUndo}
              className="min-h-[46px] w-full rounded-full border border-[#111111]/25 bg-[#F7F6F2] text-[#111111] font-medium text-[14px] disabled:opacity-40 active:scale-[0.98] transition-transform cursor-pointer"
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
      <div className="tokyo-card rounded-[20px] p-6 text-center space-y-4 my-8">
        <p className="font-mono-tech text-xs tracking-[0.12em] text-[#5C6455] uppercase">
          QUEUE COMPLETE · {approvedIds.length}/{maxMeals} APPROVED
        </p>
        <p className="text-[14px] text-[#4A4F45]">
          All RecipeTin Eats &amp; specials candidates reviewed for this week.
        </p>
        <button
          type="button"
          onClick={onResetDeck}
          className="min-h-[48px] px-6 rounded-full bg-[#111111] text-white font-semibold text-[14px] active:scale-[0.98] transition cursor-pointer"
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
      {/* Editorial Deck Heading */}
      <div className="flex items-end justify-between px-0.5">
        <div>
          <div className="font-mono-tech text-[10px] tracking-[0.14em] text-[#5C6455] uppercase">
            3-MEAL BATCH DECK · RECIPETIN EATS
          </div>
          <h1 className="font-editorial text-[32px] font-extrabold leading-none tracking-tight text-[#111111] uppercase mt-0.5">
            WEEKLY BATCH 51
          </h1>
        </div>
        <span className="tokyo-sticker px-2.5 py-1 rounded-md font-editorial font-bold text-[12px] tracking-wider uppercase rotate-2 shrink-0">
          SPECIAL PACK
        </span>
      </div>

      {/* Tactile Stacked Editorial Card Deck */}
      <div className="relative flex-1 min-h-[430px] max-h-[530px] w-full">
        {next && (
          <div className="absolute inset-0 scale-[0.96] translate-y-3 pointer-events-none rounded-[20px] bg-white border-[1.5px] border-[#111111]/40 overflow-hidden flex flex-col justify-end p-3">
            <div className="font-editorial text-[15px] font-bold uppercase text-[#5C6455] truncate">
              NEXT // {next.title}
            </div>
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
            className="absolute inset-0 rounded-[20px] overflow-hidden tokyo-card flex flex-col cursor-grab active:cursor-grabbing select-none"
          >
            {/* Swipe Stamp Overlays */}
            <motion.div
              style={{ opacity: yesOpacity }}
              className="pointer-events-none absolute top-4 left-4 z-20 px-3.5 py-1.5 rounded-md border-[1.5px] border-[#111111] bg-[#D4FF00] font-editorial font-extrabold text-base tracking-[0.12em] text-[#111111] uppercase -rotate-6"
            >
              APPROVE
            </motion.div>
            <motion.div
              style={{ opacity: noOpacity }}
              className="pointer-events-none absolute top-4 right-4 z-20 px-3.5 py-1.5 rounded-md border-[1.5px] border-[#111111] bg-[#111111] font-editorial font-extrabold text-base tracking-[0.12em] text-white uppercase rotate-6"
            >
              PASS
            </motion.div>

            {/* Framed Editorial Food Photography */}
            <div className="p-2.5 pb-0 shrink-0">
              <div className="relative h-[200px] rounded-[14px] overflow-hidden border border-[#111111]/15 bg-[#ECEAE2]">
                <img
                  src={current.image}
                  alt={current.title}
                  draggable={false}
                  className="w-full h-full object-cover"
                />
                {/* Convenience-store Neon Price Sticker */}
                <div className="absolute top-2.5 left-2.5 right-2.5 flex items-start justify-between gap-2">
                  <span className="tokyo-sticker inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-mono-tech text-[11px] font-semibold -rotate-1">
                    <Tag size={12} weight="bold" />
                    SAVE ${current.savingsAud.toFixed(2)} · {current.stores.join('+')}
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-full border text-[11px] font-semibold ${
                      otherVote === 'YES'
                        ? 'bg-[#111111] text-[#D4FF00] border-[#111111]'
                        : 'bg-white/92 text-[#111111] border-[#111111]/30'
                    }`}
                  >
                    {otherPartner === 'TIFFANY' ? 'Tiff' : 'Mann'}:{' '}
                    {otherVote === 'YES' ? 'Yes' : 'Pending'}
                  </span>
                </div>

                {/* Bottom-Right Time Pill */}
                <span className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-full bg-white/95 border border-[#111111] font-mono-tech text-[11px] font-semibold text-[#111111]">
                  {current.activeMinutes} MIN ACTIVE
                </span>
              </div>
            </div>

            {/* Editorial Metadata & Progressive Disclosure Body */}
            <div className="flex-1 px-3.5 py-3 flex flex-col justify-between gap-2.5">
              <div>
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono-tech text-[#5C6455] uppercase">
                  <span className="inline-flex items-center gap-1">
                    {current.appliance === 'INSTANT POT' ? (
                      <CookingPot size={13} className="text-[#111111]" />
                    ) : (
                      <Fire size={13} className="text-[#111111]" />
                    )}
                    {current.appliance} · {current.batchDays}-DAY BATCH
                  </span>
                  <span>{current.code}</span>
                </div>
                <h2 className="font-editorial text-[23px] font-extrabold leading-[1.08] tracking-tight text-[#111111] uppercase mt-1 line-clamp-2">
                  {current.title}
                </h2>
              </div>

              {/* Repeat / Twist Pill if previously cooked */}
              {history ? (
                <div className="rounded-xl bg-[#F7F6F2] border border-[#111111] px-3 py-2 flex items-center justify-between gap-2.5">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1 font-mono-tech text-[10px] font-semibold text-[#111111] uppercase">
                      <Repeat size={12} weight="bold" />
                      COOKED {history.timesCooked}× · TWIST READY
                    </div>
                    <p className="text-[12px] text-[#4A4F45] truncate mt-0.5">
                      {current.twist.title}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleTwist(current.id);
                    }}
                    className={`shrink-0 min-h-[32px] px-3 rounded-full text-[11px] font-semibold border border-[#111111] transition cursor-pointer ${
                      isTwistOn
                        ? 'bg-[#D4FF00] text-[#111111]'
                        : 'bg-white text-[#111111]'
                    }`}
                  >
                    {isTwistOn ? 'Twist On' : 'Try Twist'}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-1.5">
                  <div className="rounded-xl bg-[#F7F6F2] border border-[#111111]/12 py-2 px-1 text-center">
                    <div className="font-mono-tech text-[14px] font-semibold text-[#111111]">
                      {current.macros.proteinG}g
                    </div>
                    <div className="text-[10px] text-[#5C6455] uppercase font-mono-tech">
                      Protein
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#F7F6F2] border border-[#111111]/12 py-2 px-1 text-center">
                    <div className="font-mono-tech text-[14px] font-semibold text-[#111111]">
                      {current.macros.fibreG}g
                    </div>
                    <div className="text-[10px] text-[#5C6455] uppercase font-mono-tech">
                      Fibre
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#F7F6F2] border border-[#111111]/12 py-2 px-1 text-center">
                    <div className="font-mono-tech text-[14px] font-semibold text-[#111111]">
                      {current.macros.sodiumMg}mg
                    </div>
                    <div className="text-[10px] text-[#5C6455] uppercase font-mono-tech">
                      Low-Na
                    </div>
                  </div>
                </div>
              )}

              {/* Naomi Split + Tap for Full Recipe Row (44pt+ touch target) */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onInspect(current);
                }}
                className="w-full min-h-[50px] rounded-xl bg-[#F7F6F2] border border-[#111111]/20 px-3 py-2 flex items-center justify-between gap-2.5 text-left active:scale-[0.99] transition cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#111111]">
                    <Baby size={14} weight="bold" />
                    Naomi (12m+) · Split at Step {current.babyProtocol.splitAtStep}
                  </div>
                  <p className="text-[12px] text-[#5C6455] truncate mt-0.5">
                    {current.babyProtocol.instruction}
                  </p>
                </div>
                <CaretRight size={16} className="text-[#111111] shrink-0" />
              </button>
            </div>
          </motion.article>
        </AnimatePresence>
      </div>

      {/* One-Handed Thumb-Zone Pill Controls (56px height) */}
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2.5 pt-0.5">
        <button
          type="button"
          onClick={() => triggerSwipe('NO')}
          className="h-14 rounded-full bg-white border-[1.5px] border-[#111111] text-[#111111] font-editorial font-bold text-[17px] tracking-wider uppercase flex items-center justify-center gap-1.5 active:scale-[0.96] transition cursor-pointer"
        >
          <X size={18} weight="bold" />
          Pass
        </button>

        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          aria-label="Undo last swipe"
          className="h-14 w-14 rounded-full bg-white border border-[#111111]/30 text-[#111111] flex items-center justify-center disabled:opacity-30 active:scale-[0.95] transition cursor-pointer"
        >
          <ArrowCounterClockwise size={19} weight="bold" />
        </button>

        <button
          type="button"
          onClick={() => triggerSwipe('YES')}
          className="h-14 rounded-full bg-[#111111] text-[#D4FF00] font-editorial font-bold text-[17px] tracking-wider uppercase flex items-center justify-center gap-1.5 shadow-[0_4px_0_rgba(17,17,17,0.2)] active:scale-[0.96] transition cursor-pointer"
        >
          <Check size={18} weight="bold" />
          Approve
        </button>
      </div>
    </div>
  );
};
