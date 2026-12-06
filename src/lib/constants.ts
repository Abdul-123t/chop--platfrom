import { DiscoveryCollection, FoodCategory, LocationArea, MainCategorySlug } from '../types';

export const BRAND = {
  name: 'CHOP',
  tagline: 'Good food, closer to you.',
  welcomeTitle: 'Welcome to CHOP.',
  motto: 'Rooted in Ijebu. Built around you.',
  footerDescription: 'Discover the food, kitchens and flavours that make Ijebu special.',
  accentColor: '#C45B3A',
  inkColor: '#141414',
  warmBg: '#F7F6F2',
};

export interface ServiceLocationInfo {
  id: LocationArea;
  name: string;
  badge: string;
  description: string;
  deliveryBaseFee: number; // In Naira ₦
  hubHighlights: string[];
}

export const SERVICE_LOCATIONS: Record<LocationArea, ServiceLocationInfo> = {
  'ijebu-ode': {
    id: 'ijebu-ode',
    name: 'Ijebu Ode',
    badge: 'General Service Area',
    description: 'Serving residences, businesses, and communities across Ijebu Ode.',
    deliveryBaseFee: 600,
    hubHighlights: ['Ijebu Ode General Service Area'],
  },
  'ijagun': {
    id: 'ijagun',
    name: 'Ijagun',
    badge: 'TASUED & Surrounding Area',
    description: 'Serving students, staff, hostels, and communities across Ijagun.',
    deliveryBaseFee: 450,
    hubHighlights: ['Ijagun & TASUED Communities'],
  },
};

/**
 * Safe service location resolver preventing crashes from malformed or legacy area keys.
 */
export function getServiceLocation(area: LocationArea | string | undefined): ServiceLocationInfo {
  if (area === 'ijagun') return SERVICE_LOCATIONS['ijagun'];
  return SERVICE_LOCATIONS['ijebu-ode'];
}

