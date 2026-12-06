// Small reusable building blocks shared across pages.

import React, { useEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from '../lib/router';

export const Logo: React.FC<{ onDark?: boolean; className?: string }> = ({ onDark = true, className = '' }) => (
  <span className={`inline-flex flex-col leading-none ${className}`}>
    <span className={`font-serif text-[1.65rem] font-semibold tracking-tight ${onDark ? 'text-white' : 'text-navy'}`}>
      Sumit<span className="text-gold">Wise</span>
    </span>
    <span
      className={`mt-1.5 text-[0.62rem] font-medium uppercase tracking-[0.22em] ${onDark ? 'text-white/60' : 'text-muted'}`}
    >
      Accounting &amp; Consulting
    </span>
  </span>
);

export const Reveal: React.FC<{ children: React.ReactNode; className?: string; as?: 'div' | 'section' | 'li' }> = ({
  children,
  className = '',
  as = 'div',
}) => {
  const ref = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) { el.classList.add('is-visible'); return; }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); } }),
      { rootMargin: '0px 0px -8% 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const Tag = as as any;
  return <Tag ref={ref} className={`reveal ${className}`}>{children}</Tag>;
};

export const SectionHeading: React.FC<{
  eyebrow?: string;
  title: string;
  intro?: string;
  align?: 'left' | 'center';
  onDark?: boolean;
}> = ({ eyebrow, title, intro, align = 'left', onDark }) => (
  <div className={`${align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'} mb-12`}>
    {eyebrow && <p className={onDark ? 'eyebrow-on-dark' : 'eyebrow'}>{eyebrow}</p>}
    <h2 className={`heading-lg mt-3 ${onDark ? 'text-white' : ''}`}>{title}</h2>
    {intro && <p className={`mt-4 text-lg leading-relaxed ${onDark ? 'text-white/75' : 'text-muted'}`}>{intro}</p>}
  </div>
);

export const PageHero: React.FC<{ eyebrow: string; title: string; intro?: string; children?: React.ReactNode }> = ({
  eyebrow,
  title,
  intro,
  children,
}) => (
  <section className="relative overflow-hidden bg-navy text-white">
    <div aria-hidden="true" className="absolute inset-0 opacity-[0.07] bg-[linear-gradient(90deg,#fff_1px,transparent_1px),linear-gradient(#fff_1px,transparent_1px)] bg-[size:72px_72px]" />
    <div className="container-site relative py-16 md:py-20">
      <p className="eyebrow-on-dark">{eyebrow}</p>
      <h1 className="heading-xl mt-4 max-w-3xl text-white">{title}</h1>
      {intro && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/75">{intro}</p>}
      {children}
    </div>
    <div aria-hidden="true" className="h-px w-full bg-gradient-to-r from-transparent via-gold/60 to-transparent" />
  </section>
);

export const CtaBand: React.FC<{ title?: string; text?: string }> = ({
  title = 'Let’s talk about your situation',
  text = 'Schedule a consultation and we’ll recommend the right mix of tax, accounting and advisory support.',
}) => (
  <section className="bg-ivory">
    <div className="container-site py-16">
      <div className="flex flex-col gap-8 border-l-2 border-gold pl-6 md:flex-row md:items-center md:justify-between md:pl-10">
        <div className="max-w-2xl">
          <h2 className="heading-md md:text-3xl">{title}</h2>
          <p className="mt-3 text-muted">{text}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/contact" className="btn-navy">
            Schedule a Consultation <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link to="/portal" className="btn-outline-dark">Client Portal</Link>
        </div>
      </div>
    </div>
  </section>
);
