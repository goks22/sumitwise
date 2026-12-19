import React, { useState, useEffect } from 'react';
import { ArrowRight, ClipboardList, FileCheck2, FileSignature, KeyRound, MessageSquare, ShieldCheck, UploadCloud } from 'lucide-react';
import { Link, usePageMeta } from '../lib/router';
import { FIRM } from '../lib/site';
import { CLIENT_PORTAL_URL } from '../config';
import PortalApp from '../components/PortalApp';
import { PageHero } from '../components/ui';

const requestAccessHref =
  `mailto:${FIRM.email}?subject=${encodeURIComponent('Client Portal access request')}` +
  `&body=${encodeURIComponent('Hello,\n\nPlease set up my Client Portal access.\n\nName:\nTax year:\nPhone:\n\n(Please do not include your SSN or attach tax documents to this email.)\n')}`;

interface Option {
  icon: React.FC<{ className?: string; strokeWidth?: number; 'aria-hidden'?: boolean }>;
  title: string;
  text: string;
  action: { label: string; to?: string; href?: string };
  soon?: boolean;
}

const OPTIONS: Option[] = [
  { icon: UploadCloud, title: 'Upload documents', text: 'Sign in and upload tax, bookkeeping and payroll documents straight into your private folder.', action: { label: 'Sign in to upload', to: '/portal#sign-in' } },
  { icon: FileCheck2, title: 'Access completed tax returns', text: 'Download your draft for review and your final return once we share them.', action: { label: 'Sign in to view', to: '/portal#sign-in' } },
  { icon: ClipboardList, title: 'Your organizer', text: 'Tax, bookkeeping and payroll documents we share with you, organized by year and quarter. We email you when something new arrives.', action: { label: 'Sign in to view', to: '/portal#sign-in' } },
  { icon: FileSignature, title: 'Engagement letters', text: 'Review your engagement letter and sign it electronically, then download a signed copy.', action: { label: 'Sign in to sign', to: '/portal#sign-in' } },
  { icon: MessageSquare, title: 'Contact the firm', text: 'Questions about your return or the portal? We’re glad to help.', action: { label: 'Contact us', to: '/contact' } },
];

const PortalPage: React.FC = () => {
  usePageMeta(
    'Client Portal | SumitWise Accounting and Consulting LLC',
    'Sign in to the SumitWise Client Portal to upload documents securely, track your return, sign your engagement letter and download completed returns and reports.'
  );
  const [signedIn, setSignedIn] = useState(false);
  // The marketing hero is hidden once signed in, so start the dashboard at the top of the page.
  useEffect(() => {
    if (signedIn) window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [signedIn]);
  const portalLive = CLIENT_PORTAL_URL.trim() !== '';

  return (
    <>
      {!signedIn && (
        <PageHero
          eyebrow="Client Portal"
          title="Your secure client portal"
          intro="Share documents, follow your return's progress and download completed returns, all behind a sign-in protected by a one-time code."
        />
      )}

      {!signedIn && (
        <section className="bg-ivory py-14" aria-label="Portal options">
          <div className="container-site">
          <ul className="grid gap-px overflow-hidden rounded-md border border-line bg-line sm:grid-cols-2 lg:grid-cols-5">
            {OPTIONS.map((o) => (
              <li key={o.title} className="flex flex-col bg-white p-6">
                <div className="flex items-start justify-between gap-3">
                  <o.icon className="h-7 w-7 text-gold-dark" strokeWidth={1.4} aria-hidden={true} />
                  {o.soon && (
                    <span className="rounded-sm bg-gold-soft px-2 py-0.5 text-[0.7rem] font-semibold uppercase tracking-wider text-gold-dark">
                      Coming soon
                    </span>
                  )}
                </div>
                <h2 className="mt-5 font-serif text-lg leading-snug text-navy">{o.title}</h2>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{o.text}</p>
                {o.action.to ? (
                  <Link to={o.action.to} className="link-arrow mt-5">
                    {o.action.label} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                ) : (
                  <a href={o.action.href} className="link-arrow mt-5">
                    {o.action.label} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
              </li>
            ))}
          </ul>
          </div>
        </section>
      )}

      <section
        id="sign-in"
        className={signedIn ? 'bg-ivory pb-16 pt-8 md:pb-20 md:pt-10' : 'section bg-white'}
        aria-label={signedIn ? 'Client portal' : 'Portal sign-in'}
      >
        <div className="container-site max-w-4xl">
          {portalLive ? (
            <PortalApp requestAccessHref={requestAccessHref} onSignedInChange={setSignedIn} />
          ) : (
            <div className="card mx-auto max-w-lg p-10 text-center">
              <h2 className="heading-md">The portal is being set up</h2>
              <p className="mt-3 text-muted">Please contact us and we&rsquo;ll arrange secure document sharing.</p>
              <a href={requestAccessHref} className="btn-navy mt-6">Contact us</a>
            </div>
          )}
        </div>
      </section>

      {!signedIn && (
        <section className="border-t border-line bg-ivory py-14" aria-labelledby="security-title">
          <div className="container-site grid gap-10 md:grid-cols-[1fr_2fr]">
            <div>
              <ShieldCheck className="h-8 w-8 text-gold-dark" strokeWidth={1.3} aria-hidden="true" />
              <h2 id="security-title" className="heading-md mt-4">How we protect your information</h2>
            </div>
            <ul className="grid gap-6 sm:grid-cols-2">
              {[
                { icon: KeyRound, t: 'Sign-in with a one-time code', d: 'Codes expire after 10 minutes and work once. Sessions end after an hour of inactivity.' },
                { icon: ShieldCheck, t: 'Private folders', d: 'Uploads go straight into your own folder, which only our team can access. The website itself doesn’t store your files.' },
                { icon: MessageSquare, t: 'No documents by email', d: 'Please don’t email tax documents or your Social Security number. Use the portal instead.' },
                { icon: FileSignature, t: 'Questions about a message?', d: `If a message claiming to be from us seems unusual, call ${FIRM.phone} before responding.` },
              ].map((x) => (
                <li key={x.t}>
                  <h3 className="flex items-center gap-2 font-sans text-sm font-semibold text-navy">
                    <x.icon className="h-4 w-4 text-gold-dark" aria-hidden="true" /> {x.t}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{x.d}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
};

export default PortalPage;
