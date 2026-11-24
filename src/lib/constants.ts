import { DiscoveryCollection, FoodCategory, LocationArea } from '../types';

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
    tagline: 'From smoky party jollof to richly seasoned rice dishes and everyday favourites.',
    iconName: 'Flame',
    popularItems: ['Party Jollof', 'Ofada Rice', 'Fried Rice', 'Coconut Rice', 'Native Rice'],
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
    tagline: 'Everyday street-food favourites for quick, satisfying cravings.',
    iconName: 'Sparkles',
    popularItems: ['Akara', 'Boli', 'Roasted Corn', 'Dundun', 'Fried Yam'],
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
    tagline: 'Freshly baked favourites, pastries and something sweet.',
    iconName: 'Cookie',
    popularItems: ['Meat Pies', 'Sausage Rolls', 'Doughnuts', 'Cakes', 'Bread'],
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

export const formatNaira = (amount: number): string => {
  return `₦${amount.toLocaleString('en-NG')}`;
};
