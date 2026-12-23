import type { LocationArea } from '../../types';

export interface LocalHubFaqItem {
  question: string;
  answer: string;
}

export const LOCAL_HUB_FAQS: Record<LocationArea, LocalHubFaqItem[]> = {
  'ijebu-ode': [
    {
      question: 'How does food ordering in Ijebu Ode work on CHOP?',
      answer:
        'Browse approved local restaurants, bukkas, bakeries, and grill spots serving Ijebu Ode, view clear Naira menu prices, and place an order for customer pickup or vendor-arranged delivery.',
    },
    {
      question: 'Can I order food for someone in Ijebu Ode from Lagos or abroad?',
      answer:
        'Yes. You do not have to be physically in Ijebu Ode to place an order on CHOP, as long as the recipient delivery address or pickup location is within our supported service areas in Ijebu Ode or Ijagun.',
    },
    {
      question: 'Who handles food delivery in Ijebu Ode?',
      answer:
        'Verified food businesses configure their own delivery availability, supported areas, and fees, or offer direct customer pickup. CHOP clearly shows each kitchen’s fulfilment option before checkout.',
    },
  ],
  ijagun: [
    {
      question: 'Can TASUED students and residents order food near Ijagun on CHOP?',
      answer:
        'Yes. CHOP connects students, hostels, staff quarters, and residents in Ijagun with verified food vendors offering quick bites, everyday rice dishes, shawarma, grills, and traditional meals.',
    },
    {
      question: 'Can parents or friends outside Ogun State order food for someone in Ijagun?',
      answer:
        'Yes. Family or friends in Lagos, Abuja, or outside Nigeria can select meals from Ijagun kitchens or delivering Ijebu Ode vendors and set the recipient hostel, street, and landmark inside Ijagun.',
    },
    {
      question: 'Are pickup options available near TASUED campus?',
      answer:
        'Each approved vendor lists whether they support customer pickup, vendor delivery, or both, along with pickup instructions and opening hours before you confirm your order.',
    },
  ],
};
