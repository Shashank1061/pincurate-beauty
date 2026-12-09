export const DEFAULT_SETTINGS = {
  brandName: 'Pincurate',
  pinterestHandle: '',
  tagline: 'Thoughtful beauty finds, curated for everyday routines',
  affiliateTag: '',
  amazonDomain: 'amazon.in',
  disclosureText: 'Prices and availability can change. Always confirm the latest details on Amazon.in.',
  showStudioButton: true,
};

export const BOARDS = [
  { id: 'all', name: 'All Beauty Finds', shortName: 'All Finds', coverImage: './images/beauty-foxtale.webp', description: 'Beauty and personal-care finds from Amazon India.' },
  { id: 'sunscreen', name: 'Sunscreen Edit', shortName: 'Sunscreen', coverImage: './images/beauty-minimalist-spf.webp', description: 'Daily SPF picks and outdoor formulas.' },
  { id: 'cleansers', name: 'Cleansers', shortName: 'Cleansers', coverImage: './images/beauty-cleanser.webp', description: 'Face washes and gentle cleansing options.' },
  { id: 'serums', name: 'Serums & Actives', shortName: 'Serums', coverImage: './images/beauty-serum.webp', description: 'Ingredient-led serum picks.' },
  { id: 'moisturisers', name: 'Moisturisers', shortName: 'Moisturisers', coverImage: './images/beauty-moisturizer.webp', description: 'Hydration and barrier-care options.' },
  { id: 'haircare', name: 'Haircare', shortName: 'Haircare', coverImage: './images/beauty-hairserum.webp', description: 'Hair finishing and care essentials.' },
];

