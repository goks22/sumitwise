import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { Link, usePageMeta } from '../lib/router';
import { SERVICES } from '../lib/site';
import { CtaBand, PageHero } from '../components/ui';

const ServicesPage: React.FC = () => {
  usePageMeta(
    'Services | SumitWise Accounting and Consulting LLC',
    'Individual and business tax preparation and planning, international tax, FBAR and FATCA reporting, bookkeeping, payroll and CFO services.'
  );

  return (
    <>
      <PageHero
        eyebrow="Services"
        title="Tax, accounting and advisory services"
        intro="Choose a single service or combine them. Either way, one team that understands your whole financial picture."
      >
        <nav aria-label="Services on this page" className="mt-10">
          <ul className="flex flex-wrap gap-2">
            {SERVICES.map((s) => (
              <li key={s.id}>
                <Link
                  to={`/services#${s.id}`}
                  className="inline-block rounded-sm border border-white/25 px-3.5 py-1.5 text-sm text-white/85 hover:border-gold hover:text-gold"
                >
                  {s.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </PageHero>

      {SERVICES.map((s, i) => (
        <section key={s.id} id={s.id} className={`section ${i % 2 === 0 ? 'bg-white' : 'bg-ivory'}`} aria-labelledby={`${s.id}-title`}>
          <div className="container-site grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-20">
            <div>
              <s.icon className="h-8 w-8 text-gold-dark" strokeWidth={1.3} aria-hidden="true" />
              <h2 id={`${s.id}-title`} className="heading-lg mt-5">{s.title}</h2>
              <p className="mt-5 text-lg leading-relaxed text-charcoal">{s.summary}</p>
              <Link to="/contact" className="link-arrow mt-8">
                Ask about this service <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className={`self-start border-t-2 border-gold p-8 ${i % 2 === 0 ? 'bg-ivory' : 'bg-white'}`}>
              <h3 className="font-sans text-xs font-semibold uppercase tracking-eyebrow text-navy">What&rsquo;s included</h3>
              <ul className="mt-5 space-y-3.5">
                {s.includes.map((item) => (
                  <li key={item} className="flex gap-3 text-charcoal">
                    <Check className="mt-1 h-4 w-4 shrink-0 text-gold-dark" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      ))}

      <CtaBand title="Not sure which services you need?" text="Tell us about your situation and we’ll recommend the right mix, with a flat fee quoted up front." />
    </>
  );
};

export default ServicesPage;
