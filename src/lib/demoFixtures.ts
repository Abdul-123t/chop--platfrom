import { MenuItem, Order, Vendor } from '../types';

/**
 * Isolated pre-launch Demonstration Preview fixtures for CHOP founders & testers.
 * STRICT GUARDRAILS:
 * - Never loaded into live approvedVendors, menuItems, orders, or localStorage by default.
 * - Activated ONLY in explicit Demonstration Preview mode (?preview=demo or founder preview toggle).
 * - Uses verified culinary image URLs from curated constants where exact match exists, else undefined.
 */
export const DEMO_PREVIEW_VENDORS: Vendor[] = [
  {
    id: 'demo_vendor_ijebu_bukka',
    applicationId: 'demo_app_1',
    businessName: 'Iya Folake Traditional Pot (Sample Kitchen)',
    slug: 'iya-folake-traditional-pot-sample',
    vendorType: 'Traditional Bukka',
    description:
      'Sample demonstration profile showing how an authentic Ijebu Classics & Swallow kitchen presents Ikokore, Amala & Ewedu, Ofada Rice, and Ijebu Garri on CHOP.',
    locationArea: 'ijebu-ode',
    address: '14 Folagbade Road, Ijebu Ode (Demo Address)',
    landmark: 'Near Ita-Osu Market, Ijebu Ode',
    phone: '08000000001',
    email: 'demo-bukka@chop.ng',
    isVerified: true,
    isActivated: true,
    isOpen: true,
    isPaused: false,
    openingHours: '9:00 AM – 8:30 PM',
    preparationMinutes: 25,
    deliveryAvailable: true,
    pickupAvailable: true,
    deliveryAreas: ['ijebu-ode', 'ijagun'],
    vendorDeliveryFee: 600,
    deliveryConditions: 'Vendor dispatches within central Ijebu Ode and Ijagun between 10 AM and 7 PM.',
    pickupInstructions: 'Sample counter collection instruction — ready in 20–30 minutes.',
    rating: 0,
    reviewsCount: 0,
    createdAt: '2026-12-01T09:00:00.000Z',
  },
  {
    id: 'demo_vendor_ijagun_grill',
    applicationId: 'demo_app_2',
    businessName: 'TASUED Flame & Grill Spot (Sample Kitchen)',
    slug: 'tasued-flame-grill-spot-sample',
    vendorType: 'Grills, Rice & Shawarma',
    description:
      'Sample demonstration profile tailored to Ijagun & TASUED students: Smoky Jollof, Peppered Asun, Loaded Shawarma, and chilled Zobo.',
    locationArea: 'ijagun',
    address: 'Ijagun Main Gate Junction, Ijagun (Demo Address)',
    landmark: 'Opposite TASUED Second Gate, Ijagun',
    phone: '08000000002',
    email: 'demo-grill@chop.ng',
    isVerified: true,
    isActivated: true,
    isOpen: true,
    isPaused: false,
    openingHours: '11:00 AM – 10:00 PM',
    preparationMinutes: 20,
    deliveryAvailable: false,
    pickupAvailable: true,
    deliveryAreas: [],
    pickupInstructions: 'Pickup-only demo vendor near TASUED gate — zero delivery fee.',
    rating: 0,
    reviewsCount: 0,
    createdAt: '2026-12-01T11:00:00.000Z',
  },
];

