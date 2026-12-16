import greekChickenImg from '../assets/meals/greek-chicken.jpg';
import salmonTrayImg from '../assets/meals/salmon-tray.jpg';
import lentilSoupImg from '../assets/meals/lentil-soup.jpg';
import honeyGarlicImg from '../assets/meals/honey-garlic.jpg';
import beefRaguImg from '../assets/meals/beef-ragu.jpg';
import chickpeaStewImg from '../assets/meals/chickpea-stew.jpg';

export type Supermarket = 'COLES' | 'WOOLWORTHS' | 'ALDI';
export type Appliance = 'INSTANT POT' | 'OVEN';
export type PartnerId = 'MANN' | 'TIFFANY';
export type RatingValue = 'LOVED' | 'OKAY' | 'SKIP';
export type BabyVerdict = 'DEVOURED' | 'ATE WELL' | 'PICKY';

export interface SpecialItem {
  id: string;
  name: string;
  quantity: string;
  store: Supermarket;
  aisle: string;
  regularPrice: number;
  specialPrice: number;
  isSpecial: boolean;
  shopWave: 1 | 2;
}

export interface RecipeTwist {
  code: string;
  title: string;
  summary: string;
  extraIngredient: string;
  finishStep: string;
}

export interface Recipe {
  id: string;
  code: string;
  title: string;
  sourceName: string;
  sourceUrl: string;
  image: string;
  appliance: Appliance;
  activeMinutes: number;
  totalMinutes: number;
  batchDays: number;
  servingsLabel: string;
  macros: {
    proteinG: number;
    fibreG: number;
    sodiumMg: number;
    kcal: number;
  };
  specialsHighlight: string;
  stores: Supermarket[];
  savingsAud: number;
  estCostAud: number;
  shopWave: 1 | 2;
  babyProtocol: {
    splitAtStep: number;
    instruction: string;
    servingStyle: string;
  };
  steps: string[];
  ingredients: SpecialItem[];
  previouslyCooked?: {
    lastDate: string;
    rating: RatingValue;
    naomiVerdict: BabyVerdict;
    timesCooked: number;
  };
  twist: RecipeTwist;
  defaultPartnerVote: Record<PartnerId, 'YES' | 'NO' | 'PENDING'>;
}

export interface CalendarBusyBlock {
  id: string;
  dayLabel: string;
  dateIso: string;
  startTime: string;
  endTime: string;
  title: string;
  location: string;
  note: string;
}

export interface PlannedSlot {
  id: string;
  kind: 'SHOP' | 'COOK';
  dayLabel: string;
  dateIso: string;
  startIso: string;
  endIso: string;
  timeRange: string;
  title: string;
  location: string;
  reason: string;
  mealId?: string;
  shopWave?: 1 | 2;
  attendees: string[];
}

export const PARTNER_EMAILS = ['mann.khor@gmail.com', 'tiffanypun93@gmail.com'];

