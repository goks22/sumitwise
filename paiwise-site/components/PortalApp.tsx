import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight, BookOpen, Check, CheckCircle2, ClipboardList, Download, FileSignature, FileText, FolderOpen,
  Building2, Landmark, Loader2, Lock, LogOut, Mail, ShieldCheck, UserRound, Users,
} from 'lucide-react';
import PortalOrganizer from './PortalOrganizer';
import PortalUploadBox from './PortalUploadBox';
import ClientInfoForm from './ClientInfoForm';
import EngagementLetter from './EngagementLetter';
import {
  AreaName,
  Dashboard,
  Engagement,
  Organizer,
  portalApi,
  saveDownloadedFile,
  SessionExpiredError,
} from '../services/portalApi';
import { CONTACT_PHONE } from '../config';

// Keeps the sign-in for this browser tab only; closing the tab signs the client out.
const SESSION_KEY = 'sumitwise-portal-session';

type View = 'email' | 'code' | 'dashboard';
type Notice = { kind: 'info' | 'error' | 'success'; text: string } | null;
type Section = 'tax' | 'bookkeeping' | 'payroll';
type TaxTab = 'return' | 'letter' | 'info' | 'docs';

const AREA_COPY: Record<AreaName, { upload: string; uploadHint: string; docsIntro: string }> = {
  Bookkeeping: {
    upload: 'Upload bookkeeping documents',
    uploadHint: 'Bank and credit card statements, receipts, invoices, loan statements and anything else we need for your books.',
    docsIntro: 'Financial statements and reports we share with you, such as profit and loss statements and balance sheets, plus the files you\u2019ve uploaded.',
  },
  Payroll: {
    upload: 'Upload payroll documents',
    uploadHint: 'Timesheets, new-hire paperwork, pay changes and anything else we need to run payroll.',
    docsIntro: 'Payroll reports and filings we share with you, such as Forms 941, W-2s and 1099s, plus the files you\u2019ve uploaded.',
  },
};

interface PortalAppProps {
  requestAccessHref: string;
  onSignedInChange?: (signedIn: boolean) => void;
}

const noticeStyles = {
  info: 'bg-brand-50 text-brand-900 border-brand-100',
  error: 'bg-red-50 text-red-800 border-red-100',
  success: 'bg-green-50 text-green-800 border-green-100',
};

const NoticeBox: React.FC<{ notice: Notice }> = ({ notice }) =>
  notice ? (
    <div role="status" className={`mt-4 rounded-sm border px-4 py-3 text-sm ${noticeStyles[notice.kind]}`}>
      {notice.text}
    </div>
  ) : null;

