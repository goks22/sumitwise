import React from 'react';
import { Clock, Lock, Mail, MapPin, Phone } from 'lucide-react';
import { Link, usePageMeta } from '../lib/router';
import { FIRM } from '../lib/site';
import ContactForm from '../components/ContactForm';
import { PageHero } from '../components/ui';

const ContactPage: React.FC = () => {
  usePageMeta(
    'Contact Us | SumitWise Accounting and Consulting LLC',
    'Contact SumitWise Accounting and Consulting LLC in Ashburn, Virginia to schedule a consultation.'
  );

  return (
    <>
      <PageHero
        eyebrow="Contact Us"
        title="Schedule a consultation"
        intro="Tell us a little about your situation. We'll get back to you promptly to arrange a time to talk."
      />
      <section className="section bg-ivory">
        <div className="container-site grid gap-10 lg:grid-cols-[1fr_1.7fr]">
          <div className="space-y-6">
            <div className="card p-8">
              <h2 className="font-sans text-xs font-semibold uppercase tracking-eyebrow text-navy">Office</h2>
              <ul className="mt-5 space-y-4 text-charcoal">
                <li className="flex gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-gold-dark" strokeWidth={1.5} aria-hidden="true" />
                  <span>{FIRM.location}<br /><span className="text-sm text-muted">{FIRM.locationNote}</span></span>
                </li>
                <li className="flex gap-3">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-gold-dark" strokeWidth={1.5} aria-hidden="true" />
                  <a href={FIRM.phoneHref} className="hover:text-gold-dark">{FIRM.phone}</a>
                </li>
                <li className="flex gap-3">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-gold-dark" strokeWidth={1.5} aria-hidden="true" />
                  <a href={`mailto:${FIRM.email}`} className="hover:text-gold-dark">{FIRM.email}</a>
                </li>
              </ul>
            </div>
            <div className="card p-8">
              <h2 className="flex items-center gap-2 font-sans text-xs font-semibold uppercase tracking-eyebrow text-navy">
                <Clock className="h-4 w-4 text-gold-dark" aria-hidden="true" /> Business hours
              </h2>
              <dl className="mt-5 space-y-3 text-sm">
                {FIRM.hours.map((h) => (
                  <div key={h.days} className="flex justify-between gap-4 border-b border-line pb-3 last:border-0 last:pb-0">
                    <dt className="text-muted">{h.days}</dt>
                    <dd className="font-medium text-charcoal">{h.time}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="border-l-2 border-gold bg-white p-6 text-sm leading-relaxed text-charcoal">
              Existing client? Share documents securely through the{' '}
              <Link to="/portal" className="inline-flex items-center gap-1 font-semibold text-navy underline underline-offset-4">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" /> Client Portal
              </Link>
              .
            </div>
          </div>
          <ContactForm />
        </div>
      </section>
    </>
  );
};

export default ContactPage;