export const RECIPES: Recipe[] = [
  {
    id: 'greek-chicken-rice',
    code: 'RTE-01',
    title: 'One-Pan Greek Chicken & Lemon Rice',
    sourceName: 'RecipeTin Eats',
    sourceUrl: 'https://www.recipetineats.com/one-pot-greek-chicken-lemon-rice/',
    image: greekChickenImg,
    appliance: 'OVEN',
    activeMinutes: 10,
    totalMinutes: 42,
    batchDays: 3,
    servingsLabel: '6 adult + 3 Naomi portions',
    macros: {
      proteinG: 41,
      fibreG: 7,
      sodiumMg: 265,
      kcal: 495,
    },
    specialsHighlight: 'Coles RSPCA Chicken Thighs 25% off + Aldi Baby Spinach',
    stores: ['COLES', 'ALDI'],
    savingsAud: 7.4,
    estCostAud: 18.6,
    shopWave: 1,
    babyProtocol: {
      splitAtStep: 4,
      instruction:
        'Before salting or adding olives/feta, pull 1.5 cups of lemon rice, wilted spinach, and 2 shredded boneless thighs for Naomi.',
      servingStyle:
        'Shred chicken thigh into tender 1cm strips, offer soft rice clusters + quartered blistered tomatoes.',
    },
    steps: [
      '00:00 — Preheat oven to 190C fan. Toss 1kg boneless skinless chicken thighs with 2 tbsp olive oil, 2 tsp dried oregano, 3 minced garlic cloves, and zest of 1 lemon (no salt yet).',
      '00:04 — Rinse 1.5 cups basmati rice. Spread rice, 1 diced brown onion, 150g halved cherry tomatoes, and 3 cups no-added-salt chicken stock in a deep baking dish.',
      '00:08 — Nestle chicken thighs on top of the rice. Cover tightly with foil and bake 25 min, then uncover 10 min until golden.',
      '00:40 — Fold 120g baby spinach into hot rice to wilt. [NAOMI SPLIT] Remove Naomi portions now into 3 tubs.',
      '00:42 — Finish adult tray with 1/2 tsp sea salt, fresh lemon juice, and 60g crumbled reduced-salt feta.',
    ],
    ingredients: [
      {
        id: 'gc-1',
        name: 'RSPCA Chicken Thigh Fillets',
        quantity: '1 kg',
        store: 'COLES',
        aisle: 'Poultry',
        regularPrice: 14.5,
        specialPrice: 10.5,
        isSpecial: true,
        shopWave: 1,
      },
      {
        id: 'gc-2',
        name: 'No-Added-Salt Chicken Stock',
        quantity: '1 L carton',
        store: 'COLES',
        aisle: 'Pantry',
        regularPrice: 4.2,
        specialPrice: 2.8,
        isSpecial: true,
        shopWave: 1,
      },
      {
        id: 'gc-3',
        name: 'Baby Spinach Pre-Washed',
        quantity: '280 g bag',
        store: 'ALDI',
        aisle: 'Produce',
        regularPrice: 3.99,
        specialPrice: 2.79,
        isSpecial: true,
        shopWave: 1,
      },
      {
        id: 'gc-4',
        name: 'Cherry Tomatoes + Lemons (3pk)',
        quantity: '250g + 3 lemons',
        store: 'ALDI',
        aisle: 'Produce',
        regularPrice: 5.5,
        specialPrice: 4.7,
        isSpecial: false,
        shopWave: 1,
      },
    ],
    twist: {
      code: 'TW-01A',
      title: 'Roasted Chickpea & Zaatar Yoghurt Finish',
      summary: 'Adds crunchy roasted chickpeas and herbed Greek yoghurt for extra fibre.',
      extraIngredient: '1 tin no-salt chickpeas (Aldi $0.99) + 1 tbsp zaatar + Greek yoghurt',
      finishStep:
        'Roast drained chickpeas alongside the uncovered chicken for final 10 min; dollop adults with Greek yoghurt + zaatar.',
    },
    defaultPartnerVote: { MANN: 'PENDING', TIFFANY: 'YES' },
  },
  {
    id: 'lemon-salmon-tray',
    code: 'RTE-02',
    title: 'Lemon Garlic Salmon & Greens Tray Bake',
    sourceName: 'RecipeTin Eats',
    sourceUrl: 'https://www.recipetineats.com/lemon-garlic-salmon-tray-bake/',
    image: salmonTrayImg,
    appliance: 'OVEN',
    activeMinutes: 8,
    totalMinutes: 26,
    batchDays: 2,
    servingsLabel: '4 adult + 2 Naomi portions',
    macros: {
      proteinG: 39,
      fibreG: 8,
      sodiumMg: 195,
      kcal: 510,
    },
    specialsHighlight: 'Woolworths Atlantic Salmon Side Special + Broccolini',
    stores: ['WOOLWORTHS'],
    savingsAud: 8.5,
    estCostAud: 22.0,
    shopWave: 2,
    babyProtocol: {
      splitAtStep: 3,
      instruction:
        'Check salmon carefully for pin bones. Scoop out 2 soft sweet potato + broccolini floret portions and 100g plain lemon-herb salmon before adult sea-salt/chilli finish.',
      servingStyle:
        'Flake boneless salmon into soft pieces; halve steamed-roasted broccolini stems lengthwise for easy pincer grip.',
    },
    steps: [
      '00:00 — Preheat oven to 200C fan. Cut 600g sweet potato into 1.5cm cubes, toss with 1 tbsp olive oil and 1 tsp dried thyme, roast 12 min first.',
      '00:08 — Mix 1.5 tbsp olive oil, 2 crushed garlic cloves, zest + juice of 1 lemon, and 1 tbsp chopped dill.',
      '00:12 — Add 2 bunches trimmed broccolini and 700g skin-off Atlantic salmon fillets to tray. Spoon lemon-garlic paste over salmon; bake 12-14 min until flaky.',
      '00:25 — [NAOMI SPLIT] Plate Naomi portions immediately (zero salt, pin-bone checked).',
      '00:26 — Season adult tray with flaky salt, cracked black pepper, and optional chilli flakes.',
    ],
    ingredients: [
      {
        id: 'ls-1',
        name: 'Tasmanian Atlantic Salmon Fillets',
        quantity: '700 g pack',
        store: 'WOOLWORTHS',
        aisle: 'Seafood',
        regularPrice: 24.0,
        specialPrice: 17.5,
        isSpecial: true,
        shopWave: 2,
      },
      {
        id: 'ls-2',
        name: 'Australian Broccolini Bunches',
        quantity: '2 bunches',
        store: 'WOOLWORTHS',
        aisle: 'Produce',
        regularPrice: 6.5,
        specialPrice: 4.5,
        isSpecial: true,
        shopWave: 2,
      },
      {
        id: 'ls-3',
        name: 'Gold Sweet Potato',
        quantity: '600 g',
        store: 'WOOLWORTHS',
        aisle: 'Produce',
        regularPrice: 2.9,
        specialPrice: 2.9,
        isSpecial: false,
        shopWave: 2,
      },
    ],
    twist: {
      code: 'TW-02A',
      title: 'Miso-Ginger Sesame Crust (Adult Glaze)',
      summary: 'Brush adult fillets only with reduced-salt white miso + grated ginger during final 4 min.',
      extraIngredient: '1 tbsp reduced-salt white miso + 1 tsp grated ginger + sesame seeds',
      finishStep:
        'Keep Naomi salmon fillet plain lemon-garlic on one edge of tray; brush adult fillets with miso-ginger glaze for final 4 min.',
    },
    defaultPartnerVote: { MANN: 'PENDING', TIFFANY: 'YES' },
  },
  {
    id: 'red-lentil-soup',
    code: 'RTE-03',
    title: 'Seriously Good Red Lentil & Veg Soup',
    sourceName: 'RecipeTin Eats',
    sourceUrl: 'https://www.recipetineats.com/lentil-soup/',
    image: lentilSoupImg,
    appliance: 'INSTANT POT',
    activeMinutes: 10,
    totalMinutes: 28,
    batchDays: 3,
    servingsLabel: '6 adult + 3 Naomi portions',
    macros: {
      proteinG: 24,
      fibreG: 14,
      sodiumMg: 210,
      kcal: 365,
    },
    specialsHighlight: 'Aldi Red Split Lentils + Carrots + Coles No-Salt Tomatoes',
    stores: ['ALDI', 'COLES'],
    savingsAud: 4.6,
    estCostAud: 11.4,
    shopWave: 1,
    babyProtocol: {
      splitAtStep: 3,
      instruction:
        'After pressure release and partial blend, ladle 3 thick scoopable cups for Naomi before adding salt or cayenne.',
      servingStyle:
        'Serve thick as a spoonable dip with soft wholemeal toast soldiers and a swirl of plain full-fat Greek yoghurt.',
    },
    steps: [
      '00:00 — Instant Pot on SAUTE: soften 1 diced onion, 3 diced carrots, 2 diced celery sticks, and 3 minced garlic cloves in 1 tbsp olive oil (4 min).',
      '00:05 — Stir in 2 tsp ground cumin, 1 tsp coriander, 1/2 tsp turmeric, 400g rinsed red split lentils, 1 tin no-salt crushed tomatoes, and 1.2L no-salt veg stock.',
      '00:08 — Lock lid. PRESSURE COOK HIGH 12 min, then 8 min natural release. Blend half with stick blender for velvety texture.',
      '00:26 — [NAOMI SPLIT] Remove 3 baby portions before salting.',
      '00:28 — Stir juice of 1 lemon + 3/4 tsp salt + cracked pepper into adult pot. Top with yoghurt and fresh coriander.',
    ],
    ingredients: [
      {
        id: 'rl-1',
        name: 'Red Split Lentils',
        quantity: '500 g bag',
        store: 'ALDI',
        aisle: 'Pantry',
        regularPrice: 2.89,
        specialPrice: 2.19,
        isSpecial: true,
        shopWave: 1,
      },
      {
        id: 'rl-2',
        name: 'Australian Carrots + Celery',
        quantity: '1 kg + half bunch',
        store: 'ALDI',
        aisle: 'Produce',
        regularPrice: 4.5,
        specialPrice: 3.4,
        isSpecial: true,
        shopWave: 1,
      },
      {
        id: 'rl-3',
        name: 'No-Added-Salt Crushed Tomatoes',
        quantity: '400 g tin',
        store: 'COLES',
        aisle: 'Pantry',
        regularPrice: 2.2,
        specialPrice: 1.5,
        isSpecial: true,
        shopWave: 1,
      },
      {
        id: 'rl-4',
        name: 'Wholemeal Sourdough + Greek Yoghurt',
        quantity: '1 loaf + 500g tub',
        store: 'ALDI',
        aisle: 'Bakery / Dairy',
        regularPrice: 7.4,
        specialPrice: 5.9,
        isSpecial: true,
        shopWave: 1,
      },
    ],
    twist: {
      code: 'TW-03A',
      title: 'Smoky Paprika & Roasted Pumpkin Upgrade',
      summary: 'Fold in 300g diced Kent pumpkin and smoked paprika for deeper sweetness.',
      extraIngredient: '300g diced Kent pumpkin + 1 tsp smoked paprika',
      finishStep:
        'Pressure cook cubed Kent pumpkin directly with the lentils; finish adult bowls with toasted pepitas + smoked paprika oil.',
    },
    defaultPartnerVote: { MANN: 'PENDING', TIFFANY: 'PENDING' },
  },
  {
    id: 'honey-garlic-chicken',
    code: 'RTE-04',
    title: 'Instant Pot Honey-Garlic Chicken & Broccoli',
    sourceName: 'RecipeTin Eats',
    sourceUrl: 'https://www.recipetineats.com/honey-garlic-chicken/',
    image: honeyGarlicImg,
    appliance: 'INSTANT POT',
    activeMinutes: 8,
    totalMinutes: 25,
    batchDays: 3,
    servingsLabel: '6 adult + 3 Naomi portions',
    macros: {
      proteinG: 43,
      fibreG: 7,
      sodiumMg: 290,
      kcal: 470,
    },
    specialsHighlight: 'Coles Chicken Thighs Special + Low-Sodium Soy + Broccoli',
    stores: ['COLES', 'WOOLWORTHS'],
    savingsAud: 6.2,
    estCostAud: 16.8,
    shopWave: 2,
    babyProtocol: {
      splitAtStep: 3,
      instruction:
        'Use reduced-salt tamari (1.5 tbsp total across 6 servings) and keep honey to 1 tbsp (safe for Naomi at 12.5m). Pull Naomi portions before adding sriracha/extra soy.',
      servingStyle:
        'Shred tender chicken with steamed soft broccoli florets over sticky brown rice & quinoa.',
    },
    steps: [
      '00:00 — Place 900g chicken thighs in Instant Pot with 4 minced garlic cloves, 1 tbsp grated ginger, 1.5 tbsp reduced-salt tamari, 1 tbsp honey, 1 tbsp rice vinegar, and 1/2 cup water.',
      '00:04 — Lock lid. PRESSURE COOK HIGH 10 min, quick release. Steam 2 heads chopped broccoli in microwave or trivet for 3 min.',
      '00:18 — Simmer sauce on SAUTE with 1 tbsp cornflour slurry for 2 min until glossy.',
      '00:22 — [NAOMI SPLIT] Remove 3 shredded chicken + broccoli + rice portions for Naomi.',
      '00:25 — Toss adult portions with sesame oil, spring onions, and chilli crisp.',
    ],
    ingredients: [
      {
        id: 'hg-1',
        name: 'Chicken Thigh Fillets (Skinless)',
        quantity: '900 g',
        store: 'COLES',
        aisle: 'Poultry',
        regularPrice: 13.5,
        specialPrice: 9.8,
        isSpecial: true,
        shopWave: 2,
      },
      {
        id: 'hg-2',
        name: 'Fresh Broccoli Heads',
        quantity: '2 heads',
        store: 'WOOLWORTHS',
        aisle: 'Produce',
        regularPrice: 5.8,
        specialPrice: 3.9,
        isSpecial: true,
        shopWave: 2,
      },
      {
        id: 'hg-3',
        name: 'Microwave Brown Rice & Quinoa Cups',
        quantity: '3 x 250g packs',
        store: 'WOOLWORTHS',
        aisle: 'Pantry',
        regularPrice: 7.5,
        specialPrice: 5.1,
        isSpecial: true,
        shopWave: 2,
      },
    ],
    previouslyCooked: {
      lastDate: '2026-11-29',
      rating: 'LOVED',
      naomiVerdict: 'DEVOURED',
      timesCooked: 2,
    },
    twist: {
      code: 'TW-04A',
      title: 'Orange-Ginger Glaze & Edamame Crunch',
      summary: 'Swap half the honey for fresh orange zest/juice and toss in shelled edamame for +9g protein.',
      extraIngredient: '1 navel orange + 200g frozen shelled edamame (Woolworths $2.80)',
      finishStep:
        'Add orange zest + juice before pressure cooking; fold thawed edamame into the glossy glaze right before plating.',
    },
    defaultPartnerVote: { MANN: 'PENDING', TIFFANY: 'YES' },
  },
  {
    id: 'instant-pot-beef-ragu',
    code: 'RTE-05',
    title: 'Instant Pot Hidden-Veg Beef Ragu Pasta',
    sourceName: 'RecipeTin Eats',
    sourceUrl: 'https://www.recipetineats.com/slow-cooked-shredded-beef-ragu-pasta/',
    image: beefRaguImg,
    appliance: 'INSTANT POT',
    activeMinutes: 12,
    totalMinutes: 48,
    batchDays: 3,
    servingsLabel: '6 adult + 3 Naomi portions',
    macros: {
      proteinG: 44,
      fibreG: 9,
      sodiumMg: 245,
      kcal: 530,
    },
    specialsHighlight: 'Woolworths Chuck Steak 20% off + Wholemeal Rigatoni',
    stores: ['WOOLWORTHS', 'ALDI'],
    savingsAud: 7.9,
    estCostAud: 21.5,
    shopWave: 2,
    babyProtocol: {
      splitAtStep: 3,
      instruction:
        'Shred melt-in-the-mouth beef finely and mix with grated hidden-veg tomato ragu + soft wholemeal rigatoni BEFORE salting adult batch.',
      servingStyle:
        'Quarter rigatoni tubes lengthwise so Naomi can grab soft pasta coated in iron-rich shredded beef sauce.',
    },
    steps: [
      '00:00 — Cut 800g lean chuck beef into 4 chunks. Grate 2 carrots and 1 zucchini (hidden veg) directly into Instant Pot with 1 diced onion and 3 garlic cloves.',
      '00:06 — Add 2 tins no-salt crushed tomatoes, 2 tbsp no-salt tomato paste, 1 cup no-salt beef stock, 2 tsp Italian herbs, and beef chunks.',
      '00:10 — PRESSURE COOK HIGH 35 min, 10 min natural release. Shred beef effortlessly with two forks inside pot. Boil 350g wholemeal rigatoni during release.',
      '00:46 — [NAOMI SPLIT] Scoop 3 baby portions with quartered rigatoni before salting.',
      '00:48 — Season adult ragu with salt, black pepper, and grated parmesan.',
    ],
    ingredients: [
      {
        id: 'br-1',
        name: 'Australian Beef Chuck Steak',
        quantity: '800 g',
        store: 'WOOLWORTHS',
        aisle: 'Meat',
        regularPrice: 18.4,
        specialPrice: 13.6,
        isSpecial: true,
        shopWave: 2,
      },
      {
        id: 'br-2',
        name: 'Wholemeal Rigatoni Pasta',
        quantity: '500 g pack',
        store: 'ALDI',
        aisle: 'Pantry',
        regularPrice: 2.9,
        specialPrice: 2.1,
        isSpecial: true,
        shopWave: 1,
      },
      {
        id: 'br-3',
        name: 'Zucchini + No-Salt Crushed Tomatoes (2x)',
        quantity: '2 zucchinis + 800g',
        store: 'WOOLWORTHS',
        aisle: 'Produce / Pantry',
        regularPrice: 6.8,
        specialPrice: 4.5,
        isSpecial: true,
        shopWave: 2,
      },
    ],
    previouslyCooked: {
      lastDate: '2026-12-06',
      rating: 'LOVED',
      naomiVerdict: 'DEVOURED',
      timesCooked: 3,
    },
    twist: {
      code: 'TW-05A',
      title: 'Balsamic-Rosemary & White Bean Ragu',
      summary: 'Fold in 1 tin cannellini beans + fresh rosemary + balsamic splash for creamy texture and +6g fibre.',
      extraIngredient: '1 tin no-salt cannellini beans + 1 sprig rosemary + 1 tbsp balsamic vinegar',
      finishStep:
        'Stir drained cannellini beans and 1 tbsp balsamic vinegar into shredded ragu for 3 min on SAUTE before plating.',
    },
    defaultPartnerVote: { MANN: 'PENDING', TIFFANY: 'PENDING' },
  },
  {
    id: 'cauliflower-chickpea-curry',
    code: 'RTE-06',
    title: 'Instant Pot Cauliflower & Chickpea Curry',
    sourceName: 'RecipeTin Eats',
    sourceUrl: 'https://www.recipetineats.com/cauliflower-and-chickpea-curry/',
    image: chickpeaStewImg,
    appliance: 'INSTANT POT',
    activeMinutes: 9,
    totalMinutes: 26,
    batchDays: 3,
    servingsLabel: '6 adult + 3 Naomi portions',
    macros: {
      proteinG: 21,
      fibreG: 13,
      sodiumMg: 220,
      kcal: 410,
    },
    specialsHighlight: 'Coles Cauliflower Half-Price + Aldi Chickpeas & Light Coconut',
    stores: ['COLES', 'ALDI'],
    savingsAud: 5.3,
    estCostAud: 13.2,
    shopWave: 1,
    babyProtocol: {
      splitAtStep: 3,
      instruction:
        'Cook mild aromatic spices only (cumin, coriander, turmeric, garam masala — zero chilli). Scoop Naomi portions and lightly mash half the chickpeas before salting.',
      servingStyle:
        'Soft cauliflower florets + lightly squashed chickpeas over fluffy basmati rice.',
    },
    steps: [
      '00:00 — Instant Pot on SAUTE: soften 1 diced onion, 3 garlic cloves, and 1 tbsp grated ginger in 1 tbsp olive oil (3 min).',
      '00:04 — Add 2 tsp curry powder (mild), 1 tsp cumin, 1/2 tsp turmeric, 2 tins drained no-salt chickpeas, 1/2 head cauliflower florets, 1 tin no-salt tomatoes, and 200ml light coconut milk.',
      '00:08 — PRESSURE COOK HIGH 6 min, quick release. Stir in 100g baby spinach until wilted.',
      '00:24 — [NAOMI SPLIT] Remove 3 baby portions; gently mash chickpeas with fork for safe 12M texture.',
      '00:26 — Season adult curry with 3/4 tsp salt, lime juice, and optional fresh chilli.',
    ],
    ingredients: [
      {
        id: 'cc-1',
        name: 'Whole Cauliflower (Half Used)',
        quantity: '1 head',
        store: 'COLES',
        aisle: 'Produce',
        regularPrice: 5.5,
        specialPrice: 2.9,
        isSpecial: true,
        shopWave: 1,
      },
      {
        id: 'cc-2',
        name: 'No-Added-Salt Chickpeas (2x)',
        quantity: '2 x 400g tins',
        store: 'ALDI',
        aisle: 'Pantry',
        regularPrice: 2.4,
        specialPrice: 1.98,
        isSpecial: true,
        shopWave: 1,
      },
      {
        id: 'cc-3',
        name: 'Light Coconut Milk',
        quantity: '400 ml tin',
        store: 'ALDI',
        aisle: 'Pantry',
        regularPrice: 2.3,
        specialPrice: 1.69,
        isSpecial: true,
        shopWave: 1,
      },
    ],
    twist: {
      code: 'TW-06A',
      title: 'Charred Paneer & Cashew Lime Finish',
      summary: 'Pan-sear cubed paneer for adult bowls (+14g protein) and finish with lime zest.',
      extraIngredient: '200g reduced-salt paneer + 1 lime',
      finishStep:
        'Pan-sear cubed paneer 3 min until golden and scatter over adult bowls with fresh lime juice.',
    },
    defaultPartnerVote: { MANN: 'PENDING', TIFFANY: 'PENDING' },
  },
];

