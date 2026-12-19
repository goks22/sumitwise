import React, { useState } from 'react';
import { ChevronRight, Download, FileText, Folder, Loader2, RefreshCw } from 'lucide-react';
import { Organizer, OrganizerNode, portalApi, saveDownloadedFile } from '../services/portalApi';

interface Props {
  token: string;
  /** Organizer tab to show: Tax, Bookkeeping or Payroll. */
  area: 'Tax' | 'Bookkeeping' | 'Payroll';
  data: Organizer | null;
  loading: boolean;
  onRefresh: () => void;
  onError: (err: unknown) => void;
  title: string;
  intro: string;
}

const UPLOADS_FOLDER = 'Client Uploads';

export const countFiles = (n: OrganizerNode): number =>
  n.files.length + n.folders.reduce((sum, f) => sum + countFiles(f), 0);

const PortalOrganizer: React.FC<Props> = ({ token, area, data, loading, onRefresh, onError, title, intro }) => {
  const [downloadingId, setDownloadingId] = useState('');

  const download = async (fileId: string) => {
    setDownloadingId(fileId);
    try {
      saveDownloadedFile(await portalApi.download(token, '', fileId));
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
            <span className="block truncate text-sm font-medium text-charcoal" title={f.name}>{f.name}</span>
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

  const renderFolder = (node: OrganizerNode, depth: number, path: string, open: boolean): React.ReactNode => (
    <details key={path} className="border-t border-line first:border-t-0" open={open}>
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-3 [&::-webkit-details-marker]:hidden">
        <span className="flex items-center gap-2.5 font-medium text-navy">
          <ChevronRight className="h-4 w-4 text-muted transition-transform [[open]>summary_&]:rotate-90" aria-hidden="true" />
          <Folder className="h-4 w-4 text-gold-dark" aria-hidden="true" />
          {depth === 0 && node.name === UPLOADS_FOLDER ? 'Your uploads' : node.name}
        </span>
        <span className="text-xs text-muted">{countFiles(node)} file{countFiles(node) === 1 ? '' : 's'}</span>
      </summary>
      <div className="pb-2 pl-6">
        {node.folders.map((child, i) => renderFolder(child, depth + 1, `${path}/${i}`, false))}
        {node.files.length > 0 && <ul className="divide-y divide-line">{renderFiles(node)}</ul>}
        {node.folders.length === 0 && node.files.length === 0 && <p className="py-2 text-sm text-muted">Empty</p>}
      </div>
    </details>
  );

  const tree = data?.tabs.find((t) => t.name === area)?.tree;
  // Our folders first (newest year on top, opened), then the client's own uploads.
  const folders = tree ? [...tree.folders.filter((f) => f.name !== UPLOADS_FOLDER), ...tree.folders.filter((f) => f.name === UPLOADS_FOLDER)] : [];

  return (
    <section className="rounded-md border border-gray-100 bg-white p-6 shadow-sm md:p-8" aria-label={title}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="font-serif text-xl text-navy">{title}</h3>
          <p className="mt-1 text-sm text-muted">{intro}</p>
        </div>
        <button type="button" onClick={onRefresh} className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy hover:text-gold-dark">
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" /> Refresh
        </button>
      </div>

      <div className="pt-4" data-testid={`organizer-${area.toLowerCase()}`}>
        {loading && !data ? (
          <p className="flex items-center gap-2 py-6 text-sm text-muted"><Loader2 className="h-4 w-4 animate-spin" /> Loading&hellip;</p>
        ) : tree && countFiles(tree) > 0 ? (
          <div>
            {folders.map((f, i) => renderFolder(f, 0, `${area}/${i}`, i === 0 && f.name !== UPLOADS_FOLDER))}
            {tree.files.length > 0 && <ul className="divide-y divide-line border-t border-line">{renderFiles(tree)}</ul>}
          </div>
        ) : (
          <p className="rounded-sm bg-ivory px-4 py-6 text-center text-sm text-muted">
            Nothing here yet. When we share {area.toLowerCase()} documents with you, they&rsquo;ll appear here and we&rsquo;ll email you.
          </p>
        )}
      </div>
    </section>
  );
};

export default PortalOrganizer;
