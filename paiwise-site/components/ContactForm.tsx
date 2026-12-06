import React, { useState } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { FIRM, SERVICES } from '../lib/site';

// Opens the visitor's own email app with the message filled in.
// Nothing typed here is stored or sent by the website itself.

const field =
  'mt-2 block w-full rounded-sm border border-[#CBD2DB] bg-white px-4 py-3 text-charcoal placeholder:text-muted/70 focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy';

const ContactForm: React.FC = () => {
  const [form, setForm] = useState({ name: '', email: '', phone: '', service: 'General inquiry', message: '' });
  const [sent, setSent] = useState(false);

  const update = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(`Inquiry from ${form.name}: ${form.service}`);
    const body = encodeURIComponent(
      `Name: ${form.name}\nEmail: ${form.email}\nPhone: ${form.phone}\nService: ${form.service}\n\n${form.message}`
    );
    window.location.href = `mailto:${FIRM.email}?subject=${subject}&body=${body}`;
    setSent(true);
  };

  if (sent) {
    return (
      <div className="card p-10 text-center" role="status">
        <CheckCircle2 className="mx-auto h-10 w-10 text-gold-dark" strokeWidth={1.4} aria-hidden="true" />
        <h3 className="mt-5 font-serif text-2xl text-navy">Your message is ready to send</h3>
        <p className="mx-auto mt-3 max-w-md text-muted">
          Your email app should have opened with your message to <strong className="text-charcoal">{FIRM.email}</strong>.
          If it didn&rsquo;t, email or call us directly.
        </p>
        <button type="button" onClick={() => setSent(false)} className="link-arrow mt-6">
          Write another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="card p-8 md:p-10">
      <h2 className="heading-md">Send us a message</h2>
      <p className="mt-2 text-sm text-muted">
        Please don&rsquo;t include Social Security numbers or tax documents. Share documents through the Client Portal.
      </p>
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <label className="block text-sm font-medium text-charcoal">
          Full name
          <input name="name" required autoComplete="name" value={form.name} onChange={update} className={field} />
        </label>
        <label className="block text-sm font-medium text-charcoal">
          Email address
          <input name="email" type="email" required autoComplete="email" value={form.email} onChange={update} className={field} />
        </label>
        <label className="block text-sm font-medium text-charcoal">
          Phone <span className="font-normal text-muted">(optional)</span>
          <input name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={update} className={field} />
        </label>
        <label className="block text-sm font-medium text-charcoal">
          Service of interest
          <select name="service" value={form.service} onChange={update} className={field}>
            <option>General inquiry</option>
            {SERVICES.map((s) => (
              <option key={s.id}>{s.title}</option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-medium text-charcoal md:col-span-2">
          How can we help?
          <textarea name="message" required rows={5} value={form.message} onChange={update} className={field} />
        </label>
      </div>
      <button type="submit" className="btn-navy mt-8 px-7 py-3.5">
        Send message <Send className="h-4 w-4" aria-hidden="true" />
      </button>
    </form>
  );
};

export default ContactForm;
