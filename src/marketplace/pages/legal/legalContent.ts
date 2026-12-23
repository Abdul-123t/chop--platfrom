export interface LegalSection {
  heading: string;
  body: string[];
}

export interface LegalDocument {
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
}

export const PRIVACY: LegalDocument = {
  title: 'Privacy Policy',
  updated: '23 December 2026',
  intro:
    'CHOP helps people in Ijebu Ode and Ijagun find local food spots and order from them. This policy explains what information we collect, why we collect it and how we keep it safe.',
  sections: [
    {
      heading: 'What we collect',
      body: [
        'Account details: your name, email address, phone number, username and password. Passwords are stored in a scrambled form that nobody at CHOP can read.',
        'Order details: what you order, from which kitchen, your delivery address or pickup choice, and notes you add for the kitchen.',
        'If you sign in with Google, we receive your name, email address and Google account ID. We never see your Google password.',
        'Vendors also give us business details such as business name, address, menu, opening hours and bank details for payouts.',
      ],
    },
    {
      heading: 'Payments',
      body: [
        'Online payments are handled by Flutterwave. Your card or bank details go straight to Flutterwave and are never stored by CHOP. We only keep the payment reference, amount and status.',
      ],
    },
    {
      heading: 'How we use your information',
      body: [
        'To place your orders and send them to the kitchen you chose.',
        'To let the kitchen contact you about your order, for example on WhatsApp or by phone.',
        'To send you emails about your account and orders, such as order updates, email confirmation and password resets.',
        'To handle support requests, refunds and reviews, and to keep CHOP safe from fraud and abuse.',
        'We only send newsletters if you agreed to receive them, and you can unsubscribe at any time.',
      ],
    },
    {
      heading: 'Who we share it with',
      body: [
        'The kitchen you order from sees your name, phone number, order and delivery address so they can prepare and deliver your food.',
        'Service providers that help us run CHOP: Flutterwave for payments, our email provider for sending emails, Google for sign-in, and our hosting and database providers.',
        'We do not sell your personal information.',
        'We may share information if the law requires it.',
      ],
    },
    {
      heading: 'How long we keep it',
      body: [
        'We keep your account information while your account is open. We keep order and payment records for as long as the law requires for tax and accounting.',
      ],
    },
    {
      heading: 'Your choices',
      body: [
        'You can update your details in your account settings at any time.',
        'You can ask us for a copy of your information, or ask us to delete your account, by contacting CHOP support.',
      ],
    },
    {
      heading: 'Keeping your information safe',
      body: [
        'We use encrypted connections, scrambled passwords, signed sign-in sessions and strict access rules on our database. No system is perfect, so please use a strong password and keep it private.',
      ],
    },
    {
      heading: 'Changes',
      body: ['If we change this policy, we will update the date at the top of this page.'],
    },
  ],
};

export const TERMS: LegalDocument = {
  title: 'Terms of Service',
  updated: '23 December 2026',
  intro:
    'These terms apply when you use CHOP to find food, order from local kitchens or sell your food as a vendor. By using CHOP you agree to them.',
  sections: [
    {
      heading: 'What CHOP is',
      body: [
        'CHOP is a marketplace that connects customers with independent local kitchens and food vendors. Each vendor prepares their own food and is responsible for its quality, safety, hygiene and delivery.',
      ],
    },
    {
      heading: 'Your account',
      body: [
        'Give accurate details and keep your password private. You are responsible for orders placed from your account.',
        'We may pause or close accounts that are used for fraud, abuse or anything that breaks these terms.',
      ],
    },
    {
      heading: 'Orders and prices',
      body: [
        'Prices are set by each vendor and shown in Naira. Your total may include a delivery fee set by the vendor and a CHOP service fee, all shown before you order.',
        'An order is confirmed when the vendor accepts it. Vendors may decline an order, for example when an item is sold out.',
      ],
    },
    {
      heading: 'Payment',
      body: [
        'You can pay on delivery or pay online when available. Online payments are processed by Flutterwave.',
        'For pay on delivery, pay the vendor or rider when you receive your order.',
      ],
    },
    {
      heading: 'Cancellations and refunds',
      body: [
        'You can cancel an order until the vendor accepts it. After that, contact the vendor or CHOP support.',
        'If you paid online and your order is cancelled or declined, we refund the full amount to your original payment method. Refunds can take a few working days to reach you, depending on your bank.',
        'If something is wrong with your order, report it from your order page or the help section within 24 hours and we will look into it with the vendor.',
      ],
    },
    {
      heading: 'Reviews',
      body: [
        'Reviews must be honest and about your own order. We may hide reviews that are abusive, false or unrelated to the order.',
      ],
    },
    {
      heading: 'For vendors',
      body: [
        'Vendors must give accurate business, menu and price information, follow food safety rules and honour orders they accept.',
        'For online payments, CHOP pays vendors the order amount minus the agreed commission to the bank account they provide.',
      ],
    },
    {
      heading: 'Things you must not do',
      body: [
        'Do not misuse CHOP, try to access accounts or data that are not yours, interfere with the service, or place fake orders.',
      ],
    },
    {
      heading: 'Limits of our responsibility',
      body: [
        'We work hard to keep CHOP running well, but we cannot promise it will always be available or error-free. To the extent the law allows, CHOP is not responsible for the food vendors prepare or for losses beyond the amount you paid for the affected order.',
      ],
    },
    {
      heading: 'Governing law',
      body: ['These terms are governed by the laws of the Federal Republic of Nigeria.'],
    },
    {
      heading: 'Changes',
      body: ['We may update these terms. If we do, we will change the date at the top of this page.'],
    },
  ],
};
