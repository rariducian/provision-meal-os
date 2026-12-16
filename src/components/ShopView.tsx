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
      <div className="px-0.5 flex items-end justify-between gap-2">
        <div>
          <h2 className="font-editorial text-[19px] font-bold uppercase text-[#111111] leading-none">
            {waveTitle}
          </h2>
          <p className="font-mono-tech text-[11px] text-[#5C6455] mt-1">{windowLabel}</p>
        </div>
        <span className="font-mono-tech text-[11px] text-[#5C6455] uppercase">
          {items.length} ITEMS
        </span>
      </div>

      <div className="tokyo-card rounded-[18px] overflow-hidden">
        {items.length === 0 ? (
          <div className="p-4 text-[13px] text-[#5C6455]">
            No items matched for this shop wave.
          </div>
        ) : (
          <div className="divide-y divide-[#111111]/12">
            {items.map((item) => {
              const done = Boolean(checkedItems[item.id]);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onToggleItem(item.id)}
                  className={`w-full min-h-[58px] px-4 py-3 flex items-center justify-between gap-3 text-left transition cursor-pointer ${
                    done ? 'opacity-45 bg-[#F7F6F2]' : 'active:bg-[#F7F6F2]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-5.5 h-5.5 rounded-[5px] border-[1.5px] border-[#111111] flex items-center justify-center shrink-0 transition ${
                        done ? 'bg-[#111111] text-[#D4FF00]' : 'bg-white'
                      }`}
                    >
                      {done && <Check size={13} weight="bold" />}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`text-[14px] font-medium truncate ${
                            done ? 'line-through text-[#5C6455]' : 'text-[#111111]'
                          }`}
                        >
                          {item.name}
                        </span>
                        {item.mealCount > 1 && (
                          <span className="shrink-0 tokyo-sticker inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded font-mono-tech text-[10px] font-semibold">
                            <GitMerge size={10} weight="bold" />
                            {item.mealCount} meals
                          </span>
                        )}
                      </div>
                      <div className="font-mono-tech text-[11px] text-[#5C6455] truncate">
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
                    <div className="text-[14px] font-semibold text-[#111111]">
                      ${item.specialPrice.toFixed(2)}
                    </div>
                    {item.isSpecial && (
                      <div className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#D4FF00] text-[#111111] inline-block mt-0.5">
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
          <p className="font-mono-tech text-[11px] text-[#5C6455] uppercase inline-flex items-center gap-1">
            <Tag size={13} weight="bold" className="text-[#111111]" />
            COLES · WOOLWORTHS · ALDI
          </p>
          <h1 className="font-editorial text-[32px] font-extrabold leading-none tracking-tight text-[#111111] uppercase mt-0.5">
            2-SHOP LIST
          </h1>
        </div>
        <span className="font-mono-tech text-[12px] font-semibold text-[#111111]">
          {checkedCount}/{allItems.length} DONE
        </span>
      </div>

      {/* Basket Summary + Native iOS Segmented Filter */}
      <div className="tokyo-card rounded-[18px] p-4 space-y-3.5">
        <div className="flex items-baseline justify-between gap-2">
          <div>
            <div className="font-mono-tech text-[11px] text-[#5C6455] uppercase">
              Consolidated Weekly Basket
            </div>
            <div className="font-editorial text-[34px] font-extrabold leading-none text-[#111111] mt-1">
              ${totalCost.toFixed(2)}
            </div>
          </div>
          <div className="flex flex-col items-end gap-1.5">
            <span className="tokyo-sticker px-2.5 py-1 rounded-md font-mono-tech text-[12px] font-bold -rotate-1">
              SAVE ${totalSaved.toFixed(2)}
            </span>
            {mergedCount > 0 && (
              <span className="font-mono-tech text-[11px] font-semibold text-[#111111] inline-flex items-center gap-1">
                <GitMerge size={12} weight="bold" />
                {mergedCount} shared item{mergedCount > 1 ? 's' : ''} merged
              </span>
            )}
          </div>
        </div>

        {/* Native iOS Segmented Store Control */}
        <div className="grid grid-cols-4 gap-1 p-1 rounded-full bg-[#F7F6F2] border border-[#111111]/15">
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
                className={`relative z-10 min-h-[36px] rounded-full text-[12px] font-semibold cursor-pointer transition-colors ${
                  active ? 'text-[#D4FF00]' : 'text-[#5C6455]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="store-filter-pill"
                    transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                    className="absolute inset-0 rounded-full bg-[#111111] -z-10"
                  />
                )}
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {allItems.length === 0 ? (
        <div className="tokyo-group rounded-[18px] p-6 text-center text-[14px] text-[#5C6455]">
          Approve at least 1 meal in Deck to generate your consolidated 2-shop list.
        </div>
      ) : (
        <>
          {renderWave(
            'Shop 01 // Blackburn Square (Coles + Aldi)',
            'THU 17 DEC · 11:30–12:15 (AFTER MISTER MINIT)',
            wave1
          )}
          {renderWave(
            'Shop 02 // Woolworths Fresh Top-Up',
            'SUN 20 DEC · 15:00–15:40 (AFTER DOCKLANDS MARKET)',
            wave2
          )}
        </>
      )}
    </div>
  );
};