// 11 Official Main Food Categories for CHOP (Single Source of Truth)
// Stable human-readable slugs preserve URLs and backend references even if copy changes.
// Image accuracy rule: only attach an approved image that directly represents the category;
// otherwise omit imageUrl so DishImage renders an intentional neutral placeholder.
export const FOOD_CATEGORIES: FoodCategory[] = [
  {
    id: 'cat-01-ijebu-classics',
    name: 'Ijebu Classics',
    slug: 'ijebu-classics',
    tagline: 'Traditional favourites rooted in Ijebu food culture.',
    iconName: 'UtensilsCrossed',
    popularItems: ['Ikokore', 'Ebiripo', 'Ojojo', 'Ijebu Garri served with groundnuts or fried fish'],
    imageUrl: undefined,
    imageAlt: 'Traditional Ijebu classics including Ikokore, Ebiripo, Ojojo, and Ijebu Garri served with groundnuts or fried fish',
    displayOrder: 1,
    isActive: true,
  },
  {
    id: 'cat-02-rice-one-pot-meals',
    name: 'Rice & One-Pot Meals',
    slug: 'rice-one-pot-meals',
    tagline: 'From smoky party jollof and white rice to fried rice, ofada, beans and everyday staples.',
    iconName: 'Flame',
    popularItems: ['Jollof Rice', 'White Rice & Stew', 'Fried Rice', 'Ofada Rice', 'Beans & Plantain', 'Rice and Beans', 'Spaghetti'],
    imageUrl: 'https://kikifoodies.com/wp-content/uploads/2026/02/ET5B8180-7.jpg',
    imageAlt: 'Smoky Nigerian party jollof rice served with spicy peppered meat',
    displayOrder: 2,
    isActive: true,
  },
  {
    id: 'cat-03-swallow-soups',
    name: 'Swallow & Soups',
    slug: 'swallow-soups',
    tagline: 'Traditional swallows paired with richly prepared Nigerian soups.',
    iconName: 'Soup',
    popularItems: ['Amala', 'Eba', 'Pounded Yam', 'Semo', 'Egusi', 'Ewedu', 'Gbegiri', 'Efo Riro'],
    imageUrl:
      'https://lh3.googleusercontent.com/ci/AL18g_Q8qIndtz99QAmYkg-WNgg4EutxdzLMXaDgr2DCfL5tmxBtP4DHGwti71vBE2ELwLfgpTZOcA=s1200',
    imageAlt: 'Smooth pounded yam swallow paired with richly prepared Nigerian egusi soup and meats',
    displayOrder: 3,
    isActive: true,
  },
  {
    id: 'cat-04-grills-asun-bbq',
    name: 'Grills, Asun & BBQ',
    slug: 'grills-asun-bbq',
    tagline: 'Bold, smoky and peppered favourites prepared on the grill.',
    iconName: 'FlameKindling',
    popularItems: ['Asun', 'Suya', 'Grilled Fish', 'Peppered Chicken', 'BBQ Wings'],
    imageUrl:
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT5ixPuRiuuwn_wCm-rbGXWTSUAqjk37TYmBCh-Te7tosPq6ndpcUABM_V_&s=10',
    imageAlt: 'Charcoal-grilled spiced fish garnished with pepper sauce and yam',
    displayOrder: 4,
    isActive: true,
  },
  {
    id: 'cat-05-street-food-quick-bites',
    name: 'Street Food & Quick Bites',
    slug: 'street-food-quick-bites',
    tagline: 'Everyday street-food favourites and fast hot plates for quick, satisfying cravings.',
    iconName: 'Sparkles',
    popularItems: ['Noodles', 'Akara', 'Boli', 'Roasted Corn', 'Dundun', 'Fried Yam'],
    imageUrl: undefined,
    imageAlt: 'Nigerian street food favourites including Akara, Boli, Roasted Corn, Dundun, and Fried Yam',
    displayOrder: 5,
    isActive: true,
  },
  {
    id: 'cat-06-shawarma-burgers-fast-food',
    name: 'Shawarma, Burgers & Fast Food',
    slug: 'shawarma-burgers-fast-food',
    tagline: 'Familiar fast-food favourites, from loaded wraps to satisfying meals.',
    iconName: 'Sandwich',
    popularItems: ['Shawarma', 'Burgers', 'Chicken & Chips', 'Fries', 'Sandwiches'],
    imageUrl: 'https://kikifoodies.com/wp-content/uploads/2025/06/D20FA594-9EDC-4D79-AC45-38221B9E5A98-683x1024.jpeg',
    imageAlt: 'Toasted double sausage shawarma wrap with spiced chicken and creamy dressing',
    displayOrder: 6,
    isActive: true,
  },
  {
    id: 'cat-07-breakfast-brunch',
    name: 'Breakfast & Brunch',
    slug: 'breakfast-brunch',
    tagline: 'Comforting breakfast plates and favourites to start the day.',
    iconName: 'Coffee',
    popularItems: ['Ogi & Akara', 'Bread & Egg', 'Yam & Egg', 'Moi Moi', 'Pancakes'],
    imageUrl: undefined,
    imageAlt: 'Morning Nigerian breakfast plates such as Ogi & Akara, Bread & Egg, Yam & Egg, Moi Moi, and Pancakes',
    displayOrder: 7,
    isActive: true,
  },
  {
    id: 'cat-08-small-chops-snacks',
    name: 'Small Chops & Snacks',
    slug: 'small-chops-snacks',
    tagline: 'Bite-sized favourites for sharing, celebrations and everyday snacking.',
    iconName: 'Utensils',
    popularItems: ['Puff-Puff', 'Samosa', 'Spring Rolls', 'Mosa', 'Plantain Chips'],
    imageUrl: undefined,
    imageAlt: 'Nigerian small chops including Puff-Puff, Samosa, Spring Rolls, Mosa, and Plantain Chips',
    displayOrder: 8,
    isActive: true,
  },
  {
    id: 'cat-09-bakery-sweet-treats',
    name: 'Bakery & Sweet Treats',
    slug: 'bakery-sweet-treats',
    tagline: 'Freshly baked meat pies, sausage rolls, bread, pastries and something sweet.',
    iconName: 'Cookie',
    popularItems: ['Meat Pie', 'Sausage Roll', 'Doughnuts', 'Cakes', 'Bread'],
    imageUrl: undefined,
    imageAlt: 'Freshly baked Meat Pies, Sausage Rolls, Doughnuts, Cakes, and Bread',
    displayOrder: 9,
    isActive: true,
  },
  {
    id: 'cat-10-drinks-refreshments',
    name: 'Drinks & Refreshments',
    slug: 'drinks-refreshments',
    tagline: 'Local drinks and refreshing options to complement every meal.',
    iconName: 'GlassWater',
    popularItems: ['Zobo', 'Kunu', 'Tiger Nut Milk', 'Fresh Juices', 'Smoothies'],
    imageUrl: undefined,
    imageAlt: 'Refreshing local drinks including Zobo, Kunu, Tiger Nut Milk, Fresh Juices, and Smoothies',
    displayOrder: 10,
    isActive: true,
  },
  {
    id: 'cat-11-fresh-light',
    name: 'Fresh & Light',
    slug: 'fresh-light',
    tagline: 'Fresh and lighter meal options for when customers want something different.',
    iconName: 'Salad',
    popularItems: ['Fruit Bowls', 'Salads', 'Boiled Plantain', 'Grilled Proteins'],
    imageUrl: undefined,
    imageAlt: 'Fresh and lighter meal options such as Fruit Bowls, Salads, Boiled Plantain, and Grilled Proteins',
    displayOrder: 11,
    isActive: true,
  },
];