const PortalApp: React.FC<PortalAppProps> = ({ requestAccessHref, onSignedInChange }) => {
  const [view, setView] = useState<View>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [token, setToken] = useState('');
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [engagementId, setEngagementId] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const [codeHint, setCodeHint] = useState('');
  const [restoring, setRestoring] = useState(true);

  const [downloadingId, setDownloadingId] = useState('');
  const [section, setSection] = useState<Section>('tax');
  const [tab, setTab] = useState<TaxTab>('return');
  const [allUploaded, setAllUploaded] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [organizer, setOrganizer] = useState<Organizer | null>(null);
  const [orgLoading, setOrgLoading] = useState(false);
  const [docsNotice, setDocsNotice] = useState<Notice>(null);

  useEffect(() => {
    onSignedInChange?.(view === 'dashboard');
  }, [view, onSignedInChange]);

  const signedOut = useCallback((text: string, kind: 'info' | 'success' = 'info') => {
    try { sessionStorage.removeItem(SESSION_KEY); } catch { /* storage unavailable */ }
    setToken('');
    setDashboard(null);
    setOrganizer(null);
    setDocsNotice(null);
    setView('email');
    setNotice({ kind, text });
  }, []);

  const handleError = useCallback(
    (err: unknown, setter: (n: Notice) => void = setNotice) => {
      if (err instanceof SessionExpiredError) {
        signedOut('For your security, you were signed out. Please sign in again.');
        return;
      }
      setter({ kind: 'error', text: err instanceof Error ? err.message : String(err) });
    },
    [signedOut]
  );

  const showDashboard = (data: Dashboard, sessionToken: string) => {
    const sections = sectionsFor(data);
    if (!sections.length) {
      signedOut('We couldn’t find an active account for this email. Please contact us.');
      return;
    }
    setDashboard(data);
    setSection((current) => (sections.includes(current) ? current : sections[0]));
    setEngagementId((current) =>
      data.engagements.some((e) => e.id === current) ? current : data.engagements[0]?.id || ''
    );
    setToken(sessionToken);
    setView('dashboard');
    setNotice(null);
  };

  // Stay signed in if the page is reloaded in the same tab.
  useEffect(() => {
    let saved: { token: string; email: string } | null = null;
    try { saved = JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null'); } catch { saved = null; }
    if (!saved?.token) { setRestoring(false); return; }
    setEmail(saved.email || '');
    portalApi
      .dashboard(saved.token)
      .then((data) => showDashboard(data, saved!.token))
      .catch((err) => {
        try { sessionStorage.removeItem(SESSION_KEY); } catch { /* ignore */ }
        if (!(err instanceof SessionExpiredError)) setNotice({ kind: 'error', text: err.message });
      })
      .finally(() => setRestoring(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---- Sign in ----
  const sendCode = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = email.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(trimmed)) {
      setNotice({ kind: 'error', text: 'Please enter a valid email address.' });
      return;
    }
    setBusy(true);
    setNotice({ kind: 'info', text: 'Sending…' });
    try {
      const res = await portalApi.requestCode(trimmed);
      if (!res.ok) { setNotice({ kind: 'error', text: res.message }); return; }
      if (view === 'code') {
        setNotice({ kind: 'success', text: 'A new code is on its way.' });
      } else {
        setCodeHint(res.message);
        setCode('');
        setNotice(null);
        setView('code');
      }
    } catch (err) {
      handleError(err);
    } finally {
      setBusy(false);
    }
  };

  const verify = async (e: React.FormEvent) => {
    e.preventDefault();
    const digits = code.replace(/\D/g, '');
    if (digits.length !== 6) {
      setNotice({ kind: 'error', text: 'Please enter the 6-digit code from the email.' });
      return;
    }
    setBusy(true);
    setNotice({ kind: 'info', text: 'Checking…' });
    try {
      const res = await portalApi.verifyCode(email.trim(), digits);
      if (!res.ok || !res.token || !res.data) {
        setNotice({ kind: 'error', text: res.message || 'That code didn’t work. Please try again.' });
        return;
      }
      try {
        sessionStorage.setItem(SESSION_KEY, JSON.stringify({ token: res.token, email: email.trim() }));
      } catch { /* storage unavailable: session lasts until reload */ }
      showDashboard(res.data, res.token);
    } catch (err) {
      handleError(err);
    } finally {
      setBusy(false);
    }
  };

  const signOut = () => {
    if (token) portalApi.signOut(token).catch(() => undefined);
    signedOut('You have signed out.', 'success');
  };

  // ---- Organizer (Tax documents, Bookkeeping, Payroll) ----
  const loadOrganizer = useCallback(async () => {
    if (!token) return;
    setOrgLoading(true);
    try {
      setOrganizer(await portalApi.organizer(token));
    } catch (err) {
      handleError(err);
    } finally {
      setOrgLoading(false);
    }
  }, [token, handleError]);

  const needsOrganizer = view === 'dashboard' && (section !== 'tax' || tab === 'docs');
  useEffect(() => {
    if (needsOrganizer && !organizer && !orgLoading) loadOrganizer();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [needsOrganizer]);

  // ---- "I've uploaded everything" ----
  useEffect(() => { setAllUploaded(false); }, [engagementId]);

  const confirmComplete = async (engId: string, setNote: (n: Notice) => void) => {
    if (!allUploaded || completing) return;
    setCompleting(true);
    try {
      const data = await portalApi.markComplete(token, engId);
      setDashboard(data);
      setNote({ kind: 'success', text: 'Thank you! We\u2019ve been notified that your documents are complete.' });
    } catch (err) {
      handleError(err, setNote);
    } finally {
      setCompleting(false);
      setAllUploaded(false);
    }
  };

  // ---- Downloads ----
  const download = async (eng: Engagement, docId: string) => {
    setDownloadingId(docId);
    try {
      saveDownloadedFile(await portalApi.download(token, eng.id, docId));
    } catch (err) {
      handleError(err, setDocsNotice);
    } finally {
      setDownloadingId('');
    }
  };

  // ---- Render ----
  if (restoring) {
    return (
      <div className="bg-white rounded-md shadow-sm border border-gray-100 p-10 flex items-center justify-center text-gray-500">
        <Loader2 className="h-5 w-5 mr-2 animate-spin" /> Loading your portal&hellip;
      </div>
    );
  }

  if (view === 'email' || view === 'code') {
    return (
      <div className="bg-white rounded-md shadow-sm border border-gray-100 p-8 md:p-10 max-w-lg mx-auto">
        {view === 'email' ? (
          <>
            <h2 className="font-serif text-2xl text-navy mb-2">Sign in</h2>
            <p className="text-gray-600 mb-6">
              Enter the email address you gave us and we&rsquo;ll send you a one-time code. No password needed.
            </p>
            <form onSubmit={sendCode} noValidate>
              <label htmlFor="portal-email" className="block text-sm font-semibold text-gray-700 mb-2">
                Email address
              </label>
              <input
                id="portal-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-sm border border-gray-300 px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600"
              />
              <button
                type="submit"
                disabled={busy}
                className="mt-5 w-full inline-flex items-center justify-center bg-gold hover:bg-[#D3B783] disabled:opacity-60 text-navy font-bold py-3.5 px-6 rounded-sm shadow transition"
              >
                {busy ? <Loader2 className="h-5 w-5 mr-2 animate-spin" /> : <Mail className="h-5 w-5 mr-2" />}
                Send me a code
              </button>
            </form>
            <NoticeBox notice={notice} />
            <p className="text-sm text-gray-500 mt-6">
              New client, or using a different email address?{' '}
              <a href={requestAccessHref} className="text-brand-700 font-semibold underline">Email us</a> or call{' '}
              {CONTACT_PHONE} and we&rsquo;ll set up your access.
            </p>
          </>
        ) : (
          <>
            <h2 className="font-serif text-2xl text-navy mb-2">Check your email</h2>
            <p className="text-gray-600 mb-6">{codeHint}</p>
            <form onSubmit={verify} noValidate>
              <label htmlFor="portal-code" className="block text-sm font-semibold text-gray-700 mb-2">
                6-digit code
              </label>
              <input
                id="portal-code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                autoFocus
                className="w-full rounded-sm border border-gray-300 px-4 py-3 text-center text-2xl font-bold tracking-[0.5em] focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600"
              />
              <button
                type="submit"
                disabled={busy}
                className="mt-5 w-full inline-flex items-center justify-center bg-gold hover:bg-[#D3B783] disabled:opacity-60 text-navy font-bold py-3.5 px-6 rounded-sm shadow transition"
              >
                {busy && <Loader2 className="h-5 w-5 mr-2 animate-spin" />}
                Sign in
              </button>
            </form>
            <NoticeBox notice={notice} />
            <div className="flex justify-between mt-6 text-sm">
              <button
                type="button"
                onClick={() => { setView('email'); setNotice(null); }}
                className="text-brand-700 font-semibold underline"
              >
                Use a different email
              </button>
              <button type="button" onClick={() => sendCode()} disabled={busy} className="text-brand-700 font-semibold underline">
                Send a new code
              </button>
            </div>
          </>
        )}
      </div>
    );
  }

  const engagements = dashboard?.engagements || [];
  const eng = engagements.find((e) => e.id === engagementId) || engagements[0];
  const sections = dashboard ? sectionsFor(dashboard) : [];
  const current: Section = sections.includes(section) ? section : sections[0];
  if (!dashboard || !current) return null;
  const businesses = dashboard.businesses || [];
  const areaName: AreaName | null = current === 'bookkeeping' ? 'Bookkeeping' : current === 'payroll' ? 'Payroll' : null;
  const areaInfo = areaName ? dashboard.services?.[current as 'bookkeeping' | 'payroll'] : undefined;
  const clientNames = Array.from(new Set(
    [...engagements.map((e) => e.clientName || ''), ...businesses.map((b) => b.name)].map((n) => n.trim()).filter(Boolean)
  ));
  // What this person can do on the selected return.
  const isContact = !eng || (eng.role || 'contact') === 'contact';
  const isBusinessReturn = eng?.kind === 'business';
  const taxTabs = !eng ? [] : ([
    { id: 'return', label: isBusinessReturn ? 'Return' : 'My Return', icon: ClipboardList, dot: false, show: true },
    { id: 'letter', label: 'Engagement Letter', icon: FileSignature, dot: eng.letterPrompt, show: isContact },
    { id: 'info', label: 'My Information', icon: UserRound, dot: !eng.infoSubmittedDate, show: isContact && !isBusinessReturn },
    { id: 'docs', label: 'Tax Documents', icon: FolderOpen, dot: false, show: isContact },
  ] as const).filter((t) => t.show);
  const activeTab: TaxTab = taxTabs.some((t) => t.id === tab) ? tab : 'return';
  const areaBusinesses = businesses.filter((b) => (current === 'bookkeeping' ? b.bookkeeping : b.payroll)).map((b) => b.name);

  const SECTION_META: Record<Section, { label: string; icon: React.FC<{ className?: string; 'aria-hidden'?: boolean }> }> = {
    tax: { label: 'Tax', icon: Landmark },
    bookkeeping: { label: 'Bookkeeping', icon: BookOpen },
    payroll: { label: 'Payroll', icon: Users },
  };

  return (
    <div className="space-y-6">
      <header className="relative overflow-hidden rounded-lg bg-navy text-white shadow-lg" aria-label="Your account">
        <div aria-hidden="true" className="absolute inset-0 opacity-[0.06] bg-[linear-gradient(90deg,#fff_1px,transparent_1px),linear-gradient(#fff_1px,transparent_1px)] bg-[size:48px_48px]" />
        <div aria-hidden="true" className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gold/20 blur-3xl" />
        <div className="relative px-6 pb-6 pt-6 md:px-10 md:pt-8">
          <div className="flex items-start justify-between gap-4">
            <p className="eyebrow-on-dark inline-flex items-center gap-2 whitespace-nowrap">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" /> Secure Client Portal
            </p>
            <button
              type="button"
              onClick={signOut}
              aria-label="Sign out"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-sm border border-white/25 px-2.5 py-1.5 text-sm font-semibold text-white/90 transition hover:border-gold hover:text-gold sm:px-3"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" /> <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
          <h2 className="mt-4 font-serif text-3xl leading-tight text-white md:text-4xl">
            {dashboard.greeting ? `Welcome, ${dashboard.greeting}` : 'Welcome back'}
          </h2>
          {clientNames.length > 0 && (
            <p className="mt-2 text-lg text-gold-soft/90">{clientNames.join('  \u00b7  ')}</p>
          )}
          {email && (
            <p className="mt-3 inline-flex items-center gap-2 text-xs text-white/60">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" /> Signed in as {email}
            </p>
          )}
        </div>

        <div className="relative flex flex-col gap-3 border-t border-white/10 bg-black/10 px-6 md:flex-row md:items-center md:justify-between md:px-10">
          {sections.length > 1 ? (
            <div
              role="tablist"
              aria-label="Services"
              className="-mb-px grid md:flex md:gap-2"
              style={{ gridTemplateColumns: `repeat(${sections.length}, minmax(0, 1fr))` }}
            >
              {sections.map((id) => {
                const meta = SECTION_META[id];
                const active = id === current;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSection(id)}
                    className={`inline-flex items-center justify-center gap-2 border-b-2 px-2 py-4 text-sm font-semibold transition-colors md:px-4 ${
                      active ? 'border-gold text-gold' : 'border-transparent text-white/70 hover:text-white'
                    }`}
                  >
                    <meta.icon className="hidden h-4 w-4 sm:block" aria-hidden={true} />
                    {meta.label}
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="inline-flex items-center gap-2 py-4 text-sm font-semibold text-gold">
              {React.createElement(SECTION_META[current].icon, { className: 'h-4 w-4', 'aria-hidden': true })}
              {SECTION_META[current].label}
            </p>
          )}
          <div className="pb-4 md:pb-0">
            <span className="inline-flex rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white/75">
              {current === 'tax' && eng
                ? engagements.length > 1 ? `${engagements.length} returns` : eng.title
                : areaBusinesses.join(', ') || SECTION_META[current].label}
            </span>
          </div>
        </div>
        <div aria-hidden="true" className="h-px w-full bg-gradient-to-r from-transparent via-gold/70 to-transparent" />
      </header>

      {current === 'tax' && eng && (<>
      {engagements.length > 1 && (
        <section aria-labelledby="returns-title">
          <h3 id="returns-title" className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-muted">Your returns</h3>
          <div role="tablist" aria-label="Your returns" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {engagements.map((x) => {
              const active = x.id === eng.id;
              const business = x.kind === 'business';
              const attention = x.letterPrompt || ((x.role || 'contact') === 'contact' && !business && !x.infoSubmittedDate);
              return (
                <button
                  key={x.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setEngagementId(x.id)}
                  className={`relative flex items-start gap-3 rounded-md border bg-white p-4 text-left transition ${
                    active ? 'border-gold shadow-md ring-1 ring-gold' : 'border-line hover:border-gold/60 hover:shadow-sm'
                  }`}
                >
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${active ? 'bg-navy text-gold' : 'bg-ivory text-navy'}`}>
                    {business ? <Building2 className="h-4 w-4" aria-hidden="true" /> : <UserRound className="h-4 w-4" aria-hidden="true" />}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-semibold text-navy">{business ? x.clientName : 'Individual return'}</span>
                    <span className="block text-sm text-muted">
                      {x.taxYear}{x.form ? ` \u00b7 Form ${x.form}` : ' tax return'}
                    </span>
                    <span className="mt-1.5 flex flex-wrap gap-1.5">
                      <span className="rounded-full bg-ivory px-2 py-0.5 text-[11px] font-semibold text-charcoal">{x.stage}</span>
                      {x.role === 'owner' && (
                        <span className="rounded-full bg-gold-soft px-2 py-0.5 text-[11px] font-semibold text-gold-dark">Owner &middot; K-1</span>
                      )}
                    </span>
                  </span>
                  {attention && <span className="absolute right-3 top-3 h-2.5 w-2.5 rounded-full bg-gold" aria-label="needs attention" />}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {taxTabs.length > 1 && (
      <div role="tablist" aria-label="Tax sections" className="flex gap-1 overflow-x-auto border-b border-line">
        {taxTabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={activeTab === t.id}
            onClick={() => setTab(t.id)}
            className={`-mb-px inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${
              activeTab === t.id ? 'border-gold text-navy' : 'border-transparent text-muted hover:text-navy'
            }`}
          >
            <t.icon className="h-4 w-4" aria-hidden="true" />
            {t.label}
            {t.dot && <span className="h-2 w-2 rounded-full bg-gold" aria-label="needs attention" />}
          </button>
        ))}
      </div>
      )}

      {activeTab === 'docs' && (
        <PortalOrganizer
          token={token}
          area="Tax"
          data={organizer}
          loading={orgLoading}
          onRefresh={loadOrganizer}
          onError={(err) => handleError(err)}
          title="Tax documents"
          intro="Tax returns and other tax documents we share with you, organized by year."
        />
      )}

      {activeTab === 'letter' && (
        <EngagementLetter
          key={eng.id}
          token={token}
          engagementId={eng.id}
          onSigned={(data) => setDashboard(data)}
          onError={(err) => handleError(err)}
        />
      )}

      {activeTab === 'info' && (
        <ClientInfoForm
          key={eng.id}
          token={token}
          engagementId={eng.id}
          taxYear={eng.taxYear}
          submittedDate={eng.infoSubmittedDate}
          onSubmitted={(data) => setDashboard(data)}
          onError={(err) => handleError(err)}
        />
      )}

      {activeTab === 'return' && (<>
      {!isContact && (
        <div className="flex gap-3 rounded-md border border-line bg-white px-5 py-4 text-sm text-charcoal shadow-sm">
          <FileText className="mt-0.5 h-5 w-5 shrink-0 text-gold-dark" aria-hidden="true" />
          <p>
            You&rsquo;re listed as an owner of <span className="font-semibold text-navy">{eng.clientName}</span>. Here you can follow this
            return&rsquo;s progress and download your Schedule K-1 and the final return once they&rsquo;re ready. We&rsquo;ll email you
            when your K-1 is available.
          </p>
        </div>
      )}
      {eng.letterPrompt && (
        <ActionBanner
          title="Please review and sign your engagement letter."
          text={`It sets out what we\u2019ll do for your ${eng.taxYear} return. It takes about two minutes.`}
          action="Review and sign"
          onClick={() => setTab('letter')}
        />
      )}
      {isContact && !isBusinessReturn && !eng.infoSubmittedDate && (
        <ActionBanner
          title="Please complete your client information."
          text={`We need it for your ${eng.taxYear} return: names, SSNs, address, residency and dependents.`}
          action="Complete now"
          onClick={() => setTab('info')}
        />
      )}

      {/* Status */}
      <section className="bg-white rounded-md shadow-sm border border-gray-100 p-6 md:p-8">
        <h3 className="font-serif text-xl text-navy mb-4">Where your return stands</h3>
        <div className="rounded-sm bg-brand-50 border-l-4 border-brand-600 px-4 py-3 mb-5 font-medium text-brand-900">
          {eng.message}
        </div>
        <ol className="space-y-3">
          {eng.steps.map((s, i) => (
            <li
              key={s.label}
              className={`flex items-center ${s.state === 'current' ? 'font-bold text-gray-900' : s.state === 'todo' ? 'text-gray-400' : 'text-gray-700'}`}
            >
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold mr-3 border-2 ${
                  s.state === 'done'
                    ? 'bg-navy border-navy text-white'
                    : s.state === 'current'
                    ? 'border-gold text-gold-dark bg-white'
                    : 'border-gray-300 text-gray-400 bg-white'
                }`}
              >
                {s.state === 'done' ? <Check className="h-4 w-4" /> : i + 1}
              </span>
              {s.label}
            </li>
          ))}
        </ol>
      </section>

      {/* Documents from us */}
      {eng.documents.length > 0 && (
        <section className="bg-white rounded-md shadow-sm border border-gray-100 p-6 md:p-8">
          <h3 className="font-serif text-xl text-navy mb-2">Documents from us</h3>
          <ul className="divide-y divide-gray-100">
            {eng.documents.map((d) => (
              <li key={d.id} className="flex items-center justify-between gap-4 py-3">
                <div className="min-w-0 flex items-start">
                  <FileText className="h-5 w-5 text-brand-700 mr-3 mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <p className="font-medium text-gray-900 truncate">{d.name}</p>
                    <p className="text-sm text-gray-500">{d.kind} &middot; {d.date}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => download(eng, d.id)}
                  disabled={downloadingId === d.id}
                  className="inline-flex items-center shrink-0 bg-brand-900 hover:bg-brand-800 disabled:opacity-60 text-white text-sm font-semibold px-4 py-2 rounded-sm"
                >
                  {downloadingId === d.id ? <Loader2 className="h-4 w-4 mr-1.5 animate-spin" /> : <Download className="h-4 w-4 mr-1.5" />}
                  Download
                </button>
              </li>
            ))}
          </ul>
          <NoticeBox notice={docsNotice} />
        </section>
      )}

      {/* Upload */}
      {isContact && (<>
      <PortalUploadBox
        key={`tax-${eng.id}`}
        title="Upload your documents"
        uploadOne={async (file) => (await portalApi.upload(token, eng.id, file)).name}
        finish={async (names) => {
          const data = await portalApi.finishUpload(token, eng.id, names);
          setDashboard(data);
          const now = data.engagements.find((e) => e.id === eng.id);
          return `${names.length} file${names.length === 1 ? '' : 's'} uploaded. Thank you! We\u2019ve emailed you a confirmation.` +
            (now && now.canMarkComplete ? ' If that\u2019s everything, tick the box below to let us know.' : '');
        }}
        onSessionExpired={(err) => handleError(err)}
        footer={({ uploading, setNotice }) =>
          eng.docsComplete ? (
            <div className="mt-6 flex gap-3 rounded-md border border-gold/40 bg-gold-soft px-5 py-4 text-sm text-charcoal">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-gold-dark" aria-hidden="true" />
              <p>
                <span className="font-semibold text-navy">
                  You told us your documents are complete{eng.docsCompleteDate ? ` (${eng.docsCompleteDate})` : ''}.
                </span>{' '}
                If another form arrives, such as a corrected 1099 or a late K-1, you can still upload it here and
                we&rsquo;ll be notified.
              </p>
            </div>
          ) : eng.canMarkComplete && !uploading ? (
            <div className="mt-6 rounded-md border border-line bg-ivory px-5 py-5">
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={allUploaded}
                  onChange={(e) => setAllUploaded(e.target.checked)}
                  className="mt-0.5 h-5 w-5 shrink-0 accent-navy"
                />
                <span>
                  <span className="block font-semibold text-navy">I&rsquo;ve uploaded all my documents for this return</span>
                  <span className="mt-1 block text-sm text-muted">
                    Tick this once everything is in: W-2s, 1099s, K-1s, 1098s and anything else. We&rsquo;ll start
                    preparing your return. You can still add a document later if one arrives.
                  </span>
                </span>
              </label>
              <button
                type="button"
                onClick={() => confirmComplete(eng.id, setNotice)}
                disabled={!allUploaded || completing}
                className="mt-4 inline-flex items-center justify-center bg-navy hover:bg-slateblue disabled:cursor-not-allowed disabled:opacity-40 text-white text-sm font-semibold px-5 py-2.5 rounded-sm transition"
              >
                {completing && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Let us know
              </button>
            </div>
          ) : null
        }
      />

      {/* Uploaded files */}
      <section className="bg-white rounded-md shadow-sm border border-gray-100 p-6 md:p-8">
        <h3 className="font-serif text-xl text-navy mb-2">Files you&rsquo;ve uploaded</h3>
        {eng.uploads.length === 0 ? (
          <p className="text-sm text-gray-500 py-2">Nothing uploaded yet.</p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {eng.uploads.map((u, i) => (
              <li key={`${u.name}-${i}`} className="flex items-center justify-between gap-4 py-2.5 text-sm">
                <span className="truncate text-gray-800">{u.name}</span>
                <span className="text-gray-500 shrink-0">{u.date}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
      </>)}
      </>)}
      </>)}

      {areaName && (<>
        <PortalOrganizer
          token={token}
          area={areaName}
          data={organizer}
          loading={orgLoading}
          onRefresh={loadOrganizer}
          onError={(err) => handleError(err)}
          title="Documents"
          intro={AREA_COPY[areaName].docsIntro}
        />
        {areaInfo?.upload && (
          <PortalUploadBox
            key={`area-${areaName}`}
            title={AREA_COPY[areaName].upload}
            hint={AREA_COPY[areaName].uploadHint}
            inputTestId={`${areaName.toLowerCase()}-file-input`}
            uploadOne={async (file) => (await portalApi.orgUpload(token, areaName, file)).name}
            finish={async (names) => {
              const data = await portalApi.orgFinishUpload(token, areaName, names);
              setDashboard(data);
              loadOrganizer();
              return `${names.length} file${names.length === 1 ? '' : 's'} uploaded. Thank you! We\u2019ve emailed you a confirmation, and you\u2019ll find ${names.length === 1 ? 'it' : 'them'} under \u201cYour uploads\u201d above.`;
            }}
            onSessionExpired={(err) => handleError(err)}
          />
        )}
      </>)}
    </div>
  );
};

const ActionBanner: React.FC<{ title: string; text: string; action: string; onClick: () => void }> = ({ title, text, action, onClick }) => (
  <div className="flex flex-col gap-4 rounded-md border border-gold/50 bg-gold-soft px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
    <p className="text-sm text-charcoal">
      <span className="font-semibold text-navy">{title}</span> {text}
    </p>
    <button type="button" onClick={onClick} className="inline-flex shrink-0 items-center gap-1.5 rounded-sm bg-navy px-4 py-2 text-sm font-semibold text-white hover:bg-slateblue">
      {action} <ArrowRight className="h-4 w-4" aria-hidden="true" />
    </button>
  </div>
);

const sectionsFor = (d: Dashboard): Section[] => {
  const out: Section[] = [];
  if (d.services ? d.services.tax && d.engagements.length > 0 : d.engagements.length > 0) out.push('tax');
  if (d.services?.bookkeeping.show) out.push('bookkeeping');
  if (d.services?.payroll.show) out.push('payroll');
  return out;
};

export default PortalApp;
