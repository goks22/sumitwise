import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, CheckCircle2, ClipboardList, Download, FileText, FolderOpen, Loader2, LogOut, Mail, UploadCloud, UserRound, X } from 'lucide-react';
import PortalOrganizer from './PortalOrganizer';
import ClientInfoForm from './ClientInfoForm';
import {
  ALLOWED_EXTENSIONS,
  Dashboard,
  Engagement,
  MAX_UPLOAD_MB,
  portalApi,
  SessionExpiredError,
} from '../services/portalApi';
import { CONTACT_PHONE } from '../config';

// Keeps the sign-in for this browser tab only; closing the tab signs the client out.
const SESSION_KEY = 'sumitwise-portal-session';

type View = 'email' | 'code' | 'dashboard';
type Notice = { kind: 'info' | 'error' | 'success'; text: string } | null;
type QueueStatus = 'ready' | 'uploading' | 'done' | 'error';
interface QueueItem {
  key: string;
  file: File;
  status: QueueStatus;
  note: string;
}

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

const readAsBase64 = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1] || '');
    reader.onerror = () => reject(new Error('Could not read this file.'));
    reader.readAsDataURL(file);
  });

const checkFile = (file: File): string | null => {
  const ext = file.name.includes('.') ? file.name.split('.').pop()!.toLowerCase() : '';
  if (!ALLOWED_EXTENSIONS.includes(ext)) return 'File type not accepted';
  if (file.size === 0) return 'Empty file';
  if (file.size > MAX_UPLOAD_MB * 1024 * 1024) return `Larger than ${MAX_UPLOAD_MB} MB`;
  return null;
};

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

  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadNotice, setUploadNotice] = useState<Notice>(null);
  const [dragOver, setDragOver] = useState(false);
  const [downloadingId, setDownloadingId] = useState('');
  const [tab, setTab] = useState<'return' | 'organizer' | 'info'>('return');
  const [allUploaded, setAllUploaded] = useState(false);
  const [completing, setCompleting] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    onSignedInChange?.(view === 'dashboard');
  }, [view, onSignedInChange]);

  const signedOut = useCallback((text: string, kind: 'info' | 'success' = 'info') => {
    try { sessionStorage.removeItem(SESSION_KEY); } catch { /* storage unavailable */ }
    setToken('');
    setDashboard(null);
    setQueue([]);
    setUploadNotice(null);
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
    if (!data.engagements.length) {
      signedOut('We couldn’t find an active return for this email. Please contact us.');
      return;
    }
    setDashboard(data);
    setEngagementId((current) =>
      data.engagements.some((e) => e.id === current) ? current : data.engagements[0].id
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

  // ---- "I've uploaded everything" ----
  useEffect(() => { setAllUploaded(false); }, [engagementId]);

  const confirmComplete = async (engId: string) => {
    if (!allUploaded || completing) return;
    setCompleting(true);
    try {
      const data = await portalApi.markComplete(token, engId);
      setDashboard(data);
      setQueue((q) => q.filter((x) => x.status !== 'done'));
      setUploadNotice({ kind: 'success', text: 'Thank you! We\u2019ve been notified that your documents are complete.' });
    } catch (err) {
      handleError(err, setUploadNotice);
    } finally {
      setCompleting(false);
      setAllUploaded(false);
    }
  };

  // ---- Downloads ----
  const download = async (eng: Engagement, docId: string) => {
    setDownloadingId(docId);
    try {
      const file = await portalApi.download(token, eng.id, docId);
      const bin = atob(file.data);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const url = URL.createObjectURL(new Blob([bytes], { type: file.type || 'application/octet-stream' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (err) {
      handleError(err, setUploadNotice);
    } finally {
      setDownloadingId('');
    }
  };

  // ---- Uploads ----
  const addFiles = (list: FileList | null) => {
    if (!list || uploading) return;
    const added: QueueItem[] = Array.from(list).map((file, i) => {
      const problem = checkFile(file);
      return {
        key: `${Date.now()}-${i}-${file.name}`,
        file,
        status: problem ? 'error' : 'ready',
        note: problem || 'Ready',
      };
    });
    setQueue((q) => [...q.filter((x) => x.status !== 'done'), ...added]);
    setUploadNotice(null);
  };

  const setItem = (key: string, status: QueueStatus, note: string) =>
    setQueue((q) => q.map((x) => (x.key === key ? { ...x, status, note } : x)));

  const uploadAll = async () => {
    const todo = queue.filter((x) => x.status === 'ready');
    if (!todo.length || uploading) return;
    const engId = engagementId;
    setUploading(true);
    setUploadNotice({ kind: 'info', text: 'Uploading… please keep this page open.' });
    const saved: string[] = [];
    let failed = 0;

    for (const item of todo) {
      setItem(item.key, 'uploading', 'Uploading…');
      try {
        const data = await readAsBase64(item.file);
        const res = await portalApi.upload(token, engId, { name: item.file.name, type: item.file.type, data });
        saved.push(res.name);
        setItem(item.key, 'done', 'Uploaded');
      } catch (err) {
        if (err instanceof SessionExpiredError) { setUploading(false); handleError(err); return; }
        failed++;
        const msg = err instanceof Error ? err.message : 'Failed';
        setItem(item.key, 'error', msg.length > 70 ? 'Failed' : msg);
      }
    }

    if (!saved.length) {
      setUploading(false);
      setUploadNotice({ kind: 'error', text: `The upload didn’t work. Please try again, or call us at ${CONTACT_PHONE}.` });
      return;
    }
    try {
      const data = await portalApi.finishUpload(token, engId, saved);
      setDashboard(data);
      const current = data.engagements.find((e) => e.id === engId);
      setUploadNotice({
        kind: failed ? 'error' : 'success',
        text:
          `${saved.length} file${saved.length === 1 ? '' : 's'} uploaded. Thank you! We\u2019ve emailed you a confirmation.` +
          (failed ? ` ${failed} could not be uploaded; see the list above.` : '') +
          (current && current.canMarkComplete ? ' If that\u2019s everything, tick the box below to let us know.' : ''),
      });
    } catch (err) {
      handleError(err, setUploadNotice);
    } finally {
      setUploading(false);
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
  if (!eng) return null;
  const readyCount = queue.filter((x) => x.status === 'ready').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl text-navy">Hi {dashboard?.greeting || 'there'}</h2>
          <p className="text-gray-500">{eng.title}</p>
        </div>
        <div className="flex items-end gap-3">
          {engagements.length > 1 && (
            <label className="text-sm font-semibold text-gray-700">
              <span className="block mb-1">Showing</span>
              <select
                value={eng.id}
                onChange={(e) => setEngagementId(e.target.value)}
                className="rounded-sm border border-gray-300 px-3 py-2 text-base bg-white"
              >
                {engagements.map((x) => (
                  <option key={x.id} value={x.id}>{x.title}</option>
                ))}
              </select>
            </label>
          )}
          <button
            type="button"
            onClick={signOut}
            className="inline-flex items-center text-sm font-semibold text-gray-600 hover:text-gray-900 border border-gray-300 rounded-sm px-3 py-2 bg-white"
          >
            <LogOut className="h-4 w-4 mr-1.5" /> Sign out
          </button>
        </div>
      </div>

      <div role="tablist" aria-label="Portal sections" className="flex gap-1 overflow-x-auto border-b border-line">
        {([
          { id: 'return', label: 'My Return', icon: ClipboardList },
          { id: 'organizer', label: 'Organizer', icon: FolderOpen },
          { id: 'info', label: 'My Information', icon: UserRound },
        ] as const).map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`-mb-px inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${
              tab === t.id ? 'border-gold text-navy' : 'border-transparent text-muted hover:text-navy'
            }`}
          >
            <t.icon className="h-4 w-4" aria-hidden="true" />
            {t.label}
            {t.id === 'info' && !eng.infoSubmittedDate && <span className="h-2 w-2 rounded-full bg-gold" aria-label="needs attention" />}
          </button>
        ))}
      </div>

      {tab === 'organizer' && (
        <PortalOrganizer token={token} engagementId={eng.id} onError={(err) => handleError(err)} />
      )}

      {tab === 'info' && (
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

      {tab === 'return' && (<>
      {!eng.infoSubmittedDate && (
        <div className="flex flex-col gap-4 rounded-md border border-gold/50 bg-gold-soft px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-charcoal">
            <span className="font-semibold text-navy">Please complete your client information.</span> We need it for your{' '}
            {eng.taxYear} return: names, SSNs, address, residency and dependents.
          </p>
          <button type="button" onClick={() => setTab('info')} className="inline-flex shrink-0 items-center gap-1.5 rounded-sm bg-navy px-4 py-2 text-sm font-semibold text-white hover:bg-slateblue">
            Complete now <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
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
        </section>
      )}

      {/* Upload */}
      <section className="bg-white rounded-md shadow-sm border border-gray-100 p-6 md:p-8">
        <h3 className="font-serif text-xl text-navy mb-4">Upload your documents</h3>
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => { e.preventDefault(); setDragOver(false); addFiles(e.dataTransfer.files); }}
          className={`rounded-md border-2 border-dashed px-4 py-8 text-center transition ${
            dragOver ? 'border-brand-600 bg-brand-50' : 'border-gray-300 bg-slate-50'
          }`}
        >
          <UploadCloud className="h-10 w-10 mx-auto text-brand-700 mb-2" />
          <p className="font-semibold text-gray-900">Drag files here</p>
          <p className="text-sm text-gray-500 mb-3">or</p>
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            disabled={uploading}
            className="bg-brand-900 hover:bg-brand-800 text-white text-sm font-semibold px-5 py-2.5 rounded-sm"
          >
            Choose files
          </button>
          <input
            ref={fileInput}
            type="file"
            multiple
            className="hidden"
            data-testid="portal-file-input"
            onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }}
          />
          <p className="text-xs text-gray-500 mt-3">
            PDF, photos, Word, Excel or CSV &middot; up to {MAX_UPLOAD_MB} MB each
          </p>
        </div>

        {queue.length > 0 && (
          <ul className="divide-y divide-gray-100 mt-4">
            {queue.map((item) => (
              <li key={item.key} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <span className="truncate text-gray-800">{item.file.name}</span>
                <span className="flex items-center shrink-0 gap-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      item.status === 'done'
                        ? 'bg-green-100 text-green-800'
                        : item.status === 'error'
                        ? 'bg-red-100 text-red-700'
                        : item.status === 'uploading'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {item.note}
                  </span>
                  {!uploading && item.status !== 'done' && (
                    <button
                      type="button"
                      aria-label={`Remove ${item.file.name}`}
                      onClick={() => setQueue((q) => q.filter((x) => x.key !== item.key))}
                      className="text-gray-400 hover:text-gray-700"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </span>
              </li>
            ))}
          </ul>
        )}

        {readyCount > 0 && (
          <button
            type="button"
            onClick={uploadAll}
            disabled={uploading}
            className="mt-4 w-full inline-flex items-center justify-center bg-gold hover:bg-[#D3B783] disabled:opacity-60 text-navy font-bold py-3.5 px-6 rounded-sm shadow transition"
          >
            {uploading && <Loader2 className="h-5 w-5 mr-2 animate-spin" />}
            Upload {readyCount} file{readyCount === 1 ? '' : 's'}
          </button>
        )}
        <NoticeBox notice={uploadNotice} />

        {eng.docsComplete ? (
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
              onClick={() => confirmComplete(eng.id)}
              disabled={!allUploaded || completing}
              className="mt-4 inline-flex items-center justify-center bg-navy hover:bg-slateblue disabled:cursor-not-allowed disabled:opacity-40 text-white text-sm font-semibold px-5 py-2.5 rounded-sm transition"
            >
              {completing && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Let us know
            </button>
          </div>
        ) : null}
      </section>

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
    </div>
  );
};

export default PortalApp;
