import type { MainCategorySlug } from '../types';

const TO_CATEGORY: Record<string, MainCategorySlug | ''> = {
  'local-ijebu-favourites': 'ijebu-classics',
  'rice-one-pot': 'rice-one-pot-meals',
  'swallow-soups': 'swallow-soups',
  'grills-asun-bbq': 'grills-asun-bbq',
  'street-food-quick-bites': 'street-food-quick-bites',
  'shawarma-burgers-fast-food': 'shawarma-burgers-fast-food',
  'breakfast-brunch': 'breakfast-brunch',
  'snacks-bakery': 'small-chops-snacks',
  'drinks-refreshments': 'drinks-refreshments',
  'family-sharing-meals': '',
  'healthy-special-meals': 'fresh-light',
};

const TO_FOOD_TYPE: Record<MainCategorySlug, string> = {
  'ijebu-classics': 'local-ijebu-favourites',
  'rice-one-pot-meals': 'rice-one-pot',
  'swallow-soups': 'swallow-soups',
  'grills-asun-bbq': 'grills-asun-bbq',
  'street-food-quick-bites': 'street-food-quick-bites',
  'shawarma-burgers-fast-food': 'shawarma-burgers-fast-food',
  'breakfast-brunch': 'breakfast-brunch',
  'small-chops-snacks': 'snacks-bakery',
  'bakery-sweet-treats': 'snacks-bakery',
  'drinks-refreshments': 'drinks-refreshments',
  'fresh-light': 'healthy-special-meals',
};

export const SHARING_COLLECTION = 'meals-made-for-sharing';

export function categoryForFoodType(foodType: string | null): MainCategorySlug | '' {
  return foodType ? (TO_CATEGORY[foodType] ?? '') : '';
}

export function collectionsForFoodType(foodType: string | null): string[] {
  return foodType === 'family-sharing-meals' ? [SHARING_COLLECTION] : [];
}

export function foodTypesForPreferences(preferences: MainCategorySlug[]): string[] {
  return [...new Set(preferences.map((slug) => TO_FOOD_TYPE[slug]).filter(Boolean))];
}

export function preferencesForFoodTypes(foodTypes: string[]): MainCategorySlug[] {
  const slugs = new Set<MainCategorySlug>();
  for (const type of foodTypes) {
    const category = TO_CATEGORY[type];
    if (category) slugs.add(category);
    if (type === 'snacks-bakery') slugs.add('bakery-sweet-treats');
  }
  return [...slugs];
}
