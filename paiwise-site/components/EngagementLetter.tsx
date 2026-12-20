import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Download, Loader2, PenLine } from 'lucide-react';
import {
  Dashboard,
  EngagementLetter as Letter,
  portalApi,
  saveDownloadedFile,
  SignerRole,
} from '../services/portalApi';
import { CONTACT_EMAIL, CONTACT_PHONE } from '../config';

interface Props {
  token: string;
  engagementId: string;
  onSigned: (data: Dashboard) => void;
  onError: (err: unknown) => void;
}

const ROLES: { role: SignerRole; label: string; hint: string }[] = [
  { role: 'taxpayer', label: 'Taxpayer', hint: 'The person named first on the return.' },
  { role: 'spouse', label: 'Spouse', hint: 'Only if you file a joint return. Your spouse can sign here too.' },
];

const SignBox: React.FC<{
  role: SignerRole;
  label: string;
  hint: string;
  busy: boolean;
  withTitle?: boolean;
  onSign: (role: SignerRole, name: string, agree: boolean, title: string) => Promise<string | null>;
}> = ({ role, label, hint, busy, withTitle, onSign }) => {
  const [name, setName] = useState('');
  const [title, setTitle] = useState('');
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState('');
  const id = `sign-${role}`;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 3) { setError('Please type your full name.'); return; }
    if (withTitle && title.trim().length < 2) { setError('Please enter your title.'); return; }
    if (!agree) { setError('Please tick the box to confirm.'); return; }
    setError('');
    const problem = await onSign(role, name.trim(), agree, title.trim());
    if (problem) setError(problem);
  };

  return (
    <form onSubmit={submit} className="rounded-md border border-line bg-ivory p-5" aria-label={`${label} signature`} noValidate>
      <p className="font-semibold text-navy">{label}</p>
      <p className="mb-3 text-sm text-muted">{hint}</p>
      <label htmlFor={id} className="block text-sm font-semibold text-gray-700 mb-1">Type your full legal name</label>
      <input
        id={id}
        type="text"
        autoComplete="name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="w-full rounded-sm border border-gray-300 bg-white px-3 py-2.5 font-serif text-lg italic text-navy focus:outline-none focus:ring-2 focus:ring-brand-600"
      />
      {withTitle && (
        <>
          <label htmlFor={`${id}-title`} className="mt-3 block text-sm font-semibold text-gray-700 mb-1">Your title</label>
          <input
            id={`${id}-title`}
            type="text"
            autoComplete="organization-title"
            placeholder="e.g. Managing partner, President, Trustee"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-sm border border-gray-300 bg-white px-3 py-2.5 text-navy focus:outline-none focus:ring-2 focus:ring-brand-600"
          />
        </>
      )}
      <label className="mt-3 flex cursor-pointer items-start gap-3 text-sm text-charcoal">
        <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-navy" />
        <span>
          {withTitle
            ? 'I am authorized to sign for this business. I have read this engagement letter and agree to its terms on its behalf. I agree to sign it electronically, and the name I typed above is my signature.'
            : 'I have read this engagement letter and agree to its terms. I agree to sign it electronically, and the name I typed above is my signature.'}
        </span>
      </label>
      {error && <p role="alert" className="mt-3 text-sm font-medium text-red-700">{error}</p>}
      <button
        type="submit"
        disabled={busy}
        className="mt-4 inline-flex items-center justify-center gap-2 rounded-sm bg-gold px-5 py-2.5 text-sm font-bold text-navy shadow hover:bg-[#D3B783] disabled:opacity-60"
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <PenLine className="h-4 w-4" aria-hidden="true" />}
        {withTitle ? 'Sign for the business' : `Sign as ${label.toLowerCase()}`}
      </button>
    </form>
  );
};

