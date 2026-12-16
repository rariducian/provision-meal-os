import React from 'react';
import {
  CheckCircle,
  Trash,
  Repeat,
  Baby,
  ArrowRight,
  Clock,
  ThumbsUp,
  ArrowUp,
  ArrowDown,
  CookingPot,
  CalendarPlus,
} from '@phosphor-icons/react';
import { PartnerId, Recipe } from '../data/mealData';

interface PlanViewProps {
  approvedRecipes: Recipe[];
  maxMeals: number;
  partnerVotes: Record<string, Record<PartnerId, 'YES' | 'NO' | 'PENDING'>>;
  twistEnabled: Record<string, boolean>;
  cookedHistory: Record<
    string,
    { lastDate: string; rating: string; naomiVerdict: string; timesCooked: number }
  >;
  planApprovedBy: Record<PartnerId, boolean>;
  activePartner: PartnerId;
  dayShift: number;
  onShiftWeek: (delta: number) => void;
  onSwapSlot: (index: number, direction: -1 | 1) => void;
  onStartCookMode: (recipe: Recipe) => void;
  onRemoveMeal: (recipeId: string) => void;
  onInspect: (recipe: Recipe) => void;
  onToggleTwist: (recipeId: string) => void;
  onTogglePartnerSignoff: (partner: PartnerId) => void;
  onGoToShop: () => void;
  onGoToDeck: () => void;
}

function getBatchWindows(dayShift: number) {
  if (dayShift === 0) {
    return [
      { label: 'Batch 1 · Thu–Sat', note: 'Covers Fri Twilight Market & Sat Carols' },
      { label: 'Batch 2 · Sun–Mon', note: 'Covers Sun dinner & Mon Playgroup' },
      { label: 'Batch 3 · Tue–Wed', note: 'Closes week with zero midweek stress' },
    ];
  }
  return [
    { label: `Batch 1 · Shifted +${dayShift}d`, note: 'Pushed forward after busy night' },
    { label: `Batch 2 · Shifted +${dayShift}d`, note: 'Calendar & reminders auto-shifted' },
    { label: `Batch 3 · Shifted +${dayShift}d`, note: 'Zero-guilt flexible batch window' },
  ];
}

