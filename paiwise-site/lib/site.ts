// Single source of truth for business details and site content.
// Edit text here and every page that uses it updates.

import {
  BookOpen,
  Briefcase,
  FileText,
  Globe2,
  Landmark,
  LineChart,
  Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export const FIRM = {
  name: 'SumitWise Accounting and Consulting LLC',
  shortName: 'SumitWise',
  phone: '(571) 604-8919',
  phoneHref: 'tel:+15716048919',
  email: 'contact@sumitwise.com',
  location: 'Ashburn, Virginia',
  locationNote: 'By appointment only',
  hours: [
    { days: 'Monday – Friday', time: '9:00 AM – 6:00 PM' },
    { days: 'Saturday (tax season)', time: '10:00 AM – 4:00 PM' },
    { days: 'Sunday', time: 'Closed' },
  ],
};

export interface Service {
  id: string;
  title: string;
  short: string;
  summary: string;
  includes: string[];
  icon: LucideIcon;
}

export const SERVICES: Service[] = [
  {
    id: 'individual-tax',
    title: 'Individual Tax Preparation & Planning',
    short: 'Accurate federal and state returns, with planning through the year.',
    summary:
      'We prepare your federal and state returns carefully, look for every credit and deduction you qualify for, and explain the results in plain language. Planning conversations during the year help you avoid surprises in April.',
    includes: [
      'Wages, investment, rental and retirement income',
      'Self-employment and side-business income',
      'Credits and deductions review',
      'Estimated tax payments',
      'Year-end planning check-in',
    ],
    icon: FileText,
  },
  {
    id: 'business-tax',
    title: 'Business Tax Preparation & Planning',
    short: 'Business returns prepared correctly and on time, with owner-focused planning.',
    summary:
      'We prepare returns for sole proprietors, LLCs, partnerships and corporations, and connect business decisions to the owner’s personal tax picture, from entity structure to owner compensation.',
    includes: [
      'Sole proprietor, LLC, partnership and S corporation returns',
      'C corporation returns',
      'Owner pay and entity structure planning',
      'Quarterly estimates and deadline tracking',
      'Depreciation and deduction strategy',
    ],
    icon: Briefcase,
  },
  {
    id: 'international-tax',
    title: 'International Tax & Compliance',
    short: 'U.S. tax filing for people and businesses with income or ties abroad.',
    summary:
      'If you earn income abroad, hold assets overseas or have moved to or from the United States, your U.S. filing involves extra rules. We help you report correctly and take advantage of the relief available to you.',
    includes: [
      'Returns with foreign-source income',
      'Foreign tax credit and foreign earned income exclusion',
      'Residency and dual-status considerations',
      'Coordination with your foreign reporting',
    ],
    icon: Globe2,
  },
  {
    id: 'fbar-fatca',
    title: 'FBAR & FATCA Reporting',
    short: 'Reporting of foreign bank accounts and financial assets.',
    summary:
      'U.S. persons whose foreign financial accounts total more than $10,000 at any point in the year generally must file an FBAR (FinCEN Form 114). Many taxpayers with larger foreign holdings must also file Form 8938 under FATCA. We determine what applies to you and prepare the filings.',
    includes: [
      'FBAR (FinCEN Form 114) preparation and filing',
      'Form 8938 (FATCA) with your tax return',
      'Review of which accounts and assets must be reported',
      'Help catching up on missed prior-year filings',
    ],
    icon: Landmark,
  },
  {
    id: 'bookkeeping',
    title: 'Accounting & Bookkeeping',
    short: 'Clean, current books you can rely on every month.',
    summary:
      'We keep your books up to date so you always know where your business stands, and your records are ready for lenders, decisions and tax time.',
    includes: [
      'Monthly transaction categorization',
      'Bank and credit card reconciliations',
      'Monthly profit & loss and balance sheet',
      'Catch-up and clean-up bookkeeping',
    ],
    icon: BookOpen,
  },
  {
    id: 'payroll',
    title: 'Payroll & Compliance',
    short: 'Your team paid correctly and on time, with filings handled.',
    summary:
      'We run payroll for employees and contractors and take care of the payroll tax filings that come with it, so you can focus on your business.',
    includes: [
      'Employee and contractor payments',
      'Payroll tax deposits and quarterly filings',
      'Year-end W-2s and 1099-NECs',
      'New hire and payroll setup',
    ],
    icon: Users,
  },
  {
    id: 'cfo-services',
    title: 'CFO & Advisory Services',
    short: 'Part-time financial leadership for growing businesses.',
    summary:
      'Gain the perspective of a chief financial officer without the cost of a full-time hire. We turn your numbers into a plan and meet with you regularly to keep it on track.',
    includes: [
      'Budgeting and forecasting',
      'Cash flow planning',
      'Monthly results and KPI reviews',
      'Pricing and profitability analysis',
      'Lender- and investor-ready financials',
    ],
    icon: LineChart,
  },
];

export interface Faq {
  q: string;
  a: string;
}

export const FAQS: Faq[] = [
  {
    q: 'Where is the work on my taxes and books done?',
    a: 'In the United States. Every tax return, bookkeeping file, payroll run and advisory engagement is prepared, reviewed and managed by our own team here in the U.S. We don’t outsource client work overseas.',
  },
  {
    q: 'How do I send you my documents securely?',
    a: 'Through our Client Portal. Sign in with your email address and a one-time code (no password to remember), then upload your files directly into your private folder. Please don’t email tax documents or your Social Security number.',
  },
  {
    q: 'How will I know where my return stands?',
    a: 'Sign in to the Client Portal at any time to see your progress, from documents received to final copy. We also email you at each key step, such as when your draft is ready for review and when your return is filed.',
  },
  {
    q: 'How do I sign my tax return?',
    a: 'After you review and approve your draft, we send IRS Form 8879 for your electronic signature. You’ll answer a few identity verification questions first, an IRS requirement that protects you. We e-file as soon as it’s signed.',
  },
  {
    q: 'Do I need to report my foreign bank accounts?',
    a: 'Generally, yes, if you are a U.S. person and the combined value of your foreign financial accounts exceeded $10,000 at any time during the year. That report is the FBAR (FinCEN Form 114), filed separately from your tax return. Larger foreign holdings may also require Form 8938 with your return. We can review your situation and handle both.',
  },
  {
    q: 'How do you charge for your services?',
    a: 'We quote a flat fee up front, once we understand what you need, so there are no surprise bills.',
  },
  {
    q: 'Can you help my business outside of tax season?',
    a: 'Yes. Bookkeeping, payroll and CFO services run all year, and we keep tax planning in mind along the way, so filing time is simpler and there are fewer surprises.',
  },
];

// Hero photograph: free to use under the Unsplash License.
// "Modern building interior with skylights and glass walls" by Jason Larman.
export const HERO_IMAGE = {
  src: 'https://images.unsplash.com/photo-1753241515120-d6e6a8db218a?fm=jpg&q=70&w=1400&auto=format&fit=crop',
  alt: 'Bright modern building interior with skylights and glass walls',
  credit: 'Photo: Jason Larman on Unsplash',
  creditUrl: 'https://unsplash.com/photos/modern-building-interior-with-skylights-and-glass-walls-qHJBsvwNAbE',
};
