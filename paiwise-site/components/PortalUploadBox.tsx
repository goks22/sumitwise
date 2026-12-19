import React, { useRef, useState } from 'react';
import { Loader2, UploadCloud, X } from 'lucide-react';
import { ALLOWED_EXTENSIONS, MAX_UPLOAD_MB, SessionExpiredError } from '../services/portalApi';
import { CONTACT_PHONE } from '../config';

type QueueStatus = 'ready' | 'uploading' | 'done' | 'error';
interface QueueItem {
  key: string;
  file: File;
  status: QueueStatus;
  note: string;
}
export type UploadNotice = { kind: 'info' | 'error' | 'success'; text: string } | null;

const noticeStyles = {
  info: 'bg-brand-50 text-brand-900 border-brand-100',
  error: 'bg-red-50 text-red-800 border-red-100',
  success: 'bg-green-50 text-green-800 border-green-100',
};

export const UploadNoticeBox: React.FC<{ notice: UploadNotice }> = ({ notice }) =>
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

interface Props {
  title: string;
  hint?: React.ReactNode;
  inputTestId?: string;
  /** Sends one file; resolves to the name it was saved under. */
  uploadOne: (file: { name: string; type: string; data: string }) => Promise<string>;
  /** Called once with every saved name; resolves to the success message to show. */
  finish: (names: string[], failed: number) => Promise<string>;
  onSessionExpired: (err: unknown) => void;
  /** Extra content under the upload box (hidden while uploading). */
  footer?: (state: { uploading: boolean; setNotice: (n: UploadNotice) => void }) => React.ReactNode;
}

const PortalUploadBox: React.FC<Props> = ({ title, hint, inputTestId, uploadOne, finish, onSessionExpired, footer }) => {
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState<UploadNotice>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const addFiles = (list: FileList | null) => {
    if (!list || uploading) return;
    const added: QueueItem[] = Array.from(list).map((file, i) => {
      const problem = checkFile(file);
      return { key: `${Date.now()}-${i}-${file.name}`, file, status: problem ? 'error' : 'ready', note: problem || 'Ready' };
    });
    setQueue((q) => [...q.filter((x) => x.status !== 'done'), ...added]);
    setNotice(null);
  };

  const setItem = (key: string, status: QueueStatus, note: string) =>
    setQueue((q) => q.map((x) => (x.key === key ? { ...x, status, note } : x)));

  const uploadAll = async () => {
    const todo = queue.filter((x) => x.status === 'ready');
    if (!todo.length || uploading) return;
    setUploading(true);
    setNotice({ kind: 'info', text: 'Uploading… please keep this page open.' });
    const saved: string[] = [];
    let failed = 0;
    for (const item of todo) {
      setItem(item.key, 'uploading', 'Uploading…');
      try {
        const data = await readAsBase64(item.file);
        saved.push(await uploadOne({ name: item.file.name, type: item.file.type, data }));
        setItem(item.key, 'done', 'Uploaded');
      } catch (err) {
        if (err instanceof SessionExpiredError) { setUploading(false); onSessionExpired(err); return; }
        failed++;
        const msg = err instanceof Error ? err.message : 'Failed';
        setItem(item.key, 'error', msg.length > 70 ? 'Failed' : msg);
      }
    }
    if (!saved.length) {
      setUploading(false);
      setNotice({ kind: 'error', text: `The upload didn’t work. Please try again, or call us at ${CONTACT_PHONE}.` });
      return;
    }
    try {
      const message = await finish(saved, failed);
      setNotice({ kind: failed ? 'error' : 'success', text: message + (failed ? ` ${failed} could not be uploaded; see the list above.` : '') });
    } catch (err) {
      if (err instanceof SessionExpiredError) { onSessionExpired(err); return; }
      setNotice({ kind: 'error', text: err instanceof Error ? err.message : String(err) });
    } finally {
      setUploading(false);
    }
  };

  const readyCount = queue.filter((x) => x.status === 'ready').length;

  return (
    <section className="bg-white rounded-md shadow-sm border border-gray-100 p-6 md:p-8">
      <h3 className="font-serif text-xl text-navy mb-1">{title}</h3>
      {hint && <p className="mb-4 text-sm text-muted">{hint}</p>}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); addFiles(e.dataTransfer.files); }}
        className={`mt-3 rounded-md border-2 border-dashed px-4 py-8 text-center transition ${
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
          data-testid={inputTestId || 'portal-file-input'}
          onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }}
        />
        <p className="text-xs text-gray-500 mt-3">PDF, photos, Word, Excel or CSV &middot; up to {MAX_UPLOAD_MB} MB each</p>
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
      <UploadNoticeBox notice={notice} />
      {footer?.({ uploading, setNotice })}
    </section>
  );
};

export default PortalUploadBox;