// Curated Discovery Collections (Occasion & serving-size groupings kept separate from food taxonomy)
// Future collections (e.g. Breakfast Favourites, Weekend Specials, Meals Under a Budget, Late-Night Cravings)
// can be activated here without changing the 11 main categories or inventing products.
export const DISCOVERY_COLLECTIONS: DiscoveryCollection[] = [
  {
    id: 'col-meals-made-for-sharing',
    slug: 'meals-made-for-sharing',
    title: 'Meals Made for Sharing',
    description: 'Family packs, party trays, large portions and food bundles.',
    supportedServingSizes: ['Serves 2', 'Serves 4', 'Serves 6'],
    displayOrder: 1,
    isActive: true,
  },
];

// Editorial Food Stories celebrating Nigerian and Ijebu food culture (Purely educational & inspirational)
export const EDITORIAL_STORIES: import('../types').EditorialFoodStory[] = [
  {
    id: 'story-01',
    number: '01',
    title: 'Smoky Party Jollof & Asun',
    editorialCategory: 'THE PARTY TABLE',
    description:
      'An irresistible combination of smoky Nigerian party jollof and spicy, fire-grilled goat meat. A celebration favourite inspired by the flavours of Nigerian gatherings.',
    imageUrl: 'https://kikifoodies.com/wp-content/uploads/2026/02/ET5B8180-7.jpg',
    imageAlt: 'Authentic Nigerian smoky party jollof rice paired with spicy grilled peppered asun goat meat',
    culturalNote: 'Celebration Classic',
  },
  {
    id: 'story-02',
    number: '02',
    title: 'Pounded Yam & Egusi',
    editorialCategory: 'THE COMFORT CLASSIC',
    description:
      'Smooth, freshly prepared swallow paired with richly seasoned egusi soup, assorted meat and traditional ingredients.',
    imageUrl:
      'https://lh3.googleusercontent.com/ci/AL18g_Q8qIndtz99QAmYkg-WNgg4EutxdzLMXaDgr2DCfL5tmxBtP4DHGwti71vBE2ELwLfgpTZOcA=s1200',
    imageAlt: 'Traditional Nigerian pounded yam swallow served with richly spiced egusi soup and assorted meats',
    culturalNote: 'Comfort Heritage',
  },
  {
    id: 'story-03',
    number: '03',
    title: 'Double Sausage Shawarma',
    editorialCategory: 'STREET FOOD CULTURE',
    description:
      'A satisfying street-food favourite inspired by grilled chicken, sausages, toasted flatbread and a rich spicy dressing.',
    imageUrl: 'https://kikifoodies.com/wp-content/uploads/2025/06/D20FA594-9EDC-4D79-AC45-38221B9E5A98-683x1024.jpeg',
    imageAlt: 'Toasted double sausage shawarma wrap showing sausage filling, grilled chicken and creamy spicy dressing',
    culturalNote: 'Street Food Energy',
  },
  {
    id: 'story-04',
    number: '04',
    title: 'Charcoal Grilled Fish & Yam',
    editorialCategory: 'THE EVENING GRILL',
    description:
      'Tender grilled fish seasoned with bold pepper flavours, paired with golden fried yam. An experience inspired by Nigeria\'s evening grill culture.',
    imageUrl:
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT5ixPuRiuuwn_wCm-rbGXWTSUAqjk37TYmBCh-Te7tosPq6ndpcUABM_V_&s=10',
    imageAlt: 'Charcoal-grilled spiced fish served with golden yam and hot pepper sauce',
    culturalNote: 'Night Grill Favourite',
  },
];

