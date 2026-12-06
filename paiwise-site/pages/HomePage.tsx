import React from 'react';
import {
  ArrowRight,
  CalendarCheck,
  ClipboardCheck,
  Cpu,
  FileSearch,
  Handshake,
  Lock,
  MessagesSquare,
  Scale,
  ShieldCheck,
  UploadCloud,
  UserRound,
} from 'lucide-react';
import { Link, usePageMeta } from '../lib/router';
import { FAQS, HERO_IMAGE, SERVICES } from '../lib/site';
import { CtaBand, Reveal, SectionHeading } from '../components/ui';
import FaqList from '../components/FaqList';

const PILLARS = [
  { icon: Scale, title: 'Professional Expertise', text: 'Careful, technically sound work on every return and engagement.' },
  { icon: UserRound, title: 'Personalized Service', text: 'You work with people who know your situation, year after year.' },
  { icon: ShieldCheck, title: 'Data Confidentiality', text: 'Documents are shared through a secure, sign-in-protected portal.' },
];

const WHY = [
  { icon: Scale, title: 'Technical expertise', text: 'Individual, business and international tax handled with care and attention to detail.' },
  { icon: UserRound, title: 'Personalized client service', text: 'Advice shaped around your goals, not a one-size-fits-all checklist.' },
  { icon: MessagesSquare, title: 'Transparent communication', text: 'Clear explanations, flat fees quoted up front and updates at every step.' },
  { icon: Cpu, title: 'Technology-enabled processes', text: 'A secure client portal for documents, progress tracking and e-signature.' },
  { icon: ShieldCheck, title: 'Confidentiality and security', text: 'Sign-in-protected document sharing; we never ask for documents by email.' },
  { icon: Handshake, title: 'Long-term relationships', text: 'Year-round support and planning, not just a once-a-year filing.' },
];

const STEPS = [
  { icon: CalendarCheck, title: 'Schedule a consultation', text: 'Tell us about your situation and we’ll recommend the right services and quote a flat fee.' },
  { icon: UploadCloud, title: 'Submit documents securely', text: 'Upload your documents through the client portal, signed in with a one-time code.' },
  { icon: FileSearch, title: 'Preparation and review', text: 'We prepare your return or financials and review everything carefully before sharing a draft.' },
  { icon: ClipboardCheck, title: 'Approval, filing and support', text: 'You approve and e-sign, we file, and we stay available for questions all year.' },
];

