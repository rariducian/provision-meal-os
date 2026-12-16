import { Recipe, Supermarket } from '../data/mealData';

export interface ConsolidatedShopItem {
  id: string;
  canonicalKey: string;
  name: string;
  quantityDisplay: string;
  store: Supermarket;
  aisle: string;
  regularPrice: number;
  specialPrice: number;
  isSpecial: boolean;
  shopWave: 1 | 2;
  mealCount: number;
  mealTitles: string[];
}

function normalizeKey(name: string): string {
  const lower = name.toLowerCase();
  if (lower.includes('chicken thigh')) return 'chicken-thigh-fillets';
  if (lower.includes('crushed tomatoes')) return 'no-salt-crushed-tomatoes';
  if (lower.includes('baby spinach')) return 'baby-spinach';
  if (lower.includes('chickpeas')) return 'no-salt-chickpeas';
  if (lower.includes('carrot')) return 'carrots';
  return lower.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function parseGrams(qty: string): number | null {
  const kg = qty.match(/([\d.]+)\s*kg/i);
  if (kg) return Math.round(parseFloat(kg[1]) * 1000);
  const multiG = qty.match(/(\d+)\s*x\s*(\d+)\s*g/i);
  if (multiG) return parseInt(multiG[1], 10) * parseInt(multiG[2], 10);
  const g = qty.match(/([\d.]+)\s*g\b/i);
  if (g) return Math.round(parseFloat(g[1]));
  return null;
}

function formatGrams(g: number): string {
  if (g >= 1000) {
    const kg = g / 1000;
    return `${Number.isInteger(kg) ? kg : kg.toFixed(1)} kg`;
  }
  return `${g} g`;
}

export function consolidateShopItems(
  approvedRecipes: Recipe[],
  twistEnabled: Record<string, boolean>
): ConsolidatedShopItem[] {
  const map = new Map<
    string,
    {
      canonicalKey: string;
      name: string;
      rawQuantities: string[];
      totalGrams: number | null;
      store: Supermarket;
      aisle: string;
      regularPrice: number;
      specialPrice: number;
      isSpecial: boolean;
      shopWave: 1 | 2;
      mealTitles: Set<string>;
    }
  >();

  approvedRecipes.forEach((recipe) => {
    recipe.ingredients.forEach((ing) => {
      const cKey = normalizeKey(ing.name);
      // Merge across meals even if they were on different waves — pull to earlier wave (1) so you buy once!
      const existing = map.get(cKey);
      const grams = parseGrams(ing.quantity);

      if (!existing) {
        map.set(cKey, {
          canonicalKey: cKey,
          name: ing.name,
          rawQuantities: [ing.quantity],
          totalGrams: grams,
          store: ing.store,
          aisle: ing.aisle,
          regularPrice: ing.regularPrice,
          specialPrice: ing.specialPrice,
          isSpecial: ing.isSpecial,
          shopWave: ing.shopWave,
          mealTitles: new Set([recipe.title]),
        });
      } else {
        existing.rawQuantities.push(ing.quantity);
        if (existing.totalGrams !== null && grams !== null) {
          existing.totalGrams += grams;
        } else {
          existing.totalGrams = null;
        }
        existing.regularPrice += ing.regularPrice;
        existing.specialPrice += ing.specialPrice;
        existing.isSpecial = existing.isSpecial || ing.isSpecial;
        existing.shopWave = Math.min(existing.shopWave, ing.shopWave) as 1 | 2;
        existing.mealTitles.add(recipe.title);
      }
    });

    if (twistEnabled[recipe.id]) {
      const tKey = `twist-${recipe.id}`;
      map.set(tKey, {
        canonicalKey: tKey,
        name: `Twist: ${recipe.twist.extraIngredient}`,
        rawQuantities: ['1 set'],
        totalGrams: null,
        store: recipe.stores[0],
        aisle: 'Twist Upgrade',
        regularPrice: 3.2,
        specialPrice: 2.8,
        isSpecial: false,
        shopWave: recipe.shopWave,
        mealTitles: new Set([recipe.title]),
      });
    }
  });

  return Array.from(map.values()).map((entry) => {
    let quantityDisplay = entry.rawQuantities[0];
    if (entry.rawQuantities.length > 1) {
      quantityDisplay =
        entry.totalGrams !== null
          ? formatGrams(entry.totalGrams)
          : entry.rawQuantities.join(' + ');
    }

    return {
      id: `cons-${entry.canonicalKey}`,
      canonicalKey: entry.canonicalKey,
      name: entry.name,
      quantityDisplay,
      store: entry.store,
      aisle: entry.aisle,
      regularPrice: entry.regularPrice,
      specialPrice: entry.specialPrice,
      isSpecial: entry.isSpecial,
      shopWave: entry.shopWave,
      mealCount: entry.mealTitles.size,
      mealTitles: Array.from(entry.mealTitles),
    };
  });
}
