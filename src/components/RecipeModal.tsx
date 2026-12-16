import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ArrowSquareOut,
  Baby,
  Repeat,
  CheckCircle,
  Tag,
  CookingPot,
} from '@phosphor-icons/react';
import { BabyVerdict, RatingValue, Recipe } from '../data/mealData';

interface RecipeModalProps {
  recipe: Recipe | null;
  isTwistOn: boolean;
  cookedEntry?: {
    lastDate: string;
    rating: RatingValue;
    naomiVerdict: BabyVerdict;
    timesCooked: number;
  };
  onClose: () => void;
  onToggleTwist: (recipeId: string) => void;
  onLogCooked: (recipeId: string, rating: RatingValue, naomiVerdict: BabyVerdict) => void;
  onStartCookMode: (recipe: Recipe) => void;
}

export const RecipeModal: React.FC<RecipeModalProps> = ({
  recipe,
  isTwistOn,
  cookedEntry,
  onClose,
  onToggleTwist,
  onLogCooked,
  onStartCookMode,
}) => {
  const [selectedRating, setSelectedRating] = useState<RatingValue>(
    cookedEntry?.rating || 'LOVED'
  );
  const [selectedBaby, setSelectedBaby] = useState<BabyVerdict>(
    cookedEntry?.naomiVerdict || 'DEVOURED'
  );
  const [savedToast, setSavedToast] = useState(false);

  const handleSaveLog = () => {
    if (!recipe) return;
    onLogCooked(recipe.id, selectedRating, selectedBaby);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2200);
  };

  return (
    <AnimatePresence>
      {recipe && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg max-h-[90dvh] overflow-y-auto rounded-t-[26px] sm:rounded-[26px] bg-[#F7F6F2] border-t-[1.5px] sm:border-[1.5px] border-[#111111] px-5 pt-3 pb-8 space-y-5"
          >
            {/* iOS Sheet Grabber */}
            <div className="w-10 h-1 rounded-full bg-[#111111]/25 mx-auto" />

            {/* Header */}
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-mono-tech text-[11px] font-semibold text-[#5C6455] uppercase">
                  {recipe.appliance} · {recipe.activeMinutes}M ACTIVE / {recipe.totalMinutes}M TOTAL
                </div>
                <h3 className="font-editorial text-[26px] font-extrabold tracking-tight text-[#111111] uppercase mt-0.5 leading-tight">
                  {recipe.title}
                </h3>
                <a
                  href={recipe.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[13px] font-medium text-[#111111] underline underline-offset-2 mt-1"
                >
                  RecipeTin Eats source
                  <ArrowSquareOut size={13} />
                </a>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close recipe details"
                className="w-10 h-10 rounded-full bg-white border border-[#111111]/25 text-[#111111] flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X size={18} weight="bold" />
              </button>
            </div>

            {/* Real Photo */}
            <div className="rounded-[18px] overflow-hidden h-48 relative border-[1.5px] border-[#111111]">
              <img
                src={recipe.image}
                alt={recipe.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-2.5 left-2.5 tokyo-sticker px-3 py-1 rounded-md font-mono-tech text-[11px] font-semibold">
                {recipe.servingsLabel} · EST ${recipe.estCostAud.toFixed(2)} (SAVE $
                {recipe.savingsAud.toFixed(2)})
              </div>
            </div>

            {/* Start Cook Mode CTA */}
            <button
              type="button"
              onClick={() => onStartCookMode(recipe)}
              className="w-full min-h-[50px] rounded-full bg-[#111111] text-[#D4FF00] font-editorial font-bold text-[17px] tracking-wider uppercase flex items-center justify-center gap-2 active:scale-[0.98] transition cursor-pointer"
            >
              <CookingPot size={18} weight="bold" />
              Start In-Kitchen Cook Mode (Awake + Timers)
            </button>

            {/* Repeat Twist Card */}
            <div className="tokyo-card rounded-[18px] p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] font-bold text-[#111111] uppercase">
                  <Repeat size={14} weight="bold" />
                  Repeat Twist
                </span>
                <button
                  type="button"
                  onClick={() => onToggleTwist(recipe.id)}
                  className={`min-h-[34px] px-3.5 rounded-full text-xs font-semibold border border-[#111111] transition cursor-pointer ${
                    isTwistOn ? 'bg-[#D4FF00] text-[#111111]' : 'bg-[#F7F6F2] text-[#111111]'
                  }`}
                >
                  {isTwistOn ? 'Enabled' : 'Enable Twist'}
                </button>
              </div>
              <p className="text-[14px] font-semibold text-[#111111]">{recipe.twist.title}</p>
              <p className="text-[13px] text-[#4A4F45] leading-relaxed">{recipe.twist.summary}</p>
              <p className="font-mono-tech text-[11px] text-[#5C6455]">
                ADD: {recipe.twist.extraIngredient}
              </p>
            </div>

            {/* Naomi Baby Protocol */}
            <div className="tokyo-sticker rounded-[18px] p-4 space-y-1.5">
              <div className="flex items-center gap-1.5 font-mono-tech text-[11px] font-bold text-[#111111] uppercase">
                <Baby size={15} weight="bold" />
                Naomi (12m+) Portion · Split at Step {recipe.babyProtocol.splitAtStep}
              </div>
              <p className="text-[13px] text-[#111111] leading-relaxed font-medium">
                {recipe.babyProtocol.instruction}
              </p>
              <p className="text-[12px] text-[#111111]/80">
                Serving cut: {recipe.babyProtocol.servingStyle}
              </p>
            </div>

            {/* Time-Ordered Steps */}
            <div className="space-y-2">
              <h4 className="font-mono-tech text-[11px] font-semibold tracking-wider text-[#5C6455] uppercase px-0.5">
                Steps (Time Order)
              </h4>
              <ol className="tokyo-group rounded-[18px] divide-y divide-[#111111]/12 overflow-hidden">
                {recipe.steps.map((step, idx) => {
                  const isSplit = step.includes('[NAOMI SPLIT]');
                  return (
                    <li
                      key={idx}
                      className={`text-[13px] leading-relaxed px-4 py-3 ${
                        isSplit
                          ? 'bg-[#D4FF00]/45 text-[#111111] font-semibold'
                          : 'text-[#111111]'
                      }`}
                    >
                      {step}
                    </li>
                  );
                })}
                {isTwistOn && (
                  <li className="text-[13px] leading-relaxed px-4 py-3 bg-[#111111] text-white">
                    <span className="font-mono-tech text-[10px] font-semibold text-[#D4FF00] block mb-0.5 uppercase">
                      Twist Finish · {recipe.twist.title}
                    </span>
                    {recipe.twist.finishStep}
                  </li>
                )}
              </ol>
            </div>

            {/* Specials Matched */}
            <div className="space-y-2">
              <h4 className="font-mono-tech text-[11px] font-semibold tracking-wider text-[#5C6455] uppercase px-0.5 flex items-center gap-1.5">
                <Tag size={14} className="text-[#111111]" />
                Specials Matched (Shop {recipe.shopWave})
              </h4>
              <div className="tokyo-group rounded-[18px] divide-y divide-[#111111]/12 overflow-hidden">
                {recipe.ingredients.map((ing) => (
                  <div
                    key={ing.id}
                    className="flex items-center justify-between px-4 py-3 text-[13px] gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-[#111111] font-medium truncate">{ing.name}</div>
                      <div className="font-mono-tech text-[11px] text-[#5C6455]">
                        {ing.quantity} · {ing.store}
                      </div>
                    </div>
                    <div className="text-right shrink-0 font-mono-tech">
                      <span className="text-[#111111] font-semibold">
                        ${ing.specialPrice.toFixed(2)}
                      </span>
                      {ing.isSpecial && (
                        <span className="text-[11px] text-[#8B9483] line-through ml-1.5">
                          ${ing.regularPrice.toFixed(2)}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Log Cooked & Feedback */}
            <div className="tokyo-card rounded-[18px] p-4 space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-semibold text-[#111111]">
                  Did you cook &amp; like it?
                </span>
                {cookedEntry && (
                  <span className="font-mono-tech text-[11px] font-semibold text-[#111111]">
                    Logged {cookedEntry.timesCooked}×
                  </span>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2">
                {(['LOVED', 'OKAY', 'SKIP'] as RatingValue[]).map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setSelectedRating(val)}
                    className={`min-h-[44px] rounded-xl text-[13px] font-semibold border cursor-pointer transition ${
                      selectedRating === val
                        ? 'bg-[#111111] text-[#D4FF00] border-[#111111]'
                        : 'bg-[#F7F6F2] text-[#111111] border-[#111111]/20'
                    }`}
                  >
                    {val === 'LOVED' ? 'Loved' : val === 'OKAY' ? 'Okay' : 'Skip Next'}
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] text-[#5C6455]">Naomi verdict</span>
                <div className="flex gap-1.5">
                  {(['DEVOURED', 'ATE WELL', 'PICKY'] as BabyVerdict[]).map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setSelectedBaby(v)}
                      className={`min-h-[36px] px-3 rounded-full text-[12px] font-semibold border cursor-pointer transition ${
                        selectedBaby === v
                          ? 'bg-[#D4FF00] text-[#111111] border-[#111111]'
                          : 'bg-[#F7F6F2] text-[#5C6455] border-[#111111]/15'
                      }`}
                    >
                      {v === 'DEVOURED' ? 'Devoured' : v === 'ATE WELL' ? 'Ate well' : 'Picky'}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={handleSaveLog}
                className="w-full min-h-[48px] rounded-full bg-[#111111] text-[#D4FF00] font-semibold text-[14px] flex items-center justify-center gap-2 active:scale-[0.98] transition cursor-pointer"
              >
                <CheckCircle size={18} weight="bold" />
                {savedToast ? 'Saved — Twist Ready Next Time' : 'Log Cooked & Save Rating'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
