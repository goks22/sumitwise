import React from 'react';
import { ArrowRight, BookOpen, Briefcase, Check, FileText, LineChart, Users } from 'lucide-react';

interface ServiceItem {
  title: string;
  tagline: string;
  description: string;
  includes: string[];
  icon: React.FC<{ className?: string }>;
  featured?: boolean;
}

export const SERVICES: ServiceItem[] = [
  {
    title: 'Individual Tax Preparation & Planning',
    tagline: 'For individuals and families',
    description:
      'Accurate federal and state returns, plus planning through the year so April holds no surprises. We look for every credit and deduction you qualify for and explain your return in plain language.',
    includes: [
      'Wages, investments, rental and retirement income',
      'Self-employment and side-business income',
      'Credits and deductions review',
      'Estimated tax payments',
      'Year-end planning check-in',
    ],
    icon: FileText,
    featured: true,
  },
  {
    title: 'Business Tax Preparation & Planning',
    tagline: 'For owners, LLCs and corporations',
    description:
      'Business returns prepared correctly and on time, with planning that connects your business and personal taxes. We help you choose the right structure and keep more of what you earn.',
    includes: [
      'Sole proprietor, LLC, partnership and S corporation returns',
      'C corporation returns',
      'Owner pay and entity structure planning',
      'Quarterly estimates and deadline tracking',
      'Depreciation and deduction strategy',
    ],
    icon: Briefcase,
    featured: true,
  },
  {
    title: 'Bookkeeping',
    tagline: 'Clean books, every month',
    description:
      'Up-to-date books you can rely on for decisions, lenders and tax time. We handle the monthly work so your numbers are always ready.',
    includes: [
      'Monthly transaction categorization',
      'Bank and credit card reconciliations',
      'Monthly profit & loss and balance sheet',
      'Catch-up and clean-up bookkeeping',
    ],
    icon: BookOpen,
  },
  {
    title: 'Payroll',
    tagline: 'Your team paid right, on time',
    description:
      'Reliable payroll for employees and contractors, with the tax filings handled for you, so you can focus on running your business.',
    includes: [
      'Employee and contractor payments',
      'Payroll tax deposits and quarterly filings',
      'Year-end W-2s and 1099-NECs',
      'New hire and payroll setup',
    ],
    icon: Users,
  },
  {
    title: 'CFO Services',
    tagline: 'Financial leadership, part time',
    description:
      'The insight of a chief financial officer without the full-time cost. We turn your numbers into a plan and meet with you regularly to keep it on track.',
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

interface ServicesSectionProps {
  onContact?: () => void;
}

const ServicesSection: React.FC<ServicesSectionProps> = ({ onContact }) => {
  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <h2 className="text-base text-accent-600 font-semibold tracking-wide uppercase">Our Services</h2>
          <p className="mt-2 text-3xl leading-tight font-extrabold tracking-tight text-gray-900 sm:text-4xl">
            Tax, Books, Payroll and CFO Support in One Place
          </p>
          <p className="mt-4 max-w-2xl text-xl text-gray-500 mx-auto">
            Year-round help for individuals and growing businesses, all handled by our team in the United States.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6">
          {SERVICES.map((service) => {
            const Icon = service.icon;
            return (
              <article
                key={service.title}
                className={`flex flex-col rounded-2xl border p-7 transition-shadow duration-300 hover:shadow-lg ${
                  service.featured
                    ? 'lg:col-span-3 bg-brand-900 border-brand-900 text-white'
                    : 'lg:col-span-2 bg-white border-gray-200'
                }`}
              >
                <div className="flex items-center gap-4">
                  <span
                    className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                      service.featured ? 'bg-accent-500 text-white' : 'bg-brand-50 text-brand-700'
                    }`}
                  >
                    <Icon className="h-6 w-6" />
                  </span>
                  <div>
                    <h3 className={`text-lg font-bold leading-snug ${service.featured ? 'text-white' : 'text-gray-900'}`}>
                      {service.title}
                    </h3>
                    <p className={`text-sm font-medium ${service.featured ? 'text-accent-500' : 'text-accent-600'}`}>
                      {service.tagline}
                    </p>
                  </div>
                </div>

                <p className={`mt-5 leading-relaxed ${service.featured ? 'text-gray-200' : 'text-gray-600'}`}>
                  {service.description}
                </p>

                <ul className="mt-5 space-y-2.5">
                  {service.includes.map((item) => (
                    <li key={item} className="flex items-start text-sm">
                      <Check
                        className={`h-4 w-4 mr-2.5 mt-0.5 shrink-0 ${service.featured ? 'text-accent-500' : 'text-green-600'}`}
                      />
                      <span className={service.featured ? 'text-gray-100' : 'text-gray-700'}>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>

        {onContact && (
          <div className="mt-12 text-center">
            <p className="text-gray-600 mb-4">Not sure which service you need? We&rsquo;ll help you figure it out.</p>
            <button
              type="button"
              onClick={onContact}
              className="inline-flex items-center bg-accent-500 hover:bg-accent-600 text-white font-bold py-3.5 px-7 rounded-lg shadow transition"
            >
              Schedule a Consultation
              <ArrowRight className="ml-2 h-5 w-5" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default ServicesSection;