const HomePage: React.FC = () => {
  usePageMeta(
    'SumitWise Accounting and Consulting LLC | Tax, Accounting & Advisory',
    'Tax preparation and planning, international tax, FBAR and FATCA reporting, bookkeeping, payroll and CFO services for individuals, families and growing businesses.'
  );

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy text-white">
        <div aria-hidden="true" className="absolute inset-0 opacity-[0.06] bg-[linear-gradient(90deg,#fff_1px,transparent_1px),linear-gradient(#fff_1px,transparent_1px)] bg-[size:72px_72px]" />
        <div className="container-site relative grid items-center gap-12 py-20 md:py-24 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
          <div>
            <p className="eyebrow-on-dark">Tax &middot; Accounting &middot; Advisory</p>
            <h1 className="mt-5 font-serif text-4xl leading-[1.12] text-white md:text-5xl lg:text-[3.35rem]">
              Expertise you can trust.
              <span className="block text-gold">Clarity you can count on.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/75">
              Professional tax, accounting and advisory solutions designed for individuals, families, entrepreneurs and
              growing businesses.
            </p>
            <div className="mt-9 flex flex-wrap gap-4">
              <Link to="/contact" className="btn-gold px-7 py-3.5">
                Schedule a Consultation <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link to="/portal" className="btn-outline-light px-7 py-3.5">
                <Lock className="h-4 w-4" aria-hidden="true" /> Access Client Portal
              </Link>
            </div>
          </div>

          <div className="relative">
            <div aria-hidden="true" className="absolute -bottom-4 -right-4 hidden h-full w-full border border-gold/40 lg:block" />
            <div className="relative aspect-[4/3] overflow-hidden rounded-sm bg-slateblue">
              <img
                src={HERO_IMAGE.src}
                alt={HERO_IMAGE.alt}
                className="h-full w-full object-cover"
                width={1400}
                height={1050}
                fetchPriority="high"
              />
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-navy/35 to-transparent" />
            </div>
          </div>
        </div>
      </section>

      {/* Pillars */}
      <section aria-label="What sets us apart" className="border-b border-line bg-ivory">
        <ul className="container-site grid gap-8 py-10 md:grid-cols-3">
          {PILLARS.map((p) => (
            <li key={p.title} className="flex items-start gap-4">
              <p.icon className="icon-line mt-0.5 shrink-0" strokeWidth={1.4} aria-hidden="true" />
              <div>
                <h2 className="font-sans text-base font-semibold text-navy">{p.title}</h2>
                <p className="mt-1 text-sm leading-relaxed text-muted">{p.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Services */}
      <section className="section bg-white">
        <div className="container-site">
          <SectionHeading
            eyebrow="Our Services"
            title="Comprehensive support for every stage"
            intro="From annual tax returns to monthly books and strategic advice, one team that understands your whole financial picture."
          />
          <ul className="grid gap-px overflow-hidden rounded-md border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {SERVICES.map((s) => (
              <Reveal as="li" key={s.id} className="group flex flex-col bg-white p-8 transition-colors hover:bg-ivory">
                <s.icon className="icon-line" strokeWidth={1.4} aria-hidden="true" />
                <h3 className="mt-6 font-serif text-xl leading-snug text-navy">{s.title}</h3>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{s.short}</p>
                <Link to={`/services#${s.id}`} className="link-arrow mt-6" aria-label={`Learn more about ${s.title}`}>
                  Learn more <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </Link>
              </Reveal>
            ))}
            <li className="flex flex-col justify-between bg-navy p-8 text-white">
              <div>
                <p className="eyebrow-on-dark">Not sure where to start?</p>
                <p className="mt-4 font-serif text-xl leading-snug text-white">We&rsquo;ll recommend the right mix of services for you.</p>
              </div>
              <Link to="/contact" className="btn-gold mt-8 self-start">
                Schedule a Consultation
              </Link>
            </li>
          </ul>
        </div>
      </section>

      {/* Why choose */}
      <section className="section bg-ivory">
        <div className="container-site grid gap-12 lg:grid-cols-[0.9fr_1.6fr] lg:gap-20">
          <div>
            <p className="eyebrow">Why SumitWise</p>
            <h2 className="heading-lg mt-3">A boutique firm built on trust and clarity</h2>
            <p className="mt-5 leading-relaxed text-muted">
              We combine technical knowledge with the personal attention of a small firm, and we explain your options
              in plain language so you can make confident decisions.
            </p>
            <Link to="/about" className="link-arrow mt-8">
              About our firm <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <ul className="grid gap-x-10 gap-y-10 sm:grid-cols-2">
            {WHY.map((w) => (
              <Reveal as="li" key={w.title} className="border-t border-gold/50 pt-6">
                <w.icon className="h-6 w-6 text-gold-dark" strokeWidth={1.4} aria-hidden="true" />
                <h3 className="mt-4 font-sans text-base font-semibold text-navy">{w.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{w.text}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* Process */}
      <section className="section bg-white">
        <div className="container-site">
          <SectionHeading
            eyebrow="How It Works"
            title="A clear, four-step process"
            intro="Simple for you, thorough on our side, with your documents handled securely throughout."
            align="center"
          />
          <ol className="relative grid gap-10 md:grid-cols-4 md:gap-6 md:before:absolute md:before:left-7 md:before:right-7 md:before:top-7 md:before:h-px md:before:bg-line md:before:content-['']">
            {STEPS.map((s, i) => (
              <li key={s.title} className="relative flex gap-5 md:block">
                <span className="relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-gold bg-white">
                  <s.icon className="h-6 w-6 text-gold-dark" strokeWidth={1.4} aria-hidden="true" />
                </span>
                <div className="md:mt-6">
                  <p className="text-xs font-semibold uppercase tracking-eyebrow text-muted">Step {i + 1}</p>
                  <h3 className="mt-1.5 font-serif text-lg text-navy">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* FAQ preview */}
      <section className="section bg-ivory">
        <div className="container-site grid gap-12 lg:grid-cols-[0.9fr_1.6fr] lg:gap-20">
          <div>
            <p className="eyebrow">FAQs</p>
            <h2 className="heading-lg mt-3">Questions clients often ask</h2>
            <p className="mt-5 leading-relaxed text-muted">Quick answers about working with us. Don&rsquo;t see yours? Just ask.</p>
            <Link to="/faq" className="link-arrow mt-8">
              See all FAQs <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <FaqList items={FAQS.slice(0, 4)} />
        </div>
      </section>

      <CtaBand />
    </>
  );
};

export default HomePage;