export const DEFAULT_PRODUCTS = [
  {
    "id": "foxtale-glow-sunscreen",
    "title": "Foxtale Glow Sunscreen SPF 50 PA++++",
    "boardId": "sunscreen",
    "price": "Check latest price",
    "asin": "B0C3CP6B5Y",
    "amazonUrl": "",
    "searchQuery": "Foxtale Glow Sunscreen SPF 50 PA++++",
    "imageUrl": "./images/beauty-foxtale.webp",
    "aspectRatio": "3/4",
    "badge": "Glow finish",
    "rating": "",
    "reviews": "",
    "featured": true,
    "curatorNote": "A lightweight-feel daily sunscreen pick with SPF 50 PA++++ and a glow-focused finish. Check the listing for the current formula, pack size and directions.",
    "highlights": [
      "SPF 50 PA++++",
      "Vitamin C + niacinamide",
      "50 ml"
    ],
    "keywords": [
      "sunscreen",
      "beauty",
      "amazon india",
      "foxtale",
      "glow",
      "sunscreen"
    ]
  },
  {
    "id": "dot-key-lime-rush-sunscreen",
    "title": "Dot & Key Lime Rush Swim + Sports Sunscreen",
    "boardId": "sunscreen",
    "price": "Check latest price",
    "asin": "B0CTT91H5J",
    "amazonUrl": "",
    "searchQuery": "Dot & Key Lime Rush Swim + Sports Sunscreen",
    "imageUrl": "./images/beauty-dotkey.webp",
    "aspectRatio": "3/4",
    "badge": "Outdoor pick",
    "rating": "",
    "reviews": "",
    "featured": false,
    "curatorNote": "A sport-oriented sunscreen listing described as sweat- and water-resistant. Check the product page for the exact resistance claim, reapplication guidance and current pack details.",
    "highlights": [
      "SPF 50+ PA++++",
      "50 g",
      "Check listing directions"
    ],
    "keywords": [
      "sunscreen",
      "beauty",
      "amazon india",
      "dot",
      "key",
      "lime"
    ]
  },
  {
    "id": "minimalist-spf50-sunscreen",
    "title": "Minimalist SPF 50 PA++++ Sunscreen",
    "boardId": "sunscreen",
    "price": "Check latest price",
    "asin": "B09FPS9D5T",
    "amazonUrl": "",
    "searchQuery": "Minimalist SPF 50 PA++++ Sunscreen",
    "imageUrl": "./images/beauty-minimalist-spf.webp",
    "aspectRatio": "3/4",
    "badge": "Everyday essential",
    "rating": "",
    "reviews": "",
    "featured": false,
    "curatorNote": "A broad-spectrum SPF 50 PA++++ sunscreen option with niacinamide and multi-vitamins. Review the current listing for ingredients and skin suitability.",
    "highlights": [
      "SPF 50 PA++++",
      "Niacinamide + multi-vitamins",
      "50 g"
    ],
    "keywords": [
      "sunscreen",
      "beauty",
      "amazon india",
      "minimalist",
      "spf",
      "50"
    ]
  },
  {
    "id": "lakme-sun-expert-spf25",
    "title": "Lakmé Sun Expert SPF 25 PA++ Sunscreen",
    "boardId": "sunscreen",
    "price": "Check latest price",
    "asin": "B09W2PXXY7",
    "amazonUrl": "",
    "searchQuery": "Lakmé Sun Expert SPF 25 PA++ Sunscreen",
    "imageUrl": "./images/beauty-lakme.webp",
    "aspectRatio": "3/4",
    "badge": "Budget option",
    "rating": "",
    "reviews": "",
    "featured": false,
    "curatorNote": "A basic SPF 25 sunscreen listing. Its lower SPF makes it a less protective option than the SPF 50 picks in this collection; compare the label and choose sun protection appropriate to your needs.",
    "highlights": [
      "SPF 25 PA++",
      "Matte lotion",
      "50 ml"
    ],
    "keywords": [
      "sunscreen",
      "beauty",
      "amazon india",
      "lakmé",
      "sun",
      "expert"
    ]
  },
  {
    "id": "minimalist-salicylic-facewash",
    "title": "Minimalist 2% Salicylic Acid Face Wash",
    "boardId": "cleansers",
    "price": "Check latest price",
    "asin": "B096PJMGPL",
    "amazonUrl": "",
    "searchQuery": "Minimalist 2% Salicylic Acid Face Wash",
    "imageUrl": "./images/beauty-cleanser.webp",
    "aspectRatio": "3/4",
    "badge": "Pore-care cleanser",
    "rating": "",
    "reviews": "",
    "featured": false,
    "curatorNote": "A cleanser featuring salicylic acid and LHA, marketed for oily and acne-prone skin. Introduce exfoliating cleansers gradually and check the full ingredient list before use.",
    "highlights": [
      "2% salicylic acid",
      "With LHA",
      "100 ml"
    ],
    "keywords": [
      "cleansers",
      "beauty",
      "amazon india",
      "minimalist",
      "2%",
      "salicylic"
    ]
  },
  {
    "id": "plum-green-tea-facewash",
    "title": "Plum Green Tea Pore Cleansing Face Wash",
    "boardId": "cleansers",
    "price": "Check latest price",
    "asin": "B0D46SLJKR",
    "amazonUrl": "",
    "searchQuery": "Plum Green Tea Pore Cleansing Face Wash",
    "imageUrl": "./images/beauty-plum.webp",
    "aspectRatio": "3/4",
    "badge": "Fresh cleanse",
    "rating": "",
    "reviews": "",
    "featured": false,
    "curatorNote": "A green-tea face wash listing with glycolic acid. Check the current listing for the pack size and ingredient details; avoid stacking multiple exfoliating products if your skin is easily irritated.",
    "highlights": [
      "Green tea",
      "With glycolic acid",
      "150 ml"
    ],
    "keywords": [
      "cleansers",
      "beauty",
      "amazon india",
      "plum",
      "green",
      "tea"
    ]
  },
  {
    "id": "minimalist-niacinamide-serum",
    "title": "Minimalist 10% Niacinamide Serum with Zinc",
    "boardId": "serums",
    "price": "Check latest price",
    "asin": "B08F9MF314",
    "amazonUrl": "",
    "searchQuery": "Minimalist 10% Niacinamide Serum with Zinc",
    "imageUrl": "./images/beauty-serum.webp",
    "aspectRatio": "3/4",
    "badge": "Targeted serum",
    "rating": "",
    "reviews": "",
    "featured": false,
    "curatorNote": "A 10% niacinamide serum with zinc, positioned for oil-control and the appearance of blemish marks. Patch test first and follow the product directions.",
    "highlights": [
      "10% niacinamide",
      "With zinc",
      "30 ml"
    ],
    "keywords": [
      "serums",
      "beauty",
      "amazon india",
      "minimalist",
      "10%",
      "niacinamide"
    ]
  },
  {
    "id": "dot-key-cica-moisturizer",
    "title": "Dot & Key Cica + Niacinamide Moisturizer",
    "boardId": "moisturisers",
    "price": "Check latest price",
    "asin": "B0BBTXWMZ2",
    "amazonUrl": "",
    "searchQuery": "Dot & Key Cica + Niacinamide Moisturizer",
    "imageUrl": "./images/beauty-moisturizer.webp",
    "aspectRatio": "3/4",
    "badge": "Gel moisturizer",
    "rating": "",
    "reviews": "",
    "featured": false,
    "curatorNote": "A gel-moisturizer listing featuring cica and niacinamide. Check the listing for the current variant, ingredient list and skin-type guidance.",
    "highlights": [
      "Cica + niacinamide",
      "Gel moisturizer",
      "Check current variant"
    ],
    "keywords": [
      "moisturisers",
      "beauty",
      "amazon india",
      "dot",
      "key",
      "cica"
    ]
  },
  {
    "id": "loreal-extraordinary-oil-serum",
    "title": "L’Oréal Paris Extraordinary Oil Hair Serum",
    "boardId": "haircare",
    "price": "Check latest price",
    "asin": "B08MGMF9ZL",
    "amazonUrl": "",
    "searchQuery": "L’Oréal Paris Extraordinary Oil Hair Serum",
    "imageUrl": "./images/beauty-hairserum.webp",
    "aspectRatio": "3/4",
    "badge": "Hair finishing oil",
    "rating": "",
    "reviews": "",
    "featured": false,
    "curatorNote": "A lightweight-feel hair serum listing with floral oils, positioned for dry and frizzy lengths. Check the listing for the current size and usage instructions.",
    "highlights": [
      "Floral-oil blend",
      "For dry/frizzy lengths",
      "30 ml"
    ],
    "keywords": [
      "haircare",
      "beauty",
      "amazon india",
      "l’oréal",
      "paris",
      "extraordinary"
    ]
  },
  {
    "id": "cetaphil-cleanser-cream-combo",
    "title": "Cetaphil Gentle Skin Cleanser + Moisturising Cream Combo",
    "boardId": "cleansers",
    "price": "Check latest price",
    "asin": "B07HRDTJ93",
    "amazonUrl": "",
    "searchQuery": "Cetaphil Gentle Skin Cleanser + Moisturising Cream Combo",
    "imageUrl": "./images/beauty-cetaphil.webp",
    "aspectRatio": "3/4",
    "badge": "Gentle routine set",
    "rating": "",
    "reviews": "",
    "featured": false,
    "curatorNote": "A cleanser-and-moisturiser combo listing. Confirm the exact bundle contents and sizes on Amazon before purchasing, as bundles can change.",
    "highlights": [
      "Gentle cleanser",
      "Moisturising cream",
      "Bundle contents may vary"
    ],
    "keywords": [
      "cleansers",
      "beauty",
      "amazon india",
      "cetaphil",
      "gentle",
      "skin"
    ]
  }

];

