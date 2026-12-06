import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, Lock, Menu, X } from 'lucide-react';
import { Link, useRouter } from '../lib/router';
import { SERVICES } from '../lib/site';
import { Logo } from './ui';

const NAV = [
  { label: 'Home', to: '/' },
  { label: 'About Us', to: '/about' },
  { label: 'Services', to: '/services', mega: true },
  { label: 'Resources', to: '/resources' },
  { label: 'FAQs', to: '/faq' },
  { label: 'Contact Us', to: '/contact' },
];

const isActive = (path: string, to: string) =>
  to === '/' ? path === '/' : path === to || (to === '/resources' && path === '/tax-estimator');

const Header: React.FC = () => {
  const { path } = useRouter();
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileServices, setMobileServices] = useState(false);
  const megaRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const hoverOpenedAt = useRef(0);

  // Close menus when the page changes.
  useEffect(() => {
    setMegaOpen(false);
    setMobileOpen(false);
  }, [path]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setMegaOpen(false); setMobileOpen(false); }
    };
    const onClick = (e: MouseEvent) => {
      if (megaRef.current && !megaRef.current.contains(e.target as Node)) setMegaOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('mousedown', onClick); };
  }, []);

  const openMega = () => {
    window.clearTimeout(closeTimer.current);
    if (!megaOpen) hoverOpenedAt.current = Date.now();
    setMegaOpen(true);
  };
  // A click right after hovering open should keep the menu open, not close it.
  const toggleMega = () => {
    if (Date.now() - hoverOpenedAt.current < 600) { setMegaOpen(true); return; }
    setMegaOpen((o) => !o);
  };
  const closeMegaSoon = () => { closeTimer.current = window.setTimeout(() => setMegaOpen(false), 150); };

  const navLink = (active: boolean) =>
    `relative py-2 text-[0.9rem] font-medium transition-colors ${
      active ? 'text-white after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:bg-gold' : 'text-white/80 hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-50 bg-navy/[0.98] text-white shadow-[0_1px_0_rgba(255,255,255,0.06)] backdrop-blur">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:bg-gold focus:px-4 focus:py-2 focus:text-navy">
        Skip to content
      </a>
      <div className="container-site flex h-20 items-center justify-between gap-6">
        <Link to="/" aria-label="SumitWise Accounting and Consulting, home" className="shrink-0">
          <Logo />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-6 lg:flex xl:gap-8">
          {NAV.map((item) =>
            item.mega ? (
              <div key={item.to} ref={megaRef} className="relative" onMouseEnter={openMega} onMouseLeave={closeMegaSoon}>
                <button
                  type="button"
                  aria-expanded={megaOpen}
                  aria-controls="services-menu"
                  onClick={toggleMega}
                  className={`${navLink(isActive(path, item.to))} inline-flex items-center gap-1`}
                >
                  {item.label}
                  <ChevronDown className={`h-4 w-4 transition-transform ${megaOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
                </button>
                <div
                  id="services-menu"
                  hidden={!megaOpen}
                  className="absolute left-1/2 top-full w-[46rem] -translate-x-1/2 pt-4"
                >
                  <div className="rounded-md border border-line bg-white p-6 text-charcoal shadow-xl">
                    <ul className="grid grid-cols-2 gap-x-6 gap-y-1">
                      {SERVICES.map((s) => (
                        <li key={s.id}>
                          <Link
                            to={`/services#${s.id}`}
                            className="group flex gap-3 rounded-sm p-3 hover:bg-ivory focus:bg-ivory"
                          >
                            <s.icon className="mt-0.5 h-5 w-5 shrink-0 text-gold-dark" strokeWidth={1.5} aria-hidden="true" />
                            <span>
                              <span className="block text-sm font-semibold text-navy">{s.title}</span>
                              <span className="mt-0.5 block text-xs leading-relaxed text-muted">{s.short}</span>
                            </span>
                          </Link>
                        </li>
                      ))}
                      <li className="flex items-center p-3">
                        <Link to="/services" className="link-arrow">
                          All services <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            ) : (
              <Link key={item.to} to={item.to} className={navLink(isActive(path, item.to))} aria-current={isActive(path, item.to) ? 'page' : undefined}>
                {item.label}
              </Link>
            )
          )}
          <Link to="/portal" className="btn-gold ml-2 px-5 py-2.5" aria-current={path === '/portal' ? 'page' : undefined}>
            <Lock className="h-4 w-4" aria-hidden="true" /> Client Portal
          </Link>
        </nav>

        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-sm text-white lg:hidden"
          aria-expanded={mobileOpen}
          aria-controls="mobile-menu"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          onClick={() => setMobileOpen((o) => !o)}
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {mobileOpen && (
        <nav id="mobile-menu" aria-label="Mobile" className="max-h-[calc(100vh-5rem)] overflow-y-auto border-t border-white/10 bg-navy lg:hidden">
          <ul className="container-site py-4">
            {NAV.map((item) =>
              item.mega ? (
                <li key={item.to} className="border-b border-white/10">
                  <button
                    type="button"
                    aria-expanded={mobileServices}
                    onClick={() => setMobileServices((o) => !o)}
                    className="flex w-full items-center justify-between py-3.5 text-left font-medium text-white"
                  >
                    Services
                    <ChevronDown className={`h-5 w-5 transition-transform ${mobileServices ? 'rotate-180' : ''}`} aria-hidden="true" />
                  </button>
                  {mobileServices && (
                    <ul className="pb-3 pl-3">
                      {SERVICES.map((s) => (
                        <li key={s.id}>
                          <Link to={`/services#${s.id}`} className="block py-2 text-sm text-white/80 hover:text-gold">
                            {s.title}
                          </Link>
                        </li>
                      ))}
                      <li>
                        <Link to="/services" className="block py-2 text-sm font-semibold text-gold">All services</Link>
                      </li>
                    </ul>
                  )}
                </li>
              ) : (
                <li key={item.to} className="border-b border-white/10">
                  <Link
                    to={item.to}
                    className={`block py-3.5 font-medium ${isActive(path, item.to) ? 'text-gold' : 'text-white'}`}
                    aria-current={isActive(path, item.to) ? 'page' : undefined}
                  >
                    {item.label}
                  </Link>
                </li>
              )
            )}
            <li className="pt-5">
              <Link to="/portal" className="btn-gold w-full py-3.5">
                <Lock className="h-4 w-4" aria-hidden="true" /> Client Portal
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
};

export default Header;