// Real busy blocks extracted from mann.khor@gmail.com Google Calendar (Dec 17 - Dec 22, 2026)
export const REAL_CALENDAR_BUSY: CalendarBusyBlock[] = [
  {
    id: 'cal-1',
    dayLabel: 'THU 17 DEC',
    dateIso: '2026-12-17',
    startTime: '11:00',
    endTime: '11:30',
    title: 'Drop Birkenstocks at Mister Minit Blackburn Square',
    location: 'Blackburn Square, Blackburn North',
    note: 'Same centre as Coles & Aldi — ideal chain for Shop 01.',
  },
  {
    id: 'cal-2',
    dayLabel: 'FRI 18 DEC',
    dateIso: '2026-12-18',
    startTime: '16:00',
    endTime: '21:00',
    title: 'Melbourne Makers Twilight Christmas Market',
    location: 'Melbourne',
    note: 'Busy evening — Batch 01 leftovers scheduled (0 min cook).',
  },
  {
    id: 'cal-3',
    dayLabel: 'SAT 19 DEC',
    dateIso: '2026-12-19',
    startTime: '08:00',
    endTime: '12:30',
    title: 'Boroondara Farmers Market',
    location: 'Hawthorn',
    note: 'Morning outing — quick reheated lunch for Naomi + adults.',
  },
  {
    id: 'cal-4',
    dayLabel: 'SAT 19 DEC',
    dateIso: '2026-12-19',
    startTime: '17:30',
    endTime: '21:30',
    title: 'Whitehorse Carols 2026',
    location: 'The Round, Nunawading',
    note: 'Busy evening — pack Batch 01 dinner before leaving.',
  },
  {
    id: 'cal-5',
    dayLabel: 'SUN 20 DEC',
    dateIso: '2026-12-20',
    startTime: '09:30',
    endTime: '14:00',
    title: "Christmas Docklands Waterfront Farmers' Market",
    location: 'Docklands VIC',
    note: 'Free afternoon from 15:00 — Shop 02 + Batch Cook 02 window.',
  },
  {
    id: 'cal-6',
    dayLabel: 'MON 21 DEC',
    dateIso: '2026-12-21',
    startTime: '10:00',
    endTime: '14:00',
    title: 'Supported Playgroup',
    location: 'Box Hill South Family Centre',
    note: 'Batch 02 leftovers cover Mon lunch & dinner.',
  },
];

