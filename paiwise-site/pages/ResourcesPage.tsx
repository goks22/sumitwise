import React from 'react';
import { ArrowRight, Calculator, CalendarDays, Check, ListChecks } from 'lucide-react';
import { Link, usePageMeta } from '../lib/router';
import { CtaBand, PageHero } from '../components/ui';

const CHECKLIST: { group: string; items: string[] }[] = [
  {
    group: 'Personal information',
    items: [
      'Photo ID for you and your spouse (first year with us)',
      'Last year’s tax return (new clients)',
      'Bank account details for refund direct deposit',
    ],
  },
  {
    group: 'Income',
    items: [
      'W-2s from every employer',
      '1099s: interest, dividends, brokerage, retirement and contract work',
      'Business or self-employment income and expenses',
      'Rental property income and expenses',
      'Foreign income statements and foreign account balances',
    ],
  },
  {
    group: 'Deductions and credits',
    items: [
      '1098 mortgage interest and property tax statements',
      '1098-T tuition and 1098-E student loan interest',
      'Childcare expenses and the provider’s tax ID',
      'Charitable donation receipts',
      'Health insurance forms (1095-A if from the Marketplace)',
      'Estimated tax payments made during the year',
    ],
  },
];

const DEADLINES: { date: string; what: string }[] = [
  { date: 'Fri, Jan 15, 2027', what: 'Fourth-quarter 2026 estimated tax payment' },
  { date: 'Mon, Feb 1, 2027', what: 'W-2s and 1099-NECs due to recipients and to the government' },
  { date: 'Mon, Mar 15, 2027', what: 'Partnership (Form 1065) and S corporation (Form 1120-S) returns, or file for an extension' },
  { date: 'Thu, Apr 15, 2027', what: 'Individual returns (Form 1040) and calendar-year C corporation returns, or file for an extension; first-quarter 2027 estimated payment; FBAR due' },
  { date: 'Tue, Jun 15, 2027', what: 'Second-quarter 2027 estimated tax payment' },
  { date: 'Wed, Sep 15, 2027', what: 'Third-quarter 2027 estimated payment; extended partnership and S corporation returns' },
  { date: 'Fri, Oct 15, 2027', what: 'Extended individual and C corporation returns; automatic FBAR extension deadline' },
];

const ResourcesPage: React.FC = () => {
  usePageMeta(
    'Resources | SumitWise Accounting and Consulting LLC',
    'Free tax resources: a tax estimator, a document checklist and key federal tax deadlines for the 2026 tax year.'
  );

  return (
    <>
      <PageHero
        eyebrow="Resources"
        title="Tools and guides for tax season"
        intro="Estimate your federal tax, gather the right documents and keep track of the dates that matter."
      >
        <ul className="mt-10 grid gap-3 sm:grid-cols-3">
          {[
            { to: '/tax-estimator', icon: Calculator, label: 'Tax Estimator' },
            { to: '/resources#checklist', icon: ListChecks, label: 'Document Checklist' },
            { to: '/resources#deadlines', icon: CalendarDays, label: 'Key Tax Deadlines' },
          ].map((r) => (
            <li key={r.label}>
              <Link
                to={r.to}
                className="flex items-center justify-between gap-3 rounded-sm border border-white/20 px-5 py-4 text-white hover:border-gold"
              >
                <span className="flex items-center gap-3 font-medium">
                  <r.icon className="h-5 w-5 text-gold" strokeWidth={1.5} aria-hidden="true" />
                  {r.label}
                </span>
                <ArrowRight className="h-4 w-4 text-white/60" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </PageHero>

      <section className="section bg-white">
        <div className="container-site grid items-center gap-10 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <p className="eyebrow">Tax Estimator</p>
            <h2 className="heading-lg mt-3">Estimate your federal income tax</h2>
            <p className="mt-5 text-lg leading-relaxed text-muted">
              Enter your income, deductions and filing status for a quick projection of your federal tax, effective rate
              and marginal rate. It&rsquo;s a planning tool, not a substitute for a prepared return.
            </p>
          </div>
          <div className="flex lg:justify-end">
            <Link to="/tax-estimator" className="btn-navy px-7 py-3.5">
              Open the Tax Estimator <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section id="checklist" className="section bg-ivory">
        <div className="container-site">
          <p className="eyebrow">Document Checklist</p>
          <h2 className="heading-lg mt-3">What to gather for your return</h2>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">
            Not everything applies to everyone. If you&rsquo;re unsure about a document, upload it through the Client
            Portal and we&rsquo;ll sort it out.
          </p>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {CHECKLIST.map((g) => (
              <div key={g.group} className="card p-8">
                <h3 className="font-serif text-xl text-navy">{g.group}</h3>
                <ul className="mt-5 space-y-3">
                  {g.items.map((item) => (
                    <li key={item} className="flex gap-3 text-sm leading-relaxed text-charcoal">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <Link to="/portal" className="btn-navy mt-10">
            Upload documents in the Client Portal <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section id="deadlines" className="section bg-white">
        <div className="container-site">
          <p className="eyebrow">Key Tax Deadlines</p>
          <h2 className="heading-lg mt-3">Federal deadlines for the 2026 tax year</h2>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">
            Common federal due dates for calendar-year taxpayers. When a date falls on a weekend or legal holiday, it moves
            to the next business day. State deadlines and disaster relief can differ, so check with us for your situation.
          </p>
          <div className="mt-10 overflow-x-auto">
            <table className="w-full min-w-[36rem] border-collapse text-left">
              <caption className="sr-only">Federal tax deadlines for the 2026 tax year</caption>
              <thead>
                <tr className="border-b-2 border-gold">
                  <th scope="col" className="w-56 py-3 pr-6 text-xs font-semibold uppercase tracking-eyebrow text-navy">Date</th>
                  <th scope="col" className="py-3 text-xs font-semibold uppercase tracking-eyebrow text-navy">What&rsquo;s due</th>
                </tr>
              </thead>
              <tbody>
                {DEADLINES.map((d) => (
                  <tr key={d.date} className="border-b border-line">
                    <th scope="row" className="py-4 pr-6 align-top font-serif text-lg font-normal text-navy">{d.date}</th>
                    <td className="py-4 align-top leading-relaxed text-charcoal">{d.what}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
};

export default ResourcesPage;
