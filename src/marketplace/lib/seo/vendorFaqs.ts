export interface VendorFaqItem {
  question: string;
  answer: string;
}

export const VENDOR_FAQS: VendorFaqItem[] = [
  {
    question: 'How can restaurants join CHOP?',
    answer:
      'Submit an application on the For Vendors page with your business details, location within Ijebu Ode or Ijagun, and contact information. Applications are reviewed before approval and storefront setup.',
  },
  {
    question: 'Who can become a CHOP vendor?',
    answer:
      'Restaurants, bukas, cafés, independent food vendors, home kitchens, grills, shawarma spots, bakeries and snack businesses operating within Ijebu Ode or Ijagun, Ogun State can apply. Not every application is automatically approved.',
  },
  {
    question: 'What happens after a vendor submits an application?',
    answer:
      'CHOP reviews each application and verifies business details. You can check your application status on the For Vendors page using your phone number. Approved businesses receive a setup link to activate their vendor account.',
  },
  {
    question: 'How do approved vendors manage their storefronts and orders?',
    answer:
      'Approved vendors sign in to the CHOP Vendor Portal to manage menu items and prices, upload photos, set opening hours, configure pickup or vendor-arranged delivery options, and track incoming orders.',
  },
];
