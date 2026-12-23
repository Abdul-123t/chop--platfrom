import type { LocationArea } from '../../types';

export type HubArea = Extract<LocationArea, 'ijebu-ode' | 'ijagun'>;

export interface HubEditorial {
  eyebrow: string;
  h1: string;
  intro: string;
  contextHeading: string;
  contextBody: string[];
  remoteTitle: string;
  remoteBody: string;
  popularHighlightTitle: string;
  popularHighlightBody: string;
  crossLinkLabel: string;
  crossHub: HubArea;
}

export const HUB_EDITORIAL: Record<HubArea, HubEditorial> = {
  'ijebu-ode': {
    eyebrow: 'Ijebu Ode Food Marketplace',
    h1: 'Discover and order food in Ijebu Ode.',
    intro:
      'Explore local restaurants, traditional bukkas, bakeries, peppered grills, and everyday kitchens across Ijebu Ode, from Folagbade and Ita-Osu to Bonojo, New Road, Molipa, and Oke-Aje.',
    contextHeading: 'Built around everyday dining in Ijebu Ode',
    contextBody: [
      'Whether you are looking for a quick plate of rice and stew during work, meat pie and bread for the morning, or a pot of authentic Ijebu Ikokore or Ebiripo for home, CHOP brings menus and clear ₦ prices together in one place.',
      'Verified kitchens choose whether to offer vendor-arranged delivery across Ijebu Ode neighbourhoods or direct customer pickup at their storefront.',
    ],
    remoteTitle: 'Order food for family or loved ones in Ijebu Ode',
    remoteBody:
      'Living in Lagos, Abuja, or outside Nigeria? You can browse Ijebu Ode food businesses on CHOP and place an order for parents, relatives, or colleagues as long as the recipient address or pickup point is inside Ijebu Ode.',
    popularHighlightTitle: 'From Ijebu classics to daily staples',
    popularHighlightBody:
      'Browse Ijebu favourites alongside everyday meals like Jollof Rice, Fried Rice, White Rice & Stew, Beans & Plantain, Amala & Ewedu, Shawarma, and Charcoal Asun.',
    crossLinkLabel: 'Explore Food Ordering in Ijagun (Near TASUED)',
    crossHub: 'ijagun',
  },
  ijagun: {
    eyebrow: 'Ijagun & TASUED Community Marketplace',
    h1: 'Order food in Ijagun & around TASUED.',
    intro:
      'Find food near Tai Solarin University of Education (TASUED), student hostels, staff quarters, and Ijagun roads. Browse real menus with transparent ₦ pricing and clear pickup or vendor delivery options.',
    contextHeading: 'Designed for campus schedules and Ijagun neighbourhoods',
    contextBody: [
      'Instead of calling round or guessing what is ready between lectures and evening study, students and residents in Ijagun can check open kitchens, see what is in stock, and order meals or snacks quickly.',
      'Food businesses serving Ijagun, as well as approved Ijebu Ode kitchens that explicitly deliver into Ijagun, set their own delivery areas, fees, and campus-gate pickup instructions.',
    ],
    remoteTitle: 'Send a meal to a student or friend in Ijagun',
    remoteBody:
      'Parents, siblings, and friends outside Ogun State can use CHOP to order food for someone in Ijagun. Simply select an eligible vendor and enter the recipient’s Ijagun hostel, lodge, or landmark.',
    popularHighlightTitle: 'Quick bites, full plates, and late-afternoon grills',
    popularHighlightBody:
      'Explore Noodles, Bread & Egg, Moi Moi, Akara, Shawarma, Jollof Rice, Swallow & Soups, and small chops as verified Ijagun food spots come onboard.',
    crossLinkLabel: 'Explore Food Ordering in Ijebu Ode',
    crossHub: 'ijebu-ode',
  },
};
