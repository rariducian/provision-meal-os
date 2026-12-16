import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Cards,
  ListChecks,
  ShoppingBag,
  CalendarBlank,
  Tag,
} from '@phosphor-icons/react';
import {
  BabyVerdict,
  PartnerId,
  RatingValue,
  REAL_CALENDAR_BUSY,
  RECIPES,
  Recipe,
} from './data/mealData';
import { BrandMark } from './components/BrandMark';
import { SwipeDeck } from './components/SwipeDeck';
import { PlanView } from './components/PlanView';
import { ShopView } from './components/ShopView';
import { ScheduleView } from './components/ScheduleView';
import { RecipeModal } from './components/RecipeModal';
import { CookModeModal } from './components/CookModeModal';

type TabId = 'DECK' | 'PLAN' | 'SHOP' | 'SYNC';
const MAX_MEALS = 3;

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('DECK');
  const [activePartner, setActivePartner] = useState<PartnerId>('MANN');

  const [approvedIds, setApprovedIds] = useState<string[]>([]);
  const [skippedIds, setSkippedIds] = useState<string[]>([]);
  const [swipeHistory, setSwipeHistory] = useState<
    Array<{ recipeId: string; decision: 'YES' | 'NO' }>
  >([]);

  const [partnerVotes, setPartnerVotes] = useState<
    Record<string, Record<PartnerId, 'YES' | 'NO' | 'PENDING'>>
  >(() => {
    const init: Record<string, Record<PartnerId, 'YES' | 'NO' | 'PENDING'>> = {};
    RECIPES.forEach((r) => {
      init[r.id] = { ...r.defaultPartnerVote };
    });
    return init;
  });

  const [twistEnabled, setTwistEnabled] = useState<Record<string, boolean>>({
    'honey-garlic-chicken': true,
  });

  const [cookedHistory, setCookedHistory] = useState<
    Record<
      string,
      { lastDate: string; rating: RatingValue; naomiVerdict: BabyVerdict; timesCooked: number }
    >
  >(() => {
    const init: Record<
      string,
      { lastDate: string; rating: RatingValue; naomiVerdict: BabyVerdict; timesCooked: number }
    > = {};
    RECIPES.forEach((r) => {
      if (r.previouslyCooked) {
        init[r.id] = { ...r.previouslyCooked };
      }
    });
    return init;
  });

  const [planApprovedBy, setPlanApprovedBy] = useState<Record<PartnerId, boolean>>({
    MANN: false,
    TIFFANY: true,
  });

  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const [inspectRecipe, setInspectRecipe] = useState<Recipe | null>(null);
  const [cookModeRecipe, setCookModeRecipe] = useState<Recipe | null>(null);
  const [dayShift, setDayShift] = useState<number>(0);

  const candidates = useMemo(
    () =>
      RECIPES.filter((r) => !approvedIds.includes(r.id) && !skippedIds.includes(r.id)),
    [approvedIds, skippedIds]
  );

  const approvedRecipes = useMemo(
    () =>
      approvedIds
        .map((id) => RECIPES.find((r) => r.id === id))
        .filter((r): r is Recipe => Boolean(r)),
    [approvedIds]
  );

  const totalWeeklySavings = approvedRecipes.reduce((acc, r) => acc + r.savingsAud, 0);

  const handleSwipe = (recipeId: string, decision: 'YES' | 'NO') => {
    setSwipeHistory((prev) => [...prev, { recipeId, decision }]);
    setPartnerVotes((prev) => ({
      ...prev,
      [recipeId]: {
        ...(prev[recipeId] || { MANN: 'PENDING', TIFFANY: 'PENDING' }),
        [activePartner]: decision,
      },
    }));

    if (decision === 'YES') {
      setApprovedIds((prev) =>
        prev.includes(recipeId) || prev.length >= MAX_MEALS ? prev : [...prev, recipeId]
      );
    } else {
      setSkippedIds((prev) => (prev.includes(recipeId) ? prev : [...prev, recipeId]));
    }
  };

  const handleUndo = () => {
    if (swipeHistory.length === 0) return;
    const last = swipeHistory[swipeHistory.length - 1];
    setSwipeHistory((prev) => prev.slice(0, -1));
    if (last.decision === 'YES') {
      setApprovedIds((prev) => prev.filter((id) => id !== last.recipeId));
    } else {
      setSkippedIds((prev) => prev.filter((id) => id !== last.recipeId));
    }
  };

  const handleRemoveMeal = (recipeId: string) => {
    setApprovedIds((prev) => prev.filter((id) => id !== recipeId));
  };

  const handleToggleTwist = (recipeId: string) => {
    setTwistEnabled((prev) => ({ ...prev, [recipeId]: !prev[recipeId] }));
  };

  const handleLogCooked = (
    recipeId: string,
    rating: RatingValue,
    naomiVerdict: BabyVerdict
  ) => {
    setCookedHistory((prev) => ({
      ...prev,
      [recipeId]: {
        lastDate: '2026-12-17',
        rating,
        naomiVerdict,
        timesCooked: (prev[recipeId]?.timesCooked || 0) + 1,
      },
    }));
  };

  const handleToggleItem = (itemId: string) => {
    setCheckedItems((prev) => ({ ...prev, [itemId]: !prev[itemId] }));
  };

  const handleTogglePartnerSignoff = (partner: PartnerId) => {
    setPlanApprovedBy((prev) => ({ ...prev, [partner]: !prev[partner] }));
  };

  const handleResetDeck = () => {
    setSkippedIds([]);
  };

  const handleSwapSlot = (index: number, direction: -1 | 1) => {
    setApprovedIds((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[target];
      copy[target] = temp;
      return copy;
    });
  };

  const handleShiftWeek = (delta: number) => {
    setDayShift((prev) => Math.max(0, Math.min(3, prev + delta)));
  };

  return (
    <div className="min-h-[100dvh] tokyo-grid-bg text-[#111111] relative flex flex-col">
      <div className="w-full max-w-6xl mx-auto flex-1 flex flex-col lg:grid lg:grid-cols-[1fr_430px] lg:gap-10 lg:px-8 lg:py-6">
        {/* Desktop Left Editorial Column */}
        <aside className="hidden lg:flex flex-col justify-between gap-6 py-3">
          <div className="space-y-6">
            <div className="space-y-3">
              <BrandMark />
              <p className="text-[15px] text-[#4A4F45] max-w-md leading-relaxed">
                Minimalist 3-meal batch planner for Mann, Tiffany &amp; Naomi (12.5m). Matches
                Coles, Woolworths &amp; Aldi specials against RecipeTin Eats Instant Pot and oven
                recipes, with consolidated 2-shop lists and live calendar sync.
              </p>
            </div>

            <div className="tokyo-card rounded-[18px] p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-[#111111]/15 pb-2.5">
                <span className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] font-bold tracking-[0.1em] text-[#111111] uppercase">
                  <Tag size={14} weight="bold" />
                  Melbourne Specials · Week 51
                </span>
                <span className="tokyo-sticker px-2 py-0.5 rounded font-mono-tech text-[10px] font-bold">
                  BLACKBURN NORTH
                </span>
              </div>
              <div className="space-y-2.5 text-[13px]">
                <div className="flex items-center justify-between">
                  <span className="text-[#111111] font-medium">Coles RSPCA Chicken Thighs (1kg)</span>
                  <span className="font-mono-tech font-semibold bg-[#D4FF00] px-1.5 py-0.5 rounded">
                    $10.50 (-28%)
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#111111] font-medium">Woolworths Atlantic Salmon (700g)</span>
                  <span className="font-mono-tech font-semibold bg-[#D4FF00] px-1.5 py-0.5 rounded">
                    $17.50 (-27%)
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#111111] font-medium">Aldi Red Split Lentils + Spinach</span>
                  <span className="font-mono-tech font-semibold bg-[#D4FF00] px-1.5 py-0.5 rounded">
                    $4.98 (-28%)
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#111111] font-medium">Woolworths Beef Chuck Steak (800g)</span>
                  <span className="font-mono-tech font-semibold bg-[#D4FF00] px-1.5 py-0.5 rounded">
                    $13.60 (-26%)
                  </span>
                </div>
              </div>
            </div>

            <div className="tokyo-group rounded-[18px] p-4 space-y-2.5">
              <div className="flex items-center justify-between border-b border-[#111111]/12 pb-2.5">
                <span className="font-mono-tech text-[11px] font-bold tracking-[0.1em] text-[#111111] uppercase">
                  Calendar Conflict Radar
                </span>
                <span className="font-mono-tech text-[11px] text-[#5C6455]">
                  {REAL_CALENDAR_BUSY.length} live events
                </span>
              </div>
              <div className="space-y-2 text-[13px] text-[#4A4F45]">
                <div>Thu 11:00 · Mister Minit Blackburn Sq → Chain Shop 01</div>
                <div>Fri 16:00 · Twilight Christmas Market → Batch 01 leftovers</div>
                <div>Sat 17:30 · Whitehorse Carols 2026 → Batch 01 leftovers</div>
                <div>Sun 15:00 · Post-Docklands window → Shop 02 + Batch 02</div>
              </div>
            </div>
          </div>

          <div className="font-mono-tech text-[11px] text-[#5C6455] flex items-center justify-between border-t border-[#111111]/15 pt-3">
            <span>PROVISION // TOKYO CONVENIENCE EDITORIAL</span>
            <span>MANN + TIFFANY</span>
          </div>
        </aside>

        {/* Primary iOS HIG Mobile App Shell */}
        <main className="flex-1 flex flex-col w-full max-w-[440px] mx-auto lg:border-[2px] lg:border-[#111111] lg:rounded-[34px] lg:bg-[#F7F6F2] lg:shadow-[0_12px_0_rgba(17,17,17,0.12)] lg:overflow-hidden min-h-[100dvh] lg:min-h-[790px] lg:max-h-[860px]">
          {/* Frosted Paper Top Bar */}
          <header className="px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 border-b border-[#111111]/15 tokyo-glass sticky top-0 z-30 space-y-2.5">
            <div className="flex items-center justify-between gap-3">
              <BrandMark compact />

              {/* Native iOS Segmented Control */}
              <div className="relative inline-flex items-center rounded-full bg-white p-1 border border-[#111111]/25">
                {(['MANN', 'TIFFANY'] as PartnerId[]).map((p) => {
                  const active = activePartner === p;
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setActivePartner(p)}
                      className={`relative z-10 min-h-[30px] px-3.5 rounded-full text-[12px] font-semibold transition-colors cursor-pointer ${
                        active ? 'text-[#D4FF00]' : 'text-[#5C6455]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="partner-pill"
                          transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                          className="absolute inset-0 rounded-full bg-[#111111] -z-10"
                        />
                      )}
                      {p === 'TIFFANY' ? 'Tiff' : 'Mann'}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3-Slot Quota Progress Bar */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 flex-1">
                {Array.from({ length: MAX_MEALS }).map((_, idx) => {
                  const filled = idx < approvedIds.length;
                  return (
                    <div
                      key={idx}
                      className={`h-2 flex-1 rounded-full border border-[#111111]/25 transition-colors duration-300 ${
                        filled ? 'bg-[#111111]' : 'bg-white'
                      }`}
                    />
                  );
                })}
              </div>
              <div className="font-mono-tech text-[11px] font-semibold text-[#111111] shrink-0">
                {approvedIds.length}/{MAX_MEALS} MEALS
                {totalWeeklySavings > 0 && (
                  <span className="ml-2 px-1.5 py-0.5 rounded bg-[#D4FF00] text-[#111111]">
                    -${totalWeeklySavings.toFixed(2)}
                  </span>
                )}
              </div>
            </div>
          </header>

          {/* Active View Canvas */}
          <section className="flex-1 overflow-y-auto px-4 pt-3.5 pb-28 lg:pb-4">
            {activeTab === 'DECK' && (
              <SwipeDeck
                candidates={candidates}
                approvedIds={approvedIds}
                maxMeals={MAX_MEALS}
                activePartner={activePartner}
                partnerVotes={partnerVotes}
                twistEnabled={twistEnabled}
                cookedHistory={cookedHistory}
                canUndo={swipeHistory.length > 0}
                onSwipe={handleSwipe}
                onUndo={handleUndo}
                onToggleTwist={handleToggleTwist}
                onInspect={setInspectRecipe}
                onResetDeck={handleResetDeck}
                onOpenPlan={() => setActiveTab('PLAN')}
              />
            )}

            {activeTab === 'PLAN' && (
              <PlanView
                approvedRecipes={approvedRecipes}
                maxMeals={MAX_MEALS}
                partnerVotes={partnerVotes}
                twistEnabled={twistEnabled}
                cookedHistory={cookedHistory}
                planApprovedBy={planApprovedBy}
                activePartner={activePartner}
                dayShift={dayShift}
                onShiftWeek={handleShiftWeek}
                onSwapSlot={handleSwapSlot}
                onStartCookMode={(r) => setCookModeRecipe(r)}
                onRemoveMeal={handleRemoveMeal}
                onInspect={setInspectRecipe}
                onToggleTwist={handleToggleTwist}
                onTogglePartnerSignoff={handleTogglePartnerSignoff}
                onGoToShop={() => setActiveTab('SHOP')}
                onGoToDeck={() => setActiveTab('DECK')}
              />
            )}

            {activeTab === 'SHOP' && (
              <ShopView
                approvedRecipes={approvedRecipes}
                twistEnabled={twistEnabled}
                checkedItems={checkedItems}
                onToggleItem={handleToggleItem}
              />
            )}

            {activeTab === 'SYNC' && (
              <ScheduleView
                approvedRecipes={approvedRecipes}
                twistEnabled={twistEnabled}
                dayShift={dayShift}
              />
            )}
          </section>

          {/* Frosted Paper iOS Bottom Tab Bar */}
          <nav
            aria-label="Primary navigation"
            className="fixed bottom-0 left-0 right-0 lg:static z-30 border-t border-[#111111]/15 tokyo-glass px-3 pt-2 pb-[max(0.65rem,env(safe-area-inset-bottom))]"
          >
            <div className="max-w-[440px] mx-auto grid grid-cols-4 gap-1">
              {(
                [
                  { id: 'DECK', label: 'Pack', icon: Cards },
                  {
                    id: 'PLAN',
                    label: approvedIds.length > 0 ? `Plan (${approvedIds.length})` : 'Plan',
                    icon: ListChecks,
                  },
                  { id: 'SHOP', label: '2-Shop', icon: ShoppingBag },
                  { id: 'SYNC', label: 'Calendar', icon: CalendarBlank },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`min-h-[48px] rounded-2xl flex flex-col items-center justify-center gap-0.5 transition cursor-pointer ${
                      active
                        ? 'text-[#111111] bg-[#D4FF00] border border-[#111111] font-semibold'
                        : 'text-[#5C6455] border border-transparent hover:text-[#111111]'
                    }`}
                  >
                    <Icon size={21} weight={active ? 'fill' : 'regular'} />
                    <span className="text-[11px] font-medium tracking-tight">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </nav>
        </main>
      </div>

      <RecipeModal
        recipe={inspectRecipe}
        isTwistOn={inspectRecipe ? Boolean(twistEnabled[inspectRecipe.id]) : false}
        cookedEntry={inspectRecipe ? cookedHistory[inspectRecipe.id] : undefined}
        onClose={() => setInspectRecipe(null)}
        onToggleTwist={handleToggleTwist}
        onLogCooked={handleLogCooked}
        onStartCookMode={(r) => {
          setInspectRecipe(null);
          setCookModeRecipe(r);
        }}
      />

      <CookModeModal
        recipe={cookModeRecipe}
        isTwistOn={cookModeRecipe ? Boolean(twistEnabled[cookModeRecipe.id]) : false}
        onClose={() => setCookModeRecipe(null)}
      />
    </div>
  );
}