const EngagementLetter: React.FC<Props> = ({ token, engagementId, onSigned, onError }) => {
  const [letter, setLetter] = useState<Letter | null>(null);
  const [loading, setLoading] = useState(true);
  const [signing, setSigning] = useState<SignerRole | ''>('');
  const [downloading, setDownloading] = useState(false);
  const [showSpouse, setShowSpouse] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setLetter(await portalApi.letter(token, engagementId));
    } catch (err) {
      onError(err);
    } finally {
      setLoading(false);
    }
  }, [token, engagementId, onError]);

  useEffect(() => { load(); }, [load]);

  const sign = async (role: SignerRole, name: string, agree: boolean, title: string): Promise<string | null> => {
    setSigning(role);
    try {
      const res = await portalApi.signLetter(token, engagementId, { role, name, agree, ...(title ? { title } : {}) });
      setLetter(res.letter);
      onSigned(res.dashboard);
      return null;
    } catch (err) {
      if (err instanceof Error && err.name !== 'SessionExpiredError') return err.message;
      onError(err);
      return null;
    } finally {
      setSigning('');
    }
  };

  const download = async () => {
    setDownloading(true);
    try {
      saveDownloadedFile(await portalApi.letterPdf(token, engagementId));
    } catch (err) {
      onError(err);
    } finally {
      setDownloading(false);
    }
  };

  if (loading && !letter) {
    return (
      <section className="flex items-center justify-center gap-2 rounded-md border border-gray-100 bg-white p-10 text-muted shadow-sm">
        <Loader2 className="h-5 w-5 animate-spin" /> Preparing your engagement letter&hellip;
      </section>
    );
  }
  if (!letter) {
    return (
      <section className="rounded-md border border-gray-100 bg-white p-8 text-sm text-muted shadow-sm">
        Your engagement letter isn&rsquo;t available right now. Please try again later, or contact us at {CONTACT_PHONE} or {CONTACT_EMAIL}.
      </section>
    );
  }

  const [title, ...rest] = letter.paragraphs;
  const tp = letter.signatures.taxpayer;
  const sp = letter.signatures.spouse;

  return (
    <div className="space-y-6">
      <section className="rounded-md border border-gray-100 bg-white p-6 shadow-sm md:p-8" aria-labelledby="letter-title">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3 id="letter-title" className="font-serif text-xl text-navy">Engagement letter</h3>
            <p className="mt-1 text-sm text-muted">
              {letter.signed
                ? 'Thank you. Your signed letter is saved with your records.'
                : 'Please read the letter below, then sign at the bottom of the page.'}
            </p>
          </div>
          <button
            type="button"
            onClick={download}
            disabled={downloading}
            className="inline-flex items-center gap-1.5 rounded-sm border border-navy/25 px-3 py-2 text-sm font-semibold text-navy hover:bg-navy hover:text-white disabled:opacity-50"
          >
            {downloading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            {letter.signed ? 'Download signed copy' : 'Download PDF'}
          </button>
        </div>

        <article className="mt-6 max-h-[32rem] overflow-y-auto rounded-sm border border-line bg-ivory/60 px-5 py-6 text-[15px] leading-relaxed text-charcoal md:px-10" tabIndex={0} aria-label="Letter text">
          <p className="font-serif text-2xl text-navy">
            Sumit<span className="text-gold-dark">Wise</span>
          </p>
          <p className="mb-6 border-b border-gold/60 pb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-dark">
            Accounting and Consulting LLC
          </p>
          {title && <h4 className="mb-4 font-serif text-xl text-navy">{title}</h4>}
          {rest.map((p, i) =>
            p ? (
              <p key={i} className={/^(Date|Client\(s\)|Subject):/.test(p) ? 'mb-0.5' : 'mb-3'}>
                {p}
              </p>
            ) : null
          )}
        </article>
      </section>

      <section className="rounded-md border border-gray-100 bg-white p-6 shadow-sm md:p-8" aria-labelledby="sign-title">
        <h3 id="sign-title" className="font-serif text-xl text-navy">Acknowledged and agreed</h3>
        <div className="mt-4 space-y-4">
          {letter.entity ? (
            tp ? (
              <SignedLine label="Authorized signer" sig={tp} />
            ) : (
              <SignBox
                role="taxpayer"
                label="Authorized signer"
                hint="A partner, officer, member or trustee who can sign for the business. One signature is enough."
                withTitle
                busy={signing === 'taxpayer'}
                onSign={sign}
              />
            )
          ) : (<>
          {tp ? (
            <SignedLine label="Taxpayer" sig={tp} />
          ) : (
            <SignBox {...ROLES[0]} busy={signing === 'taxpayer'} onSign={sign} />
          )}
          {sp ? (
            <SignedLine label="Spouse" sig={sp} />
          ) : showSpouse || tp ? (
            <SignBox {...ROLES[1]} busy={signing === 'spouse'} onSign={sign} />
          ) : (
            <button type="button" onClick={() => setShowSpouse(true)} className="text-sm font-semibold text-brand-700 underline">
              Filing jointly? Add your spouse&rsquo;s signature
            </button>
          )}
          </>)}
        </div>
        <p className="mt-5 text-xs text-muted">
          When you sign, we save a PDF of this letter with your typed name, the date and time, and the email address you signed in with.
        </p>
      </section>
    </div>
  );
};

const SignedLine: React.FC<{ label: string; sig: { name: string; date: string; title?: string } }> = ({ label, sig }) => (
  <div className="flex items-start gap-3 rounded-md border border-gold/40 bg-gold-soft px-5 py-4">
    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-gold-dark" aria-hidden="true" />
    <p className="text-sm text-charcoal">
      <span className="font-semibold text-navy">{label}: signed by <span className="font-serif italic">{sig.name}</span></span>
      {sig.title ? `, ${sig.title},` : ''} on {sig.date}
    </p>
  </div>
);

export default EngagementLetter;
