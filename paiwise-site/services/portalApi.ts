// Talks to the client portal backend (Google Apps Script) behind the scenes.
// Clients only ever see sumitwise.com; files are stored in our Google Drive.

import { CLIENT_PORTAL_URL } from '../config';

export interface PortalStep {
  label: string;
  state: 'done' | 'current' | 'todo';
}

export interface PortalDocument {
  id: string;
  name: string;
  kind: string;
  date: string;
}

export interface PortalUpload {
  name: string;
  date: string;
}

export interface Engagement {
  id: string;
  title: string;
  clientName: string;
  stage: string;
  message: string;
  docsComplete: boolean;
  docsCompleteDate: string;
  canMarkComplete: boolean;
  infoSubmittedDate: string;
  letterSigned: boolean;
  letterSignedDate: string;
  letterPrompt: boolean;
  taxYear: string;
  /** Form number, e.g. 1040, 1065, 1120-S ('' if not set). */
  form?: string;
  /** individual (1040) or business (1065, 1120-S, 1120, 1041, 990). */
  kind?: 'individual' | 'business';
  /** contact: manages the return. owner: a partner/shareholder who sees the status, final return and their own K-1. */
  role?: 'contact' | 'owner';
  steps: PortalStep[];
  documents: PortalDocument[];
  uploads: PortalUpload[];
}

export interface ServiceArea {
  show: boolean;
  upload: boolean;
}

export type AreaName = 'Bookkeeping' | 'Payroll';

export interface Dashboard {
  greeting: string;
  hasOrganizer: boolean;
  services?: { tax: boolean; bookkeeping: ServiceArea; payroll: ServiceArea };
  businesses?: { id: string; name: string; bookkeeping: boolean; payroll: boolean }[];
  engagements: Engagement[];
}

export interface LetterSignature {
  name: string;
  date: string;
  title?: string;
}

export interface EngagementLetter {
  engagementId: string;
  taxYear: string;
  date: string;
  paragraphs: string[];
  signatures: { taxpayer: LetterSignature | null; spouse: LetterSignature | null };
  /** Business return: one authorized signer, with a title. */
  entity?: boolean;
  signed: boolean;
}

export type SignerRole = 'taxpayer' | 'spouse';

export interface DownloadedFile {
  name: string;
  type: string;
  data: string;
}

export interface OrganizerFile {
  id: string;
  name: string;
  date: string;
}

export interface OrganizerNode {
  name?: string;
  folders: OrganizerNode[];
  files: OrganizerFile[];
}

export interface Organizer {
  tabs: { name: string; tree: OrganizerNode }[];
}

export type YesNo = 'Yes' | 'No' | '';

export interface PersonInfo {
  firstName: string;
  lastName: string;
  ssn: string;
  dob: string;
  occupation: string;
}

export interface ResidencyInfo {
  status: string;
  other: string;
  days: { y0: string; y1: string; y2: string };
}

export interface LicenseInfo {
  number: string;
  state: string;
  issued: string;
  expires: string;
}

export interface DependentInfo {
  firstName: string;
  lastName: string;
  ssn: string;
  dob: string;
  relationship: string;
  months: string;
  usResident: YesNo;
  livedInUsHalfYear: YesNo;
  student: YesNo;
  disabled: YesNo;
  ownSupport: YesNo;
  jointReturn: YesNo;
  income: string;
  childcare: YesNo;
}

export interface ClientInfo {
  taxpayer: PersonInfo;
  phone: string;
  address: { street: string; apt: string; city: string; state: string; zip: string };
  maritalStatus: string;
  spouse: PersonInfo;
  residency: ResidencyInfo;
  spouseResidency: ResidencyInfo;
  license: LicenseInfo;
  spouseLicense: LicenseInfo;
  hasDependents: YesNo;
  dependents: DependentInfo[];
  questions: { digitalAssets: YesNo; foreignAccounts: YesNo; foreignCompany: YesNo };
  notes: string;
}

export class SessionExpiredError extends Error {
  constructor() {
    super('SESSION');
    this.name = 'SessionExpiredError';
  }
}

const NETWORK_MESSAGE =
  'We couldn’t reach the portal. Please check your internet connection and try again.';

async function call<T>(action: string, payload: Record<string, unknown> = {}): Promise<T> {
  let response: Response;
  try {
    // text/plain keeps this a "simple" request, which Google Apps Script accepts from other websites.
    response = await fetch(CLIENT_PORTAL_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action, ...payload }),
      redirect: 'follow',
    });
  } catch {
    throw new Error(NETWORK_MESSAGE);
  }
  if (!response.ok) throw new Error(NETWORK_MESSAGE);

  let data: { ok: boolean; result?: T; error?: string };
  try {
    data = await response.json();
  } catch {
    throw new Error(NETWORK_MESSAGE);
  }
  if (!data.ok) {
    if (data.error === 'SESSION') throw new SessionExpiredError();
    throw new Error(data.error || 'Something went wrong. Please try again.');
  }
  return data.result as T;
}

export const portalApi = {
  requestCode: (email: string) => call<{ ok: boolean; message: string }>('requestCode', { email }),

  verifyCode: (email: string, code: string) =>
    call<{ ok: boolean; message?: string; expired?: boolean; token?: string; data?: Dashboard }>('verifyCode', {
      email,
      code,
    }),

  dashboard: (token: string) => call<Dashboard>('dashboard', { token }),

  upload: (token: string, engagementId: string, file: { name: string; type: string; data: string }) =>
    call<{ ok: boolean; name: string }>('upload', { token, engagementId, file }),

  finishUpload: (token: string, engagementId: string, names: string[]) =>
    call<Dashboard>('finishUpload', { token, engagementId, names }),

  organizer: (token: string) => call<Organizer>('organizer', { token }),

  submitInfo: (token: string, engagementId: string, info: ClientInfo) =>
    call<Dashboard>('submitInfo', { token, engagementId, info }),

  markComplete: (token: string, engagementId: string) =>
    call<Dashboard>('markComplete', { token, engagementId }),

  download: (token: string, engagementId: string, fileId: string) =>
    call<DownloadedFile>('download', { token, engagementId, fileId }),

  orgUpload: (token: string, area: AreaName, file: { name: string; type: string; data: string }) =>
    call<{ ok: boolean; name: string }>('orgUpload', { token, area, file }),

  orgFinishUpload: (token: string, area: AreaName, names: string[]) =>
    call<Dashboard>('orgFinishUpload', { token, area, names }),

  letter: (token: string, engagementId: string) => call<EngagementLetter>('letter', { token, engagementId }),

  signLetter: (token: string, engagementId: string, signature: { role: SignerRole; name: string; agree: boolean; title?: string }) =>
    call<{ letter: EngagementLetter; dashboard: Dashboard }>('signLetter', { token, engagementId, signature }),

  letterPdf: (token: string, engagementId: string) => call<DownloadedFile>('letterPdf', { token, engagementId }),

  signOut: (token: string) => call<{ ok: boolean }>('signOut', { token }),
};

/** Saves a file returned by the portal to the visitor's device. */
export function saveDownloadedFile(file: DownloadedFile) {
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
}

export const MAX_UPLOAD_MB = 20;
export const ALLOWED_EXTENSIONS = [
  'pdf', 'jpg', 'jpeg', 'png', 'heic', 'heif', 'gif', 'tif', 'tiff',
  'doc', 'docx', 'xls', 'xlsx', 'csv', 'txt',
];