// Vendor Types supported across Ijebu Ode & Ijagun
export const VENDOR_TYPES = [
  { id: 'restaurant', name: 'Restaurant', description: 'Established sit-down & takeout dining venues' },
  { id: 'bukka', name: 'Bukka / Local Kitchen', description: 'Traditional Yoruba bukka & local delicacy experts' },
  { id: 'street-food', name: 'Street-Food Seller', description: 'Freshly prepared evening grills, boli, akara & fast fries' },
  { id: 'online-vendor', name: 'Online Food Vendor', description: 'Delivery-first kitchen brands & pre-order lunch chefs' },
  { id: 'independent-kitchen', name: 'Independent Kitchen', description: 'Home-based certified cooks & specialty kitchens' },
  { id: 'private-chef', name: 'Private Chef', description: 'Catering specialists & customized personal culinary services' },
  { id: 'bakery', name: 'Bakery & Pastries', description: 'Fresh loaves, pastries, cakes & afternoon confectionery' },
  { id: 'grill-business', name: 'Grill & BBQ Business', description: 'Asun, fish barbeque, suya and night meat grills' },
  { id: 'other', name: 'Other Food Business', description: 'Juice bars, beverage hubs and specialty food suppliers' },
] as const;

export interface FoodDiscoverySuggestion {
  id: string;
  label: string;
  query: string;
  categorySlug: MainCategorySlug;
  tier: 'everyday' | 'ijebu-classic';
  aliases: string[];
}

/**
 * Single source of truth for homepage search suggestions ("What are you craving?")
 * and their category relationships. Starts with everyday Nigerian staples eaten daily
 * across Ijebu Ode and Ijagun, alongside traditional Ijebu favourites.
 */
