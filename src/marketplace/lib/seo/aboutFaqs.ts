export interface AboutEntityQuestion {
  question: string;
  answer: string;
}

export const ABOUT_ENTITY_SUMMARY =
  'CHOP is a food discovery and ordering platform serving Ijebu Ode and Ijagun, Ogun State, Nigeria. It connects customers with local restaurants, bukas, cafés and independent food vendors, helping people discover food, explore menus and order while giving local food businesses an online platform to reach more customers.';

export const ABOUT_ENTITY_QUESTIONS: AboutEntityQuestion[] = [
  {
    question: 'What is CHOP?',
    answer:
      'CHOP is a food discovery and ordering platform operated by NAMACO TECHNOLOGY NIGERIA LIMITED. It connects customers with local restaurants, bukas, cafés and independent food vendors through one digital marketplace.',
  },
  {
    question: 'How does CHOP work?',
    answer:
      'Customers browse participating food businesses, explore menus and prices, and place orders for direct customer pickup or vendor-arranged delivery where participating vendors are available.',
  },
  {
    question: 'Where does CHOP operate?',
    answer:
      'CHOP currently serves Ijebu Ode and Ijagun in Ogun State, Nigeria. Customers can place orders from anywhere, provided the recipient delivery address or pickup location is within Ijebu Ode or Ijagun.',
  },
  {
    question: 'What types of food businesses can join?',
    answer:
      'Restaurants, bukas, cafés, independent food vendors, home kitchens, grills, shawarma spots, bakeries and snack businesses operating within CHOP’s supported service areas can apply to join.',
  },
  {
    question: 'Who can use CHOP?',
    answer:
      'Anyone looking to discover food, compare menus or order meals in Ijebu Ode and Ijagun can use CHOP — including residents, students around TASUED, and family or friends ordering from outside Ogun State for someone locally.',
  },
  {
    question: 'How does CHOP help local food businesses?',
    answer:
      'CHOP gives food businesses a structured digital storefront to showcase their menus, reach more customers online, manage orders more clearly and grow their visibility without building a separate app.',
  },
];