export const PlanView: React.FC<PlanViewProps> = ({
  approvedRecipes,
  maxMeals,
  partnerVotes,
  twistEnabled,
  cookedHistory,
  planApprovedBy,
  activePartner,
  dayShift,
  onShiftWeek,
  onSwapSlot,
  onStartCookMode,
  onRemoveMeal,
  onInspect,
  onToggleTwist,
  onTogglePartnerSignoff,
  onGoToShop,
  onGoToDeck,
}) => {
  const totalSavings = approvedRecipes.reduce((acc, r) => acc + r.savingsAud, 0);
  const totalEst = approvedRecipes.reduce((acc, r) => acc + r.estCostAud, 0);
  const totalActiveMin = approvedRecipes.reduce((acc, r) => acc + r.activeMinutes, 0);
  const bothSigned = planApprovedBy.MANN && planApprovedBy.TIFFANY;
  const windows = getBatchWindows(dayShift);

  return (
    <div className="space-y-4 pb-4">
      <div className="flex items-end justify-between px-0.5">
        <div>
          <p className="text-[12px] font-medium text-[#38BDF8]">
            Dec 17 – Dec 23 {dayShift > 0 ? `(Shifted +${dayShift}d)` : ''}
          </p>
          <h1 className="text-[22px] font-semibold tracking-tight text-white">Weekly Plan</h1>
        </div>
        <span className="font-mono-tech text-[12px] text-[#34D399] font-medium">
          {approvedRecipes.length}/{maxMeals} slots
        </span>
      </div>

      {/* Summary & Dual Partner Approval Card */}
      <div className="ios-group rounded-2xl p-4 space-y-3.5">
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-xl bg-white/[0.04] p-3">
            <div className="font-mono-tech text-[16px] font-semibold text-[#34D399]">
              ${totalSavings.toFixed(2)}
            </div>
            <div className="text-[11px] text-[#8CA3C4] mt-0.5">Saved</div>
          </div>
          <div className="rounded-xl bg-white/[0.04] p-3">
            <div className="font-mono-tech text-[16px] font-semibold text-white">
              ${totalEst.toFixed(0)}
            </div>
            <div className="text-[11px] text-[#8CA3C4] mt-0.5">Est. Basket</div>
          </div>
          <div className="rounded-xl bg-white/[0.04] p-3">
            <div className="font-mono-tech text-[16px] font-semibold text-[#38BDF8]">
              {totalActiveMin}m
            </div>
            <div className="text-[11px] text-[#8CA3C4] mt-0.5">Active Prep</div>
          </div>
        </div>

        <div className="pt-3 border-t border-white/[0.08] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {(['MANN', 'TIFFANY'] as PartnerId[]).map((p) => {
              const signed = planApprovedBy[p];
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => onTogglePartnerSignoff(p)}
                  className={`min-h-[38px] px-3.5 rounded-full text-[12px] font-medium flex items-center gap-1.5 cursor-pointer transition ${
                    signed
                      ? 'bg-[#34D399]/18 border border-[#34D399]/50 text-[#34D399]'
                      : 'bg-white/[0.06] border border-white/[0.1] text-[#A5BCDE]'
                  }`}
                >
                  <CheckCircle size={15} weight={signed ? 'fill' : 'regular'} />
                  {p === 'TIFFANY' ? 'Tiff' : 'Mann'}: {signed ? 'Approved' : 'Tap to OK'}
                </button>
              );
            })}
          </div>
          <span className="text-[11px] text-[#7F97BA]">
            {bothSigned ? 'Locked' : `As ${activePartner === 'TIFFANY' ? 'Tiff' : 'Mann'}`}
          </span>
        </div>
      </div>

      {/* Zero-Guilt Weeknight Recovery Bar */}
      {approvedRecipes.length > 0 && (
        <div className="ios-group rounded-2xl px-4 py-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[13px] font-medium text-white flex items-center gap-1.5">
              <CalendarPlus size={15} className="text-[#F59E0B]" />
              Weeknight blew up?
            </div>
            <p className="text-[12px] text-[#8CA3C4]">
              Push cook days +1d or swap batch order below.
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onShiftWeek(1)}
              className="min-h-[38px] px-3 rounded-full bg-[#F59E0B]/18 border border-[#F59E0B]/40 text-[#FBBF24] text-[12px] font-semibold cursor-pointer active:scale-95 transition"
            >
              Shift +1d
            </button>
            {dayShift > 0 && (
              <button
                type="button"
                onClick={() => onShiftWeek(-dayShift)}
                className="min-h-[38px] px-3 rounded-full bg-white/[0.07] text-[#CBD9EE] text-[12px] cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      )}

      {/* 3-Meal Batch Slots with Flexible Swap + Cook Mode */}
      <div className="space-y-3">
        {Array.from({ length: maxMeals }).map((_, slotIdx) => {
          const recipe = approvedRecipes[slotIdx];
          const win = windows[slotIdx];

          if (!recipe) {
            return (
              <button
                key={slotIdx}
                type="button"
                onClick={onGoToDeck}
                className="w-full min-h-[76px] rounded-2xl border border-dashed border-white/[0.16] bg-white/[0.02] p-4 text-left flex items-center justify-between active:scale-[0.99] transition cursor-pointer"
              >
                <div>
                  <div className="text-[12px] font-semibold text-[#8CA3C4]">{win.label}</div>
                  <div className="text-[14px] text-[#CBD9EE] mt-0.5">
                    Tap to swipe a RecipeTin Eats meal
                  </div>
                </div>
                <ArrowRight size={18} className="text-[#38BDF8]" />
              </button>
            );
          }

          const votes = partnerVotes[recipe.id] || recipe.defaultPartnerVote;
          const isTwist = Boolean(twistEnabled[recipe.id]);
          const log = cookedHistory[recipe.id] || recipe.previouslyCooked;

          return (
            <div key={recipe.id} className="ios-group rounded-2xl overflow-hidden">
              <div className="px-3.5 py-2 bg-white/[0.03] border-b border-white/[0.07] flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-[12px] font-semibold text-[#38BDF8]">{win.label}</span>
                  <span className="text-[11px] text-[#8CA3C4] ml-2 hidden sm:inline">
                    {win.note}
                  </span>
                </div>
                {/* Flexible Day Swap Controls */}
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={slotIdx === 0}
                    onClick={() => onSwapSlot(slotIdx, -1)}
                    aria-label="Swap earlier"
                    className="w-8 h-8 rounded-full bg-white/[0.06] text-[#CBD9EE] disabled:opacity-25 flex items-center justify-center cursor-pointer"
                  >
                    <ArrowUp size={14} weight="bold" />
                  </button>
                  <button
                    type="button"
                    disabled={slotIdx >= approvedRecipes.length - 1}
                    onClick={() => onSwapSlot(slotIdx, 1)}
                    aria-label="Swap later"
                    className="w-8 h-8 rounded-full bg-white/[0.06] text-[#CBD9EE] disabled:opacity-25 flex items-center justify-center cursor-pointer"
                  >
                    <ArrowDown size={14} weight="bold" />
                  </button>
                </div>
              </div>

              <div className="p-3.5 space-y-3">
                <div className="flex gap-3.5">
                  <img
                    src={recipe.image}
                    alt={recipe.title}
                    onClick={() => onInspect(recipe)}
                    className="w-20 h-20 rounded-xl object-cover shrink-0 border border-white/[0.08] cursor-pointer"
                  />
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onInspect(recipe)}
                          className="text-left text-[15px] font-semibold text-white leading-snug hover:text-[#38BDF8] cursor-pointer"
                        >
                          {recipe.title}
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveMeal(recipe.id)}
                          aria-label="Remove meal"
                          className="w-9 h-9 -mt-1 -mr-1 rounded-full text-[#7F97BA] hover:text-[#F87171] hover:bg-white/[0.06] flex items-center justify-center shrink-0 cursor-pointer"
                        >
                          <Trash size={17} />
                        </button>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 mt-1 text-[12px] text-[#9BB4D8]">
                        <span>{recipe.appliance === 'INSTANT POT' ? 'Instant Pot' : 'Oven'}</span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock size={12} /> {recipe.activeMinutes}m active
                        </span>
                        <span>·</span>
                        <span className="text-[#34D399] font-medium">
                          Save ${recipe.savingsAud.toFixed(2)}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 mt-2">
                      <span className="px-2.5 py-1 rounded-full bg-[#0D1D38] text-[11px] font-medium text-[#38BDF8] inline-flex items-center gap-1">
                        <Baby size={12} /> Step {recipe.babyProtocol.splitAtStep} Split
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-white/[0.05] text-[11px] text-[#A5BCDE]">
                        M:{votes.MANN === 'YES' ? 'Yes' : '—'} / T:{votes.TIFFANY === 'YES' ? 'Yes' : '—'}
                      </span>
                      {log && (
                        <button
                          type="button"
                          onClick={() => onToggleTwist(recipe.id)}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer ${
                            isTwist
                              ? 'bg-[#2589FF] text-[#040914] font-semibold'
                              : 'bg-[#10203D] text-[#38BDF8]'
                          }`}
                        >
                          <Repeat size={11} />
                          {isTwist ? 'Twist On' : 'Add Twist'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onInspect(recipe)}
                        className="px-2.5 py-1 rounded-full bg-[#34D399]/12 text-[11px] font-medium text-[#34D399] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <ThumbsUp size={11} />
                        {log ? `${log.rating} (${log.timesCooked}×)` : 'Log Cooked'}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Launch In-Kitchen Cook Mode */}
                <button
                  type="button"
                  onClick={() => onStartCookMode(recipe)}
                  className="w-full min-h-[44px] rounded-xl bg-[#102242] border border-[#2589FF]/45 text-[#38BDF8] font-semibold text-[13px] flex items-center justify-center gap-2 active:scale-[0.98] transition cursor-pointer"
                >
                  <CookingPot size={16} weight="bold" />
                  Start Cook Mode (Keep Awake + Timers)
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {approvedRecipes.length > 0 && (
        <button
          type="button"
          onClick={onGoToShop}
          className="w-full min-h-[52px] rounded-2xl bg-[#2589FF] text-[#040914] font-semibold text-[15px] flex items-center justify-center gap-2 active:scale-[0.98] transition cursor-pointer"
        >
          Open Consolidated 2-Shop List
          <ArrowRight size={18} weight="bold" />
        </button>
      )}
    </div>
  );
};
