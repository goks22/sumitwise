import React, { useCallback, useEffect, useState } from 'react';
import { ChevronRight, Download, FileText, Folder, Loader2, RefreshCw } from 'lucide-react';
import { Organizer, OrganizerNode, portalApi } from '../services/portalApi';

interface Props {
  token: string;
  engagementId: string;
  onError: (err: unknown) => void;
}

const TAB_HINT: Record<string, string> = {
  Tax: 'Tax returns and tax documents we share with you, organized by year.',
  Bookkeeping: 'Financial statements such as profit & loss and balance sheets, by year and period.',
  Payroll: 'Payroll reports and filings such as Forms 941, W-2s and 1099s, by year and quarter.',
};

const countFiles = (n: OrganizerNode): number => n.files.length + n.folders.reduce((sum, f) => sum + countFiles(f), 0);

const PortalOrganizer: React.FC<Props> = ({ token, engagementId, onError }) => {
  const [data, setData] = useState<Organizer | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('Tax');
  const [downloadingId, setDownloadingId] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setData(await portalApi.organizer(token));
    } catch (err) {
      onError(err);
    } finally {
      setLoading(false);
    }
  }, [token, onError]);

  useEffect(() => { load(); }, [load]);

  const download = async (fileId: string) => {
    setDownloadingId(fileId);
    try {
      const file = await portalApi.download(token, engagementId, fileId);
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
      onError(err);
    } finally {
      setDownloadingId('');
    }
  };

  const renderFiles = (node: OrganizerNode) =>
    node.files.map((f) => (
      <li key={f.id} className="flex items-center justify-between gap-4 py-2.5">
        <span className="flex min-w-0 items-center gap-2.5">
          <FileText className="h-4 w-4 shrink-0 text-gold-dark" aria-hidden="true" />
          <span className="min-w-0">
            <span className="block truncate text-sm font-medium text-charcoal">{f.name}</span>
            <span className="block text-xs text-muted">{f.date}</span>
          </span>
        </span>
        <button
          type="button"
          onClick={() => download(f.id)}
          disabled={downloadingId === f.id}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-sm border border-navy/25 px-3 py-1.5 text-xs font-semibold text-navy hover:bg-navy hover:text-white disabled:opacity-50"
          aria-label={`Download ${f.name}`}
        >
          {downloadingId === f.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
          Download
        </button>
      </li>
    ));

  const renderFolder = (node: OrganizerNode, depth: number, path: string): React.ReactNode => (
    <details key={path} className="group/folder border-t border-line first:border-t-0" open={depth === 0 && path.endsWith('/0')}>
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-3 [&::-webkit-details-marker]:hidden">
        <span className="flex items-center gap-2.5 font-medium text-navy">
          <ChevronRight className="h-4 w-4 text-muted transition-transform group-open/folder:rotate-90" aria-hidden="true" />
          <Folder className="h-4 w-4 text-gold-dark" aria-hidden="true" />
          {node.name}
        </span>
        <span className="text-xs text-muted">{countFiles(node)} file{countFiles(node) === 1 ? '' : 's'}</span>
      </summary>
      <div className="pb-2 pl-6">
        {node.folders.map((child, i) => renderFolder(child, depth + 1, `${path}/${i}`))}
        {node.files.length > 0 && <ul className="divide-y divide-line">{renderFiles(node)}</ul>}
        {node.folders.length === 0 && node.files.length === 0 && <p className="py-2 text-sm text-muted">Empty</p>}
      </div>
    </details>
  );

  const current = data?.tabs.find((t) => t.name === tab);

  return (
    <section className="rounded-md border border-gray-100 bg-white p-6 shadow-sm md:p-8" aria-labelledby="organizer-title">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 id="organizer-title" className="font-serif text-xl text-navy">Your organizer</h3>
          <p className="mt-1 text-sm text-muted">Documents we&rsquo;ve prepared and shared with you, kept in one place.</p>
        </div>
        <button type="button" onClick={load} className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy hover:text-gold-dark">
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" /> Refresh
        </button>
      </div>

      <div role="tablist" aria-label="Organizer sections" className="mt-6 flex gap-1 border-b border-line">
        {['Tax', 'Bookkeeping', 'Payroll'].map((name) => {
          const t = data?.tabs.find((x) => x.name === name);
          const n = t ? countFiles(t.tree) : 0;
          return (
            <button
              key={name}
              type="button"
              role="tab"
              aria-selected={tab === name}
              onClick={() => setTab(name)}
              className={`-mb-px border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors ${
                tab === name ? 'border-gold text-navy' : 'border-transparent text-muted hover:text-navy'
              }`}
            >
              {name}
              {n > 0 && <span className="ml-1.5 rounded-sm bg-ivory px-1.5 py-0.5 text-xs text-muted">{n}</span>}
            </button>
          );
        })}
      </div>

      <div role="tabpanel" className="pt-4">
        <p className="mb-3 text-sm text-muted">{TAB_HINT[tab]}</p>
        {loading && !data ? (
          <p className="flex items-center gap-2 py-6 text-sm text-muted"><Loader2 className="h-4 w-4 animate-spin" /> Loading&hellip;</p>
        ) : current && countFiles(current.tree) > 0 ? (
          <div>
            {current.tree.folders.map((f, i) => renderFolder(f, 0, `${tab}/${i}`))}
            {current.tree.files.length > 0 && <ul className="divide-y divide-line border-t border-line">{renderFiles(current.tree)}</ul>}
          </div>
        ) : (
          <p className="rounded-sm bg-ivory px-4 py-6 text-center text-sm text-muted">
            Nothing here yet. When we share {tab.toLowerCase()} documents with you, they&rsquo;ll appear here.
          </p>
        )}
      </div>
    </section>
  );
};

export default PortalOrganizer;
