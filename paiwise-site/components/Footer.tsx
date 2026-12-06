import React from 'react';
import { Lock, Mail, MapPin, Phone } from 'lucide-react';
import { Link } from '../lib/router';
import { FIRM, HERO_IMAGE, SERVICES } from '../lib/site';
import { Logo } from './ui';

const QUICK_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About Us', to: '/about' },
  { label: 'Services', to: '/services' },
  { label: 'Resources', to: '/resources' },
  { label: 'Tax Estimator', to: '/tax-estimator' },
  { label: 'FAQs', to: '/faq' },
  { label: 'Contact Us', to: '/contact' },
];

const Footer: React.FC = () => (
  <footer className="bg-navy text-white/75">
    <div className="container-site grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.3fr_1.3fr]">
      <div>
        <Logo />
        <p className="mt-6 max-w-xs text-sm leading-relaxed">
          Tax, accounting and advisory services for individuals, families, entrepreneurs and growing businesses.
        </p>
        <Link to="/portal" className="btn-gold mt-6 px-5 py-2.5">
          <Lock className="h-4 w-4" aria-hidden="true" /> Client Portal
        </Link>
      </div>

      <nav aria-label="Quick links">
        <h2 className="font-sans text-xs font-semibold uppercase tracking-eyebrow text-gold">Quick Links</h2>
        <ul className="mt-5 space-y-2.5 text-sm">
          {QUICK_LINKS.map((l) => (
            <li key={l.to}><Link to={l.to} className="hover:text-white">{l.label}</Link></li>
          ))}
        </ul>
      </nav>

      <nav aria-label="Services">
        <h2 className="font-sans text-xs font-semibold uppercase tracking-eyebrow text-gold">Services</h2>
        <ul className="mt-5 space-y-2.5 text-sm">
          {SERVICES.map((s) => (
            <li key={s.id}><Link to={`/services#${s.id}`} className="hover:text-white">{s.title}</Link></li>
          ))}
        </ul>
      </nav>

      <div>
        <h2 className="font-sans text-xs font-semibold uppercase tracking-eyebrow text-gold">Contact</h2>
        <ul className="mt-5 space-y-4 text-sm">
          <li className="flex gap-3">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
            <span>{FIRM.location}<br /><span className="text-white/55">{FIRM.locationNote}</span></span>
          </li>
          <li className="flex gap-3">
            <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
            <a href={FIRM.phoneHref} className="hover:text-white">{FIRM.phone}</a>
          </li>
          <li className="flex gap-3">
            <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
            <a href={`mailto:${FIRM.email}`} className="hover:text-white">{FIRM.email}</a>
          </li>
        </ul>
      </div>
    </div>

    <div className="border-t border-white/10">
      <div className="container-site py-8 text-xs leading-relaxed text-white/55">
        <p className="max-w-4xl">
          <span className="font-semibold text-white/75">Disclosure.</span> {FIRM.name} provides tax preparation and
          planning, international tax and foreign asset reporting, bookkeeping, payroll and CFO advisory services.
          Information on this website is general in nature and is not tax, legal or financial advice for your specific
          situation. Please contact us to discuss your circumstances.
        </p>
        <div className="mt-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <p>&copy; {new Date().getFullYear()} {FIRM.name}. All rights reserved.</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            <li><Link to="/privacy" className="hover:text-white">Privacy Policy</Link></li>
            <li><Link to="/terms" className="hover:text-white">Terms of Service</Link></li>
            <li>
              <a href={HERO_IMAGE.creditUrl} className="hover:text-white" target="_blank" rel="noopener noreferrer">
                {HERO_IMAGE.credit}
              </a>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </footer>
);

export default Footer;