export const LOOKBOOK_SCENE = {
  title: 'Build a simple everyday beauty shelf',
  subtitle: 'A starting point for a practical routine: cleanse, moisturise and protect. Product choices should match your skin and the current Amazon listing.',
  imageUrl: './images/beauty-vanity.webp',
  hotspots: [
    { id: 'hs-cleanse', x: 28, y: 58, productId: 'minimalist-salicylic-facewash', label: 'Cleanse', price: 'Check latest price', asin: 'B096PJMGPL', note: 'A salicylic-acid cleanser option; introduce gradually.' },
    { id: 'hs-serum', x: 52, y: 48, productId: 'minimalist-niacinamide-serum', label: 'Serum', price: 'Check latest price', asin: 'B08F9MF314', note: 'A niacinamide serum option; patch test and follow directions.' },
    { id: 'hs-moisturize', x: 72, y: 60, productId: 'dot-key-cica-moisturizer', label: 'Moisturise', price: 'Check latest price', asin: 'B0BBTXWMZ2', note: 'Choose a moisturiser that suits your skin.' },
    { id: 'hs-protect', x: 84, y: 34, productId: 'foxtale-glow-sunscreen', label: 'Protect', price: 'Check latest price', asin: 'B0C3CP6B5Y', note: 'Finish with broad-spectrum sunscreen during the day.' },
  ],
};
