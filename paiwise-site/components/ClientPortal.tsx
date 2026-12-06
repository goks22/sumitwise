import React from 'react';
import {
  Lock,
  Upload,
  Mail,
  ShieldCheck,
  FileText,
  ClipboardCheck,
  PenLine,
  Send,
  CheckCircle2,
  FolderDown,
  ArrowRight,
} from 'lucide-react';
import { CLIENT_PORTAL_URL, CONTACT_EMAIL, CONTACT_PHONE } from '../config';

const steps = [
  { icon: Upload, title: 'You upload your documents', text: 'Upload your tax documents securely through the Client Portal.' },
  { icon: FileText, title: 'We prepare your draft', text: 'Our team reviews everything and prepares your return.' },
  { icon: ClipboardCheck, title: 'You review the draft', text: 'We share the draft with you and answer any questions.' },
  { icon: PenLine, title: 'You e-sign the authorization', text: 'You sign IRS Form 8879 so we can e-file on your behalf.' },
  { icon: Send, title: 'We file your return', text: 'We e-file and confirm once the IRS accepts it.' },
  { icon: FolderDown, title: 'You receive your final copy', text: 'Your final return is shared with you for your records.' },
];

const checklist = [
  'Photo ID for you and your spouse (first year with us)',
  'W-2s from every employer',
  '1099s: interest, dividends, brokerage, retirement, freelance',
  '1098 mortgage interest and property tax statements',
  '1098-T tuition and 1098-E student loan interest',
  'Childcare expenses and provider tax ID',
  'Health insurance forms (1095-A if from the Marketplace)',
  'Estimated tax payments made during the year',
  'Last year’s tax return (new clients)',
];

const requestLinkHref =
  `mailto:${CONTACT_EMAIL}` +
  `?subject=${encodeURIComponent('Client Portal access request')}` +
  `&body=${encodeURIComponent(
    'Hello,\n\nPlease set up my Client Portal access.\n\nName:\nTax year:\nPhone:\n\n(Please do not include your SSN or attach tax documents to this email.)\n'
  )}`;

const ClientPortal: React.FC = () => {
  const portalLive = CLIENT_PORTAL_URL.trim() !== '';

  return (
    <main className="flex-grow bg-slate-50">
      <div className="bg-brand-900 py-16 text-center px-4">
        <div className="inline-flex items-center justify-center h-14 w-14 rounded-full bg-accent-500 mb-4">
          <Lock className="h-7 w-7 text-white" />
        </div>
        <h1 className="text-4xl font-extrabold text-white">Client Portal</h1>
        <p className="mt-4 text-xl text-gray-300 max-w-2xl mx-auto">
          Share your tax documents securely and keep track of your return.
        </p>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
        {/* Primary action */}
        <section className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 md:p-10">
          {portalLive ? (
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-3">Sign in to upload your documents</h2>
              <p className="text-gray-600 mb-8 max-w-xl mx-auto">
                Enter the email address you gave us and we&rsquo;ll send you a one-time code. No password needed.
                Once you&rsquo;re in, you can upload documents, check your return&rsquo;s progress and download your
                draft and final return.
              </p>
              <a
                href={CLIENT_PORTAL_URL}
                className="inline-flex items-center bg-accent-500 hover:bg-accent-600 text-white font-bold py-4 px-8 rounded-lg shadow-lg transition"
              >
                Open Client Portal
                <ArrowRight className="ml-2 h-5 w-5" />
              </a>
              <p className="text-sm text-gray-500 mt-6">
                New client, or using a different email address?{' '}
                <a href={requestLinkHref} className="text-brand-700 font-semibold underline">
                  Email us
                </a>{' '}
                or call {CONTACT_PHONE} and we&rsquo;ll set up your access.
              </p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-3">Upload your documents</h2>
                <p className="text-gray-600 mb-4">
                  Every client has a private, secure folder for their documents. Use the secure upload link we
                  emailed you to add your files at any time.
                </p>
                <p className="text-gray-600">
                  Can&rsquo;t find your link, or new to PaiWise? Request one and we&rsquo;ll send it within one
                  business day.
                </p>
              </div>
              <div className="flex flex-col gap-4">
                <a
                  href={requestLinkHref}
                  className="inline-flex items-center justify-center bg-accent-500 hover:bg-accent-600 text-white font-bold py-4 px-8 rounded-lg shadow-lg transition"
                >
                  <Mail className="mr-2 h-5 w-5" />
                  Request your upload link
                </a>
                <p className="text-sm text-gray-500 text-center">
                  Or call us at {CONTACT_PHONE}
                </p>
              </div>
            </div>
          )}
        </section>

        {/* How it works */}
        <section>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">How it works</h2>
          <p className="text-gray-600 mb-8">We&rsquo;ll email you at each step, so you always know where your return stands.</p>
          <ol className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {steps.map((step, idx) => (
              <li key={step.title} className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
                <div className="flex items-center mb-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-900 text-white text-sm font-bold mr-3 shrink-0">
                    {idx + 1}
                  </span>
                  <step.icon className="h-5 w-5 text-accent-500" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">{step.title}</h3>
                <p className="text-sm text-gray-600">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <div className="grid md:grid-cols-2 gap-8 items-start">
          {/* Checklist */}
          <section className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4">What to upload</h2>
            <ul className="space-y-3">
              {checklist.map((item) => (
                <li key={item} className="flex items-start text-sm text-gray-700">
                  <CheckCircle2 className="h-5 w-5 text-green-600 mr-2 shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
            <p className="text-xs text-gray-500 mt-4">
              Not sure whether something applies? Upload it anyway, and we&rsquo;ll sort it out.
            </p>
          </section>

          {/* Security */}
          <section className="bg-brand-900 text-white rounded-xl shadow-sm p-8">
            <div className="flex items-center mb-4">
              <ShieldCheck className="h-6 w-6 text-accent-500 mr-2" />
              <h2 className="text-xl font-bold">Keeping your information safe</h2>
            </div>
            <ul className="space-y-3 text-sm text-gray-300">
              <li>Your folder is private: only you and our team can see it.</li>
              <li>Please don&rsquo;t email tax documents or your Social Security number. Upload them through the Client Portal instead.</li>
              <li>We will never ask for your bank or IRS passwords.</li>
              <li>If you receive a message claiming to be from us that seems unusual, call us at {CONTACT_PHONE} before responding.</li>
            </ul>
          </section>
        </div>
      </div>
    </main>
  );
};

export default ClientPortal;