export const DEMO_PREVIEW_MENU_ITEMS: MenuItem[] = [
  {
    id: 'demo_menu_ikokore',
    vendorId: 'demo_vendor_ijebu_bukka',
    categorySlug: 'ijebu-classics',
    name: 'Ijebu Ikokore & Smoked Fish (Sample)',
    description:
      'Authentic grated water yam pottage simmered in palm oil with smoked panla, dry fish, and ponmo.',
    price: 2500,
    preparationMinutes: 25,
    foodType: 'Water Yam Pottage',
    servingInfo: '1 hearty bowl',
    secondaryTags: ['ifokore', 'traditional', 'ijebu'],
    options: [
      {
        id: 'opt_protein_iko',
        name: 'Add Extra Protein',
        isRequired: false,
        maxSelections: 2,
        choices: [
          { id: 'c_iko_fish', name: 'Extra Smoked Fish', priceDelta: 900 },
          { id: 'c_iko_beef', name: 'Assorted Beef', priceDelta: 800 },
        ],
      },
    ],
    isAvailable: true,
    imageUrl: undefined,
    imageAlt: 'Traditional Ijebu Ikokore water yam pottage (Demo item)',
  },
  {
    id: 'demo_menu_abula',
    vendorId: 'demo_vendor_ijebu_bukka',
    categorySlug: 'swallow-soups',
    name: 'Amala, Ewedu & Gbegiri Combo (Sample)',
    description:
      'Fluffy dark yam-flour amala served hot with abula (ewedu & gbegiri) and richly seasoned buka stew.',
    price: 2200,
    preparationMinutes: 20,
    foodType: 'Swallow & Soup',
    servingInfo: '2 wraps + soup + beef',
    secondaryTags: ['abula', 'buka', 'amala'],
    options: [
      {
        id: 'opt_wrap',
        name: 'Extra Swallow',
        isRequired: false,
        maxSelections: 1,
        choices: [
          { id: 'c_wrap_1', name: '1 Extra Wrap', priceDelta: 400 },
          { id: 'c_wrap_2', name: '2 Extra Wraps', priceDelta: 800 },
        ],
      },
    ],
    isAvailable: true,
    imageUrl:
      'https://lh3.googleusercontent.com/ci/AL18g_Q8qIndtz99QAmYkg-WNgg4EutxdzLMXaDgr2DCfL5tmxBtP4DHGwti71vBE2ELwLfgpTZOcA=s1200',
    imageAlt: 'Smooth swallow paired with richly prepared Nigerian soup (Demo item)',
  },
  {
    id: 'demo_menu_ofada',
    vendorId: 'demo_vendor_ijebu_bukka',
    categorySlug: 'rice-one-pot-meals',
    name: 'Ofada Rice & Ayamase Green Pepper Sauce (Sample)',
    description:
      'Locally sourced Ogun unpolished rice served with smoky green ayamase stew, boiled egg, and ponmo.',
    price: 3000,
    preparationMinutes: 20,
    foodType: 'Local Rice',
    servingInfo: '1 full plate',
    secondaryTags: ['ofada', 'designer stew', 'dodo'],
    options: [
      {
        id: 'opt_ofada_extras',
        name: 'Extras',
        isRequired: false,
        maxSelections: 2,
        choices: [
          { id: 'c_ofada_dodo', name: 'Fried Plantain (Dodo)', priceDelta: 500 },
          { id: 'c_ofada_egg', name: 'Extra Boiled Egg', priceDelta: 300 },
        ],
      },
    ],
    isAvailable: true,
    imageUrl: 'https://kikifoodies.com/wp-content/uploads/2026/02/ET5B8180-7.jpg',
    imageAlt: 'Nigerian rice dish with peppered sauce (Demo item)',
  },
  {
    id: 'demo_menu_garri_pack',
    vendorId: 'demo_vendor_ijebu_bukka',
    categorySlug: 'ijebu-classics',
    collectionSlugs: ['meals-made-for-sharing'],
    name: 'Ijebu Garri, Groundnuts & Fried Fish Box (Sample)',
    description:
      'Crispy, sour-tangy authentic Ijebu garri packaged cleanly with roasted groundnuts, sugar/honey sachet, and fried croaker fish.',
    price: 2800,
    preparationMinutes: 15,
    foodType: 'Ijebu Staple',
    servingInfo: 'Serves 2',
    secondaryTags: ['gari', 'ijebu garri', 'quick meal'],
    options: [],
    isAvailable: true,
    imageUrl: undefined,
    imageAlt: 'Ijebu Garri with groundnuts and fried fish (Demo item)',
  },
  {
    id: 'demo_menu_shawarma',
    vendorId: 'demo_vendor_ijagun_grill',
    categorySlug: 'shawarma-burgers-fast-food',
    name: 'Loaded Double-Sausage Chicken Shawarma (Sample)',
    description:
      'Char-grilled spiced chicken strips rolled with fresh slaw, creamy garlic sauce, and two jumbo beef sausages.',
    price: 3500,
    preparationMinutes: 15,
    foodType: 'Shawarma Wrap',
    servingInfo: 'Full wrap',
    secondaryTags: ['sharwarma', 'wrap', 'fast food'],
    options: [
      {
        id: 'opt_spice',
        name: 'Spice Preference',
        isRequired: true,
        maxSelections: 1,
        choices: [
          { id: 'c_spice_mild', name: 'Mild Pepper', priceDelta: 0 },
          { id: 'c_spice_hot', name: 'Hot Ijebu Pepper', priceDelta: 0 },
        ],
      },
    ],
    isAvailable: true,
    imageUrl:
      'https://kikifoodies.com/wp-content/uploads/2025/06/D20FA594-9EDC-4D79-AC45-38221B9E5A98-683x1024.jpeg',
    imageAlt: 'Toasted double sausage chicken shawarma wrap (Demo item)',
  },
  {
    id: 'demo_menu_asun',
    vendorId: 'demo_vendor_ijagun_grill',
    categorySlug: 'grills-asun-bbq',
    collectionSlugs: ['meals-made-for-sharing'],
    name: 'Smoky Peppered Goat Asun Tray (Sample)',
    description:
      'Flame-roasted tender goat meat tossed in habanero, red bell peppers, and onions. Great for sharing.',
    price: 5500,
    preparationMinutes: 25,
    foodType: 'Grill & BBQ',
    servingInfo: 'Serves 2–3',
    secondaryTags: ['suya', 'peppered', 'grill'],
    options: [],
    isAvailable: true,
    imageUrl:
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT5ixPuRiuuwn_wCm-rbGXWTSUAqjk37TYmBCh-Te7tosPq6ndpcUABM_V_&s=10',
    imageAlt: 'Charcoal-grilled spiced dish with pepper garnish (Demo item)',
  },
  {
    id: 'demo_menu_zobo',
    vendorId: 'demo_vendor_ijagun_grill',
    categorySlug: 'drinks-refreshments',
    name: 'Chilled Spiced Zobo (Pineapple & Ginger) (Sample)',
    description:
      '500ml cold-infused hibiscus drink brewed with fresh pineapple peel, cloves, and ginger.',
    price: 700,
    preparationMinutes: 5,
    foodType: 'Local Drink',
    servingInfo: '500ml bottle',
    secondaryTags: ['hibiscus', 'drink', 'cold'],
    options: [],
    isAvailable: true,
    imageUrl: undefined,
    imageAlt: 'Chilled spiced Nigerian Zobo drink (Demo item)',
  },
];

export const DEMO_PREVIEW_ORDERS: Order[] = [];

export function isDemoVendorId(vendorId: string | null | undefined): boolean {
  return Boolean(vendorId && vendorId.startsWith('demo_vendor_'));
}
