import React from 'react';
import { Building2, Compass, Home, MessagesSquare, ShieldCheck, Users } from 'lucide-react';
import { usePageMeta } from '../lib/router';
import { CtaBand, PageHero, Reveal } from '../components/ui';

const VALUES = [
  { icon: Compass, title: 'Proactive, not reactive', text: 'We plan ahead with you during the year instead of only reporting what already happened.' },
  { icon: MessagesSquare, title: 'Plain-language advice', text: 'We explain your options clearly so you can make confident decisions.' },
  { icon: ShieldCheck, title: 'Care with your information', text: 'Your documents are shared through a secure portal and handled by our own team.' },
];

const CLIENTS = [
  { icon: Home, title: 'Individuals and families', text: 'Annual returns, planning, and help with life changes such as a new home, a new job or a move abroad.' },
  { icon: Users, title: 'Entrepreneurs and the self-employed', text: 'Business income, estimated taxes, and the bookkeeping that keeps it all organized.' },
  { icon: Building2, title: 'Growing businesses', text: 'Business returns, payroll, monthly accounting and CFO-level guidance as you scale.' },
];

const AboutPage: React.FC = () => {
  usePageMeta(
    'About Us | SumitWise Accounting and Consulting LLC',
    'SumitWise Accounting and Consulting LLC provides tax, accounting and advisory services with a proactive, personal approach.'
  );

  return (
    <>
      <PageHero
        eyebrow="About Us"
        title="A partner for your financial decisions, all year long"
        intro="SumitWise Accounting and Consulting LLC helps individuals and business owners make smarter financial decisions through careful tax, accounting and advisory work."
      />

      <section className="section bg-white">
        <div className="container-site grid gap-12 lg:grid-cols-[1.3fr_1fr] lg:gap-20">
          <div className="space-y-6 text-lg leading-relaxed text-charcoal">
            <p className="eyebrow">Our Story</p>
            <h2 className="heading-lg">Built on a simple mission</h2>
            <p>
              SumitWise began with a simple mission: to provide high-quality tax and accounting services that help
              individuals and business owners make smarter financial decisions.
            </p>
            <p>
              We believe your accountant should be more than a once-a-year tax filer. We are your partner all year, from
              tax planning and bookkeeping to payroll and CFO guidance. In an ever-changing tax environment, we stay
              ahead of the curve so you don&rsquo;t have to.
            </p>
            <p>
              Our clients range from families with straightforward returns to business owners and individuals with
              income or assets abroad. Whatever the situation, you get the same careful work and the same personal
              attention.
            </p>
          </div>
          <aside className="self-start border-l-2 border-gold bg-ivory p-8">
            <p className="eyebrow">At a glance</p>
            <dl className="mt-6 space-y-5">
              <div>
                <dt className="text-sm text-muted">Experience</dt>
                <dd className="font-serif text-xl text-navy">Over 20 years combined</dd>
              </div>
              <div>
                <dt className="text-sm text-muted">Based in</dt>
                <dd className="font-serif text-xl text-navy">Ashburn, Virginia</dd>
              </div>
              <div>
                <dt className="text-sm text-muted">Pricing</dt>
                <dd className="font-serif text-xl text-navy">Flat fees, quoted up front</dd>
              </div>
            </dl>
          </aside>
        </div>
      </section>

      <section className="section bg-ivory">
        <div className="container-site">
          <p className="eyebrow">Our Approach</p>
          <h2 className="heading-lg mt-3 max-w-2xl">How we work with you</h2>
          <ul className="mt-12 grid gap-10 md:grid-cols-3">
            {VALUES.map((v) => (
              <Reveal as="li" key={v.title} className="border-t border-gold/50 pt-6">
                <v.icon className="h-6 w-6 text-gold-dark" strokeWidth={1.4} aria-hidden="true" />
                <h3 className="mt-4 font-sans text-base font-semibold text-navy">{v.title}</h3>
                <p className="mt-2 leading-relaxed text-muted">{v.text}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container-site">
          <p className="eyebrow">Who We Serve</p>
          <h2 className="heading-lg mt-3 max-w-2xl">Clients at every stage</h2>
          <ul className="mt-12 grid gap-6 md:grid-cols-3">
            {CLIENTS.map((c) => (
              <li key={c.title} className="card p-8">
                <c.icon className="icon-line" strokeWidth={1.4} aria-hidden="true" />
                <h3 className="mt-5 font-serif text-xl text-navy">{c.title}</h3>
                <p className="mt-3 leading-relaxed text-muted">{c.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CtaBand />
    </>
  );
};

export default AboutPage;
