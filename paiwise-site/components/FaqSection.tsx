import React from 'react';
import { ChevronDown, MapPin } from 'lucide-react';

interface Faq {
  q: string;
  a: string;
}

export const FAQS: Faq[] = [
  {
    q: 'Where is the work on my taxes and books done?',
    a: 'In the United States. Every tax return, bookkeeping file, payroll run and CFO engagement is prepared, reviewed and managed by our own team here in the U.S. We don’t outsource client work overseas.',
  },
  {
    q: 'How do I send you my documents securely?',
    a: 'Through our Client Portal. Sign in with your email and a one-time code (no password to remember), then upload your files straight into your private folder. Please don’t email tax documents or your Social Security number.',
  },
  {
    q: 'How will I know where my return stands?',
    a: 'Sign in to the Client Portal at any time to see your progress, from documents received to final copy. We also email you at each key step, such as when your draft is ready for review and when your return is filed.',
  },
  {
    q: 'How do I sign my tax return?',
    a: 'After you review and approve your draft, we send IRS Form 8879 for your electronic signature. You’ll answer a few identity verification questions first, which is an IRS requirement that protects you. We e-file as soon as it’s signed.',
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

interface FaqSectionProps {
  compact?: boolean;
}

const FaqSection: React.FC<FaqSectionProps> = ({ compact }) => (
  <section className={compact ? 'py-20 bg-slate-50' : 'py-16 bg-slate-50'}>
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
      {compact && (
        <div className="text-center mb-10">
          <h2 className="text-base text-accent-600 font-semibold tracking-wide uppercase">Questions &amp; Answers</h2>
          <p className="mt-2 text-3xl font-extrabold tracking-tight text-gray-900">Frequently Asked Questions</p>
        </div>
      )}

      <div className="flex items-start gap-3 rounded-xl border border-brand-100 bg-brand-50 px-5 py-4 mb-8 text-brand-900">
        <MapPin className="h-5 w-5 mt-0.5 shrink-0 text-brand-700" />
        <p className="text-sm md:text-base">
          <span className="font-semibold">All client work is done in the United States</span> by our own team. We
          don&rsquo;t outsource your taxes, books or payroll overseas.
        </p>
      </div>

      <div className="space-y-3">
        {FAQS.map((item, i) => (
          <details
            key={item.q}
            className="group rounded-xl border border-gray-200 bg-white shadow-sm open:shadow-md transition"
            open={i === 0}
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 font-semibold text-gray-900 [&::-webkit-details-marker]:hidden">
              {item.q}
              <ChevronDown className="h-5 w-5 shrink-0 text-gray-400 transition-transform group-open:rotate-180" />
            </summary>
            <p className="px-6 pb-5 -mt-1 text-gray-600 leading-relaxed">{item.a}</p>
          </details>
        ))}
      </div>
    </div>
  </section>
);

export default FaqSection;
