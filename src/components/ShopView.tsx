import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Tag, GitMerge } from '@phosphor-icons/react';
import { Recipe, Supermarket } from '../data/mealData';
import { consolidateShopItems, ConsolidatedShopItem } from '../utils/consolidate';

interface ShopViewProps {
  approvedRecipes: Recipe[];
  twistEnabled: Record<string, boolean>;
  checkedItems: Record<string, boolean>;
  onToggleItem: (itemId: string) => void;
}

export const ShopView: React.FC<ShopViewProps> = ({
  approvedRecipes,
  twistEnabled,
  checkedItems,
  onToggleItem,
}) => {
  const [storeFilter, setStoreFilter] = useState<'ALL' | Supermarket>('ALL');

  const allItems = useMemo(
    () => consolidateShopItems(approvedRecipes, twistEnabled),
    [approvedRecipes, twistEnabled]
  );

  const mergedCount = allItems.filter((i) => i.mealCount > 1).length;

  const filtered =
    storeFilter === 'ALL' ? allItems : allItems.filter((i) => i.store === storeFilter);

  const wave1 = filtered.filter((i) => i.shopWave === 1);
  const wave2 = filtered.filter((i) => i.shopWave === 2);

  const totalCost = allItems.reduce((acc, i) => acc + i.specialPrice, 0);
  const totalSaved = allItems.reduce(
    (acc, i) => acc + Math.max(0, i.regularPrice - i.specialPrice),
    0
  );
  const checkedCount = allItems.filter((i) => checkedItems[i.id]).length;

  const renderWave = (
    waveTitle: string,
    windowLabel: string,
    items: ConsolidatedShopItem[]
  ) => (
    <div className="space-y-2">
      <div className="px-1 flex items-end justify-between gap-2">
        <div>
          <h2 className="text-[14px] font-semibold text-white">{waveTitle}</h2>
          <p className="text-[12px] text-[#38BDF8]">{windowLabel}</p>
        </div>
        <span className="text-[12px] text-[#8CA3C4]">{items.length} items</span>
      </div>

      <div className="ios-group rounded-2xl overflow-hidden">
        {items.length === 0 ? (
          <div className="p-4 text-[13px] text-[#8CA3C4]">
            No items matched for this shop wave.
          </div>
        ) : (
          <div className="divide-y divide-white/[0.07]">
            {items.map((item) => {
              const done = Boolean(checkedItems[item.id]);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onToggleItem(item.id)}
                  className={`w-full min-h-[58px] px-4 py-3 flex items-center justify-between gap-3 text-left transition cursor-pointer ${
                    done ? 'opacity-45 bg-black/20' : 'active:bg-white/[0.04]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 transition ${
                        done
                          ? 'bg-[#34D399] border-[#34D399] text-[#050A12]'
                          : 'border-[#38BDF8]/50 bg-white/[0.03]'
                      }`}
                    >
                      {done && <Check size={13} weight="bold" />}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`text-[14px] font-medium truncate ${
                            done ? 'line-through text-[#7F97BA]' : 'text-[#F2F6FD]'
                          }`}
                        >
                          {item.name}
                        </span>
                        {item.mealCount > 1 && (
                          <span className="shrink-0 inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-[#2589FF]/20 text-[#38BDF8] text-[10px] font-semibold">
                            <GitMerge size={10} weight="bold" />
                            {item.mealCount} meals
                          </span>
                        )}
                      </div>
                      <div className="text-[12px] text-[#8CA3C4] truncate">
                        {item.quantityDisplay} ·{' '}
                        {item.store === 'WOOLWORTHS'
                          ? 'Woolworths'
                          : item.store === 'COLES'
                          ? 'Coles'
                          : 'Aldi'}{' '}
                        · {item.aisle}
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0 font-mono-tech">
                    <div className="text-[14px] font-semibold text-white">
                      ${item.specialPrice.toFixed(2)}
                    </div>
                    {item.isSpecial && (
                      <div className="text-[11px] text-[#34D399]">
                        -${(item.regularPrice - item.specialPrice).toFixed(2)}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-4 pb-4">
      <div className="flex items-end justify-between px-0.5">
        <div>
          <p className="text-[12px] font-medium text-[#34D399] inline-flex items-center gap-1">
            <Tag size={13} weight="bold" />
            Coles · Woolworths · Aldi
          </p>
          <h1 className="text-[22px] font-semibold tracking-tight text-white">2-Shop List</h1>
        </div>
        <span className="font-mono-tech text-[12px] text-[#8CA3C4]">
          {checkedCount}/{allItems.length} done
        </span>
      </div>

      {/* Basket Summary + Consolidation Badge + Native iOS Segmented Filter */}
      <div className="ios-group rounded-2xl p-4 space-y-3.5">
        <div className="flex items-baseline justify-between gap-2">
          <div>
            <div className="text-[12px] text-[#8CA3C4]">Consolidated weekly basket</div>
            <div className="text-[24px] font-semibold tracking-tight text-white mt-0.5">
              ${totalCost.toFixed(2)}
            </div>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className="px-3 py-1 rounded-full bg-[#34D399]/15 text-[#34D399] font-mono-tech text-[12px] font-semibold">
              Save ${totalSaved.toFixed(2)}
            </span>
            {mergedCount > 0 && (
              <span className="text-[11px] text-[#38BDF8] inline-flex items-center gap-1">
                <GitMerge size={12} weight="bold" />
                {mergedCount} shared item{mergedCount > 1 ? 's' : ''} merged
              </span>
            )}
          </div>
        </div>

        {/* Native iOS Segmented Control */}
        <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-white/[0.06]">
          {(['ALL', 'COLES', 'WOOLWORTHS', 'ALDI'] as const).map((store) => {
            const active = storeFilter === store;
            const label =
              store === 'ALL'
                ? 'All'
                : store === 'COLES'
                ? 'Coles'
                : store === 'WOOLWORTHS'
                ? 'Woolies'
                : 'Aldi';
            return (
              <button
                key={store}
                type="button"
                onClick={() => setStoreFilter(store)}
                className={`relative z-10 min-h-[36px] rounded-lg text-[12px] font-medium cursor-pointer transition-colors ${
                  active ? 'text-[#040914] font-semibold' : 'text-[#9BB4D8]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="store-filter-pill"
                    transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                    className="absolute inset-0 rounded-lg bg-[#2589FF] -z-10"
                  />
                )}
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {allItems.length === 0 ? (
        <div className="ios-group rounded-2xl p-6 text-center text-[14px] text-[#8CA3C4]">
          Approve at least 1 meal in Deck to generate your consolidated 2-shop list.
        </div>
      ) : (
        <>
          {renderWave(
            'Shop 1 · Blackburn Square (Coles + Aldi)',
            'Thu 17 Dec · 11:30–12:15 (after Mister Minit)',
            wave1
          )}
          {renderWave(
            'Shop 2 · Woolworths Fresh Top-Up',
            'Sun 20 Dec · 15:00–15:40 (after Docklands Market)',
            wave2
          )}
        </>
      )}
    </div>
  );
};