function addDaysIso(isoWithOffset: string, days: number): string {
  if (days === 0) return isoWithOffset;
  const d = new Date(isoWithOffset);
  d.setUTCDate(d.getUTCDate() + days);
  // Preserve +11:00 Melbourne local representation cleanly
  const melb = new Date(d.getTime() + 11 * 3600 * 1000);
  const yyyy = melb.getUTCFullYear();
  const mm = String(melb.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(melb.getUTCDate()).padStart(2, '0');
  const hh = String(melb.getUTCHours()).padStart(2, '0');
  const min = String(melb.getUTCMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}T${hh}:${min}:00+11:00`;
}

function formatDayLabel(isoWithOffset: string): string {
  const melb = new Date(new Date(isoWithOffset).getTime() + 11 * 3600 * 1000);
  const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  return `${days[melb.getUTCDay()]} ${melb.getUTCDate()} ${months[melb.getUTCMonth()]}`;
}

export function buildPlannedSlots(approvedRecipes: Recipe[], shiftDays = 0): PlannedSlot[] {
  const r1 = approvedRecipes[0];
  const r2 = approvedRecipes[1];
  const r3 = approvedRecipes[2];

  const slots: PlannedSlot[] = [
    {
      id: 'slot-shop-1',
      kind: 'SHOP',
      dayLabel: 'THU 17 DEC',
      dateIso: '2026-12-17',
      startIso: '2026-12-17T11:30:00+11:00',
      endIso: '2026-12-17T12:15:00+11:00',
      timeRange: '11:30 – 12:15',
      title: 'SHOP 01 // Coles + Aldi (Blackburn Square)',
      location: 'Blackburn Square Shopping Centre, Blackburn North VIC 3130',
      reason: 'Chained right after 11:00 Mister Minit Birkenstock drop-off.',
      shopWave: 1,
      attendees: PARTNER_EMAILS,
    },
  ];

  if (r1) {
    const startIso = addDaysIso('2026-12-17T16:30:00+11:00', shiftDays);
    const endIso = addDaysIso('2026-12-17T17:15:00+11:00', shiftDays);
    slots.push({
      id: 'slot-cook-1',
      kind: 'COOK',
      dayLabel: formatDayLabel(startIso),
      dateIso: startIso.slice(0, 10),
      startIso,
      endIso,
      timeRange: '16:30 – 17:15',
      title: `BATCH 01 // ${r1.title}`,
      location: 'Home Kitchen — Blackburn North',
      reason:
        shiftDays > 0
          ? `Shifted +${shiftDays}d after weeknight change (${r1.batchDays}d batch).`
          : `Covers Thu–Sat (${r1.batchDays}d batch) so Fri Twilight Market & Sat Carols need zero cooking.`,
      mealId: r1.id,
      attendees: PARTNER_EMAILS,
    });
  }

  slots.push({
    id: 'slot-shop-2',
    kind: 'SHOP',
    dayLabel: 'SUN 20 DEC',
    dateIso: '2026-12-20',
    startIso: '2026-12-20T15:00:00+11:00',
    endIso: '2026-12-20T15:40:00+11:00',
    timeRange: '15:00 – 15:40',
    title: 'SHOP 02 // Woolworths (Fresh Mid-Week Top-Up)',
    location: 'Woolworths Blackburn North / Forest Hill Chase',
    reason: 'Clear 1h buffer after Docklands Farmers Market (ends 14:00).',
    shopWave: 2,
    attendees: PARTNER_EMAILS,
  });

  if (r2) {
    const startIso = addDaysIso('2026-12-20T16:30:00+11:00', shiftDays);
    const endIso = addDaysIso('2026-12-20T17:10:00+11:00', shiftDays);
    slots.push({
      id: 'slot-cook-2',
      kind: 'COOK',
      dayLabel: formatDayLabel(startIso),
      dateIso: startIso.slice(0, 10),
      startIso,
      endIso,
      timeRange: '16:30 – 17:10',
      title: `BATCH 02 // ${r2.title}`,
      location: 'Home Kitchen — Blackburn North',
      reason:
        shiftDays > 0
          ? `Shifted +${shiftDays}d after weeknight change (${r2.batchDays}d batch).`
          : `Covers Sun–Mon (${r2.batchDays}d batch) ahead of Monday Supported Playgroup.`,
      mealId: r2.id,
      attendees: PARTNER_EMAILS,
    });
  }

  if (r3) {
    const startIso = addDaysIso('2026-12-22T16:45:00+11:00', shiftDays);
    const endIso = addDaysIso('2026-12-22T17:25:00+11:00', shiftDays);
    slots.push({
      id: 'slot-cook-3',
      kind: 'COOK',
      dayLabel: formatDayLabel(startIso),
      dateIso: startIso.slice(0, 10),
      startIso,
      endIso,
      timeRange: '16:45 – 17:25',
      title: `BATCH 03 // ${r3.title}`,
      location: 'Home Kitchen — Blackburn North',
      reason:
        shiftDays > 0
          ? `Shifted +${shiftDays}d after weeknight change (${r3.batchDays}d batch).`
          : `Open Tuesday afternoon window; covers Tue–Wed (${r3.batchDays}d batch).`,
      mealId: r3.id,
      attendees: PARTNER_EMAILS,
    });
  }

  return slots;
}
