import React from 'react';
import { usePageMeta } from '../lib/router';
import { FIRM } from '../lib/site';
import { PageHero } from '../components/ui';

const UPDATED = 'December 6, 2026';

const Prose: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <section className="section bg-white">
    <div className="container-site max-w-3xl space-y-5 leading-relaxed text-charcoal [&_h2]:mt-10 [&_h2]:font-serif [&_h2]:text-2xl [&_h2]:text-navy [&_li]:ml-5 [&_li]:list-disc [&_li]:pl-1 [&_ul]:space-y-2">
      <p className="text-sm text-muted">Last updated: {UPDATED}</p>
      {children}
    </div>
  </section>
);

export const PrivacyPage: React.FC = () => {
  usePageMeta('Privacy Policy | SumitWise Accounting and Consulting LLC', `How ${FIRM.name} collects, uses and protects your information.`);
  return (
    <>
      <PageHero eyebrow="Legal" title="Privacy Policy" />
      <Prose>
        <p>
          {FIRM.name} (&ldquo;SumitWise,&rdquo; &ldquo;we&rdquo; or &ldquo;us&rdquo;) respects your privacy. This policy
          explains what information we collect through this website and our Client Portal, how we use it and how we
          protect it.
        </p>

        <h2>Information we collect</h2>
        <ul>
          <li>
            <strong>Contact form.</strong> The contact form opens your own email app with your message filled in. The
            website does not store what you type; we receive it only if you send the email.
          </li>
          <li>
            <strong>Client Portal.</strong> When you sign in, we use your email address to send a one-time code. Documents
            you upload are saved to a private folder for your engagement in our business Google Workspace account. We keep
            a record of portal activity, such as sign-ins, uploads and downloads, for security.
          </li>
          <li>
            <strong>Information you give us as a client.</strong> To prepare returns and provide services, we receive
            financial and personal information from you, which we use only to serve you.
          </li>
          <li>
            <strong>Technical information.</strong> Our hosting provider and the services that deliver fonts and images
            may log standard technical details such as your IP address and browser type. The portal keeps your sign-in for
            the current browser tab only; we do not use advertising or tracking cookies.
          </li>
        </ul>

        <h2>How we use information</h2>
        <ul>
          <li>To respond to your inquiries and provide the services you request</li>
          <li>To operate the Client Portal and keep it secure</li>
          <li>To meet legal, regulatory and record-keeping obligations</li>
        </ul>
        <p>We do not sell your personal information.</p>

        <h2>How we share information</h2>
        <p>
          We share information only as needed to provide our services, such as with taxing authorities when we file on
          your behalf and with the technology providers that host our website, portal and email, or when required by law.
        </p>

        <h2>How we protect information</h2>
        <ul>
          <li>Portal sign-in requires a one-time code sent to your email; codes expire after 10 minutes</li>
          <li>Uploaded documents go to a private folder that only our team can access</li>
          <li>Client work is handled by our own team in the United States</li>
          <li>We ask clients not to send tax documents or Social Security numbers by email</li>
        </ul>
        <p>No method of transmission or storage is completely secure, but we work to protect your information.</p>

        <h2>Your choices</h2>
        <p>
          You may ask us to access or correct your information, or to stop portal access for your email address. Some
          records must be kept for legal and regulatory reasons.
        </p>

        <h2>Contact</h2>
        <p>
          Questions about this policy? Email <a className="text-navy underline" href={`mailto:${FIRM.email}`}>{FIRM.email}</a> or
          call {FIRM.phone}.
        </p>
      </Prose>
    </>
  );
};

export const TermsPage: React.FC = () => {
  usePageMeta('Terms of Service | SumitWise Accounting and Consulting LLC', `Terms for using the ${FIRM.name} website and Client Portal.`);
  return (
    <>
      <PageHero eyebrow="Legal" title="Terms of Service" />
      <Prose>
        <p>
          These terms apply to your use of the {FIRM.name} website and Client Portal. By using them, you agree to these
          terms.
        </p>

        <h2>General information only</h2>
        <p>
          Content on this website, including articles, checklists, deadlines and the tax estimator, is general
          information. It is not tax, legal or financial advice for your situation. Tax rules change and dates can shift;
          please contact us before acting on anything here.
        </p>

        <h2>No client relationship from website use</h2>
        <p>
          Using this website or sending us a message does not create a client relationship. A client relationship begins
          only when we both agree to an engagement.
        </p>

        <h2>Client Portal</h2>
        <ul>
          <li>The portal is for current clients and the people they authorize</li>
          <li>Keep access to your email account secure, because sign-in codes are sent there</li>
          <li>Upload only documents related to your engagement</li>
          <li>We may suspend access to protect the security of the portal or your information</li>
        </ul>

        <h2>Tax estimator</h2>
        <p>
          The tax estimator gives an approximate projection based on the figures you enter. Your actual tax may differ.
        </p>

        <h2>Intellectual property</h2>
        <p>
          Website content is owned by {FIRM.name} or used with permission. Photography is used under the Unsplash
          License.
        </p>

        <h2>Limitation of liability</h2>
        <p>
          The website is provided &ldquo;as is.&rdquo; To the extent permitted by law, we are not liable for losses arising
          from use of the website or reliance on its general information.
        </p>

        <h2>Changes</h2>
        <p>We may update these terms. The date at the top shows when they last changed.</p>

        <h2>Contact</h2>
        <p>
          Email <a className="text-navy underline" href={`mailto:${FIRM.email}`}>{FIRM.email}</a> or call {FIRM.phone}.
        </p>
      </Prose>
    </>
  );
};