export const FOOD_DISCOVERY_SUGGESTIONS: FoodDiscoverySuggestion[] = [
  {
    id: 'sug-jollof-rice',
    label: 'Jollof Rice',
    query: 'Jollof Rice',
    categorySlug: 'rice-one-pot-meals',
    tier: 'everyday',
    aliases: ['jollof', 'party jollof', 'smoky jollof'],
  },
  {
    id: 'sug-white-rice-stew',
    label: 'White Rice & Stew',
    query: 'White Rice',
    categorySlug: 'rice-one-pot-meals',
    tier: 'everyday',
    aliases: ['white rice', 'white rice & stew', 'rice and stew'],
  },
  {
    id: 'sug-fried-rice',
    label: 'Fried Rice',
    query: 'Fried Rice',
    categorySlug: 'rice-one-pot-meals',
    tier: 'everyday',
    aliases: ['fried rice'],
  },
  {
    id: 'sug-ofada-rice',
    label: 'Ofada Rice',
    query: 'Ofada Rice',
    categorySlug: 'rice-one-pot-meals',
    tier: 'everyday',
    aliases: ['ofada', 'ayamase', 'designer stew'],
  },
  {
    id: 'sug-beans-plantain',
    label: 'Beans & Plantain',
    query: 'Beans',
    categorySlug: 'rice-one-pot-meals',
    tier: 'everyday',
    aliases: ['beans', 'beans & plantain', 'ewa', 'ewa agoyin', 'dodo'],
  },
  {
    id: 'sug-rice-and-beans',
    label: 'Rice and Beans',
    query: 'Rice and Beans',
    categorySlug: 'rice-one-pot-meals',
    tier: 'everyday',
    aliases: ['rice and beans', 'rice & beans', 'jollof and beans'],
  },
  {
    id: 'sug-bread-egg',
    label: 'Bread & Egg',
    query: 'Bread',
    categorySlug: 'breakfast-brunch',
    tier: 'everyday',
    aliases: ['bread', 'bread & egg', 'bread and egg', 'agege bread'],
  },
  {
    id: 'sug-noodles',
    label: 'Noodles',
    query: 'Noodles',
    categorySlug: 'street-food-quick-bites',
    tier: 'everyday',
    aliases: ['noodles', 'indomie', 'stir fry noodles'],
  },
  {
    id: 'sug-spaghetti',
    label: 'Spaghetti',
    query: 'Spaghetti',
    categorySlug: 'rice-one-pot-meals',
    tier: 'everyday',
    aliases: ['spaghetti', 'jollof spaghetti', 'pasta', 'spag'],
  },
  {
    id: 'sug-yam-egg',
    label: 'Yam & Egg',
    query: 'Yam & Egg',
    categorySlug: 'breakfast-brunch',
    tier: 'everyday',
    aliases: ['yam & egg', 'yam and egg', 'fried yam', 'boiled yam', 'egg sauce'],
  },
  {
    id: 'sug-meat-pie',
    label: 'Meat Pie',
    query: 'Meat Pie',
    categorySlug: 'bakery-sweet-treats',
    tier: 'everyday',
    aliases: ['meat pie', 'meatpie', 'meat pies'],
  },
  {
    id: 'sug-sausage-roll',
    label: 'Sausage Roll',
    query: 'Sausage Roll',
    categorySlug: 'bakery-sweet-treats',
    tier: 'everyday',
    aliases: ['sausage roll', 'sausage rolls', 'gala'],
  },
  {
    id: 'sug-moi-moi',
    label: 'Moi Moi',
    query: 'Moi Moi',
    categorySlug: 'breakfast-brunch',
    tier: 'everyday',
    aliases: ['moi moi', 'moimoi', 'moin moin', 'bean pudding'],
  },
  {
    id: 'sug-akara',
    label: 'Akara',
    query: 'Akara',
    categorySlug: 'street-food-quick-bites',
    tier: 'everyday',
    aliases: ['akara', 'bean cake', 'ogi & akara'],
  },
  {
    id: 'sug-shawarma',
    label: 'Shawarma',
    query: 'Shawarma',
    categorySlug: 'shawarma-burgers-fast-food',
    tier: 'everyday',
    aliases: ['shawarma', 'sharwarma', 'shwarma'],
  },
  {
    id: 'sug-amala-ewedu',
    label: 'Amala & Ewedu',
    query: 'Amala',
    categorySlug: 'swallow-soups',
    tier: 'everyday',
    aliases: ['amala', 'amala & ewedu', 'ewedu', 'gbegiri', 'abula'],
  },
  {
    id: 'sug-ikokore',
    label: 'Ikokore',
    query: 'Ikokore',
    categorySlug: 'ijebu-classics',
    tier: 'ijebu-classic',
    aliases: ['ikokore', 'ifokore', 'water yam', 'wateryam'],
  },
  {
    id: 'sug-ebiripo',
    label: 'Ebiripo',
    query: 'Ebiripo',
    categorySlug: 'ijebu-classics',
    tier: 'ijebu-classic',
    aliases: ['ebiripo', 'cocoyam'],
  },
  {
    id: 'sug-ojojo',
    label: 'Ojojo',
    query: 'Ojojo',
    categorySlug: 'ijebu-classics',
    tier: 'ijebu-classic',
    aliases: ['ojojo', 'water yam fritters'],
  },
  {
    id: 'sug-ijebu-garri',
    label: 'Ijebu Garri',
    query: 'Ijebu Garri',
    categorySlug: 'ijebu-classics',
    tier: 'ijebu-classic',
    aliases: ['ijebu garri', 'garri', 'gari', 'ijebu gari'],
  },
];

export const formatNaira = (amount: number): string => {
  return `₦${amount.toLocaleString('en-NG')}`;
};
