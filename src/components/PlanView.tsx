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
      { label: '01 / THU–SAT', note: 'Covers Fri Twilight Market & Sat Carols' },
      { label: '02 / SUN–MON', note: 'Covers Sun dinner & Mon Playgroup' },
      { label: '03 / TUE–WED', note: 'Closes week with zero midweek stress' },
    ];
  }
  return [
    { label: `01 / SHIFTED +${dayShift}D`, note: 'Pushed forward after busy night' },
    { label: `02 / SHIFTED +${dayShift}D`, note: 'Calendar & reminders auto-shifted' },
    { label: `03 / SHIFTED +${dayShift}D`, note: 'Zero-guilt flexible batch window' },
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
          <p className="font-mono-tech text-[11px] text-[#5C6455] uppercase">
            DEC 17 – DEC 23 {dayShift > 0 ? `(SHIFTED +${dayShift}D)` : ''}
          </p>
          <h1 className="font-editorial text-[32px] font-extrabold leading-none tracking-tight text-[#111111] uppercase mt-0.5">
            WEEKLY PACK
          </h1>
        </div>
        <span className="tokyo-sticker px-2.5 py-1 rounded-md font-mono-tech text-[11px] font-semibold">
          {approvedRecipes.length}/{maxMeals} SLOTS
        </span>
      </div>

      {/* Summary & Dual Partner Approval Card */}
      <div className="tokyo-card rounded-[18px] p-4 space-y-3.5">
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-xl bg-[#D4FF00]/40 border border-[#111111]/20 p-3">
            <div className="font-mono-tech text-[16px] font-bold text-[#111111]">
              ${totalSavings.toFixed(2)}
            </div>
            <div className="font-mono-tech text-[10px] text-[#4A4F45] uppercase mt-0.5">Saved</div>
          </div>
          <div className="rounded-xl bg-[#F7F6F2] border border-[#111111]/12 p-3">
            <div className="font-mono-tech text-[16px] font-bold text-[#111111]">
              ${totalEst.toFixed(0)}
            </div>
            <div className="font-mono-tech text-[10px] text-[#5C6455] uppercase mt-0.5">
              Est. Basket
            </div>
          </div>
          <div className="rounded-xl bg-[#F7F6F2] border border-[#111111]/12 p-3">
            <div className="font-mono-tech text-[16px] font-bold text-[#111111]">
              {totalActiveMin}m
            </div>
            <div className="font-mono-tech text-[10px] text-[#5C6455] uppercase mt-0.5">
              Active Prep
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-[#111111]/12 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {(['MANN', 'TIFFANY'] as PartnerId[]).map((p) => {
              const signed = planApprovedBy[p];
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => onTogglePartnerSignoff(p)}
                  className={`min-h-[38px] px-3.5 rounded-full text-[12px] font-semibold flex items-center gap-1.5 cursor-pointer border transition ${
                    signed
                      ? 'bg-[#111111] border-[#111111] text-[#D4FF00]'
                      : 'bg-[#F7F6F2] border-[#111111]/25 text-[#111111]'
                  }`}
                >
                  <CheckCircle size={15} weight={signed ? 'fill' : 'regular'} />
                  {p === 'TIFFANY' ? 'Tiff' : 'Mann'}: {signed ? 'OK' : 'Approve'}
                </button>
              );
            })}
          </div>
          <span className="font-mono-tech text-[11px] text-[#5C6455] uppercase">
            {bothSigned ? 'LOCKED' : `AS ${activePartner === 'TIFFANY' ? 'TIFF' : 'MANN'}`}
          </span>
        </div>
      </div>

      {/* Zero-Guilt Weeknight Recovery Bar */}
      {approvedRecipes.length > 0 && (
        <div className="tokyo-group rounded-2xl px-4 py-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[13px] font-semibold text-[#111111] flex items-center gap-1.5">
              <CalendarPlus size={15} weight="bold" />
              Weeknight blew up?
            </div>
            <p className="text-[12px] text-[#5C6455]">
              Push cook days +1d or swap batch order below.
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onShiftWeek(1)}
              className="min-h-[38px] px-3.5 rounded-full bg-[#D4FF00] border border-[#111111] text-[#111111] font-mono-tech text-[11px] font-semibold uppercase cursor-pointer active:scale-95 transition"
            >
              Shift +1d
            </button>
            {dayShift > 0 && (
              <button
                type="button"
                onClick={() => onShiftWeek(-dayShift)}
                className="min-h-[38px] px-3 rounded-full bg-[#F7F6F2] border border-[#111111]/25 text-[#111111] text-[12px] font-medium cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      )}

      {/* 3-Meal Batch Slots */}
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
                className="w-full min-h-[76px] rounded-[18px] border-[1.5px] border-dashed border-[#111111]/30 bg-white/70 p-4 text-left flex items-center justify-between active:scale-[0.99] transition cursor-pointer"
              >
                <div>
                  <div className="font-mono-tech text-[11px] font-semibold text-[#5C6455]">
                    {win.label}
                  </div>
                  <div className="text-[14px] font-medium text-[#111111] mt-0.5">
                    Tap to swipe a RecipeTin Eats meal
                  </div>
                </div>
                <ArrowRight size={18} className="text-[#111111]" />
              </button>
            );
          }

          const votes = partnerVotes[recipe.id] || recipe.defaultPartnerVote;
          const isTwist = Boolean(twistEnabled[recipe.id]);
          const log = cookedHistory[recipe.id] || recipe.previouslyCooked;

          return (
            <div key={recipe.id} className="tokyo-card rounded-[18px] overflow-hidden">
              <div className="px-3.5 py-2 bg-[#F7F6F2] border-b border-[#111111]/15 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="font-mono-tech text-[11px] font-semibold text-[#111111]">
                    {win.label}
                  </span>
                  <span className="text-[11px] text-[#5C6455] ml-2 hidden sm:inline">
                    {win.note}
                  </span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={slotIdx === 0}
                    onClick={() => onSwapSlot(slotIdx, -1)}
                    aria-label="Swap earlier"
                    className="w-8 h-8 rounded-full bg-white border border-[#111111]/25 text-[#111111] disabled:opacity-25 flex items-center justify-center cursor-pointer"
                  >
                    <ArrowUp size={14} weight="bold" />
                  </button>
                  <button
                    type="button"
                    disabled={slotIdx >= approvedRecipes.length - 1}
                    onClick={() => onSwapSlot(slotIdx, 1)}
                    aria-label="Swap later"
                    className="w-8 h-8 rounded-full bg-white border border-[#111111]/25 text-[#111111] disabled:opacity-25 flex items-center justify-center cursor-pointer"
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
                    className="w-20 h-20 rounded-xl object-cover shrink-0 border border-[#111111]/20 cursor-pointer"
                  />
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onInspect(recipe)}
                          className="text-left font-editorial text-[20px] font-bold text-[#111111] uppercase leading-[1.08] cursor-pointer"
                        >
                          {recipe.title}
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveMeal(recipe.id)}
                          aria-label="Remove meal"
                          className="w-9 h-9 -mt-1 -mr-1 rounded-full text-[#5C6455] hover:text-[#111111] hover:bg-[#F7F6F2] flex items-center justify-center shrink-0 cursor-pointer"
                        >
                          <Trash size={17} />
                        </button>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 mt-1 font-mono-tech text-[11px] text-[#5C6455]">
                        <span>{recipe.appliance}</span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock size={12} /> {recipe.activeMinutes}m
                        </span>
                        <span>·</span>
                        <span className="text-[#111111] font-semibold">
                          SAVE ${recipe.savingsAud.toFixed(2)}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 mt-2">
                      <span className="px-2.5 py-1 rounded-full bg-[#F7F6F2] border border-[#111111]/20 text-[11px] font-medium text-[#111111] inline-flex items-center gap-1">
                        <Baby size={12} /> Step {recipe.babyProtocol.splitAtStep} Split
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-[#F7F6F2] text-[11px] text-[#5C6455] font-mono-tech">
                        M:{votes.MANN === 'YES' ? 'Y' : '—'}/T:{votes.TIFFANY === 'YES' ? 'Y' : '—'}
                      </span>
                      {log && (
                        <button
                          type="button"
                          onClick={() => onToggleTwist(recipe.id)}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border border-[#111111] inline-flex items-center gap-1 cursor-pointer ${
                            isTwist
                              ? 'bg-[#D4FF00] text-[#111111]'
                              : 'bg-white text-[#111111]'
                          }`}
                        >
                          <Repeat size={11} />
                          {isTwist ? 'Twist On' : 'Add Twist'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onInspect(recipe)}
                        className="px-2.5 py-1 rounded-full bg-white border border-[#111111]/25 text-[11px] font-medium text-[#111111] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <ThumbsUp size={11} />
                        {log ? `${log.rating} (${log.timesCooked}×)` : 'Log Cooked'}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Launch Cook Mode CTA */}
                <button
                  type="button"
                  onClick={() => onStartCookMode(recipe)}
                  className="w-full min-h-[46px] rounded-full bg-[#111111] text-[#D4FF00] font-editorial font-bold text-[16px] tracking-wider uppercase flex items-center justify-center gap-2 active:scale-[0.98] transition cursor-pointer"
                >
                  <CookingPot size={17} weight="bold" />
                  Start Cook Mode (Awake + Timers)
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
          className="w-full min-h-[52px] rounded-full bg-[#D4FF00] border-[1.5px] border-[#111111] text-[#111111] font-editorial font-extrabold text-[17px] tracking-wider uppercase flex items-center justify-center gap-2 active:scale-[0.98] transition cursor-pointer"
        >
          Open Consolidated 2-Shop List
          <ArrowRight size={18} weight="bold" />
        </button>
      )}
    </div>
  );
};
