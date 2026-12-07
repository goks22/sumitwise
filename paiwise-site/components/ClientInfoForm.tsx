import React, { useRef, useState } from 'react';
import { CheckCircle2, Loader2, Lock, Plus, Trash2 } from 'lucide-react';
import { ClientInfo, Dashboard, DependentInfo, LicenseInfo, PersonInfo, portalApi, ResidencyInfo, YesNo } from '../services/portalApi';

// Sensitive values go straight to the firm's Google Workspace when submitted.
// Nothing is kept in the browser afterwards: the form is cleared on success.

interface Props {
  token: string;
  engagementId: string;
  taxYear: string;
  submittedDate: string;
  onSubmitted: (data: Dashboard) => void;
  onError: (err: unknown) => void;
}

const RESIDENCY = ['U.S. Citizen', 'Green Card holder', 'H-1B', 'F-1', 'Other'];
const RELATIONSHIPS = ['Son', 'Daughter', 'Stepchild', 'Foster child', 'Grandchild', 'Brother or sister', 'Niece or nephew', 'Parent', 'Other relative'];

const person = (): PersonInfo => ({ firstName: '', lastName: '', ssn: '', dob: '', occupation: '' });
const residency = (): ResidencyInfo => ({ status: '', other: '', days: { y0: '', y1: '', y2: '' } });
const license = (): LicenseInfo => ({ number: '', state: '', issued: '', expires: '' });
const dependent = (): DependentInfo => ({
  firstName: '', lastName: '', ssn: '', dob: '', relationship: '', months: '',
  usResident: '', livedInUsHalfYear: '', student: '', disabled: '', ownSupport: '', jointReturn: '', income: '', childcare: '',
});
const blank = (): ClientInfo => ({
  taxpayer: person(), phone: '', address: { street: '', apt: '', city: '', state: '', zip: '' },
  maritalStatus: '', spouse: person(), residency: residency(), spouseResidency: residency(),
  license: license(), spouseLicense: license(), hasDependents: '', dependents: [],
  questions: { digitalAssets: '', foreignAccounts: '', foreignCompany: '' }, notes: '',
});

const input =
  'mt-1.5 block w-full rounded-sm border border-[#CBD2DB] bg-white px-3.5 py-2.5 text-charcoal focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy';

const Field: React.FC<{ label: string; optional?: boolean; className?: string; children: React.ReactNode }> = ({ label, optional, className = '', children }) => (
  <label className={`block text-sm font-medium text-charcoal ${className}`}>
    {label} {optional && <span className="font-normal text-muted">(optional)</span>}
    {children}
  </label>
);

const YesNoField: React.FC<{ legend: React.ReactNode; value: YesNo; onChange: (v: YesNo) => void; name: string; hint?: string }> = ({ legend, value, onChange, name, hint }) => (
  <fieldset className="py-3">
    <legend className="text-sm font-medium text-charcoal">{legend}</legend>
    {hint && <p className="mt-1 text-xs leading-relaxed text-muted">{hint}</p>}
    <div className="mt-2 flex gap-5">
      {(['Yes', 'No'] as YesNo[]).map((opt) => (
        <label key={opt} className="inline-flex cursor-pointer items-center gap-2 text-sm">
          <input type="radio" name={name} checked={value === opt} onChange={() => onChange(opt)} className="h-4 w-4 accent-navy" />
          {opt}
        </label>
      ))}
    </div>
  </fieldset>
);

const Section: React.FC<{ title: string; intro?: string; children: React.ReactNode }> = ({ title, intro, children }) => (
  <section className="border-t border-line pt-7">
    <h4 className="font-serif text-lg text-navy">{title}</h4>
    {intro && <p className="mt-1 text-sm text-muted">{intro}</p>}
    <div className="mt-5">{children}</div>
  </section>
);

const ClientInfoForm: React.FC<Props> = ({ token, engagementId, taxYear, submittedDate, onSubmitted, onError }) => {
  const [f, setF] = useState<ClientInfo>(blank);
  const [editing, setEditing] = useState(!submittedDate);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const [doneDate, setDoneDate] = useState('');
  const topRef = useRef<HTMLDivElement>(null);
  const y = Number(taxYear) || new Date().getFullYear() - 1;
  const married = f.maritalStatus === 'Married';

  const set = (path: string, value: unknown) =>
    setF((prev) => {
      const next: any = JSON.parse(JSON.stringify(prev));
      const keys = path.split('.');
      let o = next;
      for (let i = 0; i < keys.length - 1; i++) o = o[keys[i]];
      o[keys[keys.length - 1]] = value;
      return next;
    });

  const setDep = (i: number, key: keyof DependentInfo, value: string) =>
    setF((prev) => ({ ...prev, dependents: prev.dependents.map((d, j) => (j === i ? { ...d, [key]: value } : d)) }));

  const ssnInput = (value: string, onChange: (v: string) => void, label: string) => (
    <Field label={label}>
      <input
        className={input}
        inputMode="numeric"
        autoComplete="off"
        placeholder="123-45-6789"
        value={value}
        maxLength={11}
        onChange={(e) => {
          const d = e.target.value.replace(/\D/g, '').slice(0, 9);
          onChange(d.length > 5 ? `${d.slice(0, 3)}-${d.slice(3, 5)}-${d.slice(5)}` : d.length > 3 ? `${d.slice(0, 3)}-${d.slice(3)}` : d);
        }}
      />
    </Field>
  );

  const personFields = (prefix: 'taxpayer' | 'spouse', p: PersonInfo, who: string) => (
    <div className="grid gap-5 sm:grid-cols-2">
      <Field label={`${who} first name`}><input className={input} value={p.firstName} onChange={(e) => set(`${prefix}.firstName`, e.target.value)} /></Field>
      <Field label={`${who} last name`}><input className={input} value={p.lastName} onChange={(e) => set(`${prefix}.lastName`, e.target.value)} /></Field>
      {ssnInput(p.ssn, (v) => set(`${prefix}.ssn`, v), 'Social Security number or ITIN')}
      <Field label="Date of birth"><input type="date" className={input} value={p.dob} onChange={(e) => set(`${prefix}.dob`, e.target.value)} /></Field>
      <Field label="Occupation" optional><input className={input} value={p.occupation} onChange={(e) => set(`${prefix}.occupation`, e.target.value)} /></Field>
    </div>
  );

  const residencyFields = (prefix: 'residency' | 'spouseResidency', r: ResidencyInfo, who: string) => (
    <div className="grid gap-5 sm:grid-cols-2">
      <Field label={`${who} residency status`}>
        <select className={input} value={r.status} onChange={(e) => set(`${prefix}.status`, e.target.value)}>
          <option value="">Choose&hellip;</option>
          {RESIDENCY.map((x) => <option key={x}>{x}</option>)}
        </select>
      </Field>
      {r.status === 'Other' && (
        <Field label="Please specify (visa type or status)"><input className={input} value={r.other} onChange={(e) => set(`${prefix}.other`, e.target.value)} /></Field>
      )}
      {r.status && r.status !== 'U.S. Citizen' && r.status !== 'Green Card holder' && (
        <div className="sm:col-span-2">
          <p className="text-sm font-medium text-charcoal">Number of days physically present in the United States</p>
          <p className="mt-1 text-xs text-muted">Used for the IRS substantial presence test.</p>
          <div className="mt-2 grid grid-cols-3 gap-4">
            {(['y0', 'y1', 'y2'] as const).map((k, i) => (
              <Field key={k} label={String(y - i)}>
                <input className={input} inputMode="numeric" value={r.days[k]} onChange={(e) => set(`${prefix}.days.${k}`, e.target.value.replace(/\D/g, '').slice(0, 3))} />
              </Field>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const licenseFields = (prefix: 'license' | 'spouseLicense', l: LicenseInfo) => (
    <div className="grid gap-5 sm:grid-cols-2">
      <Field label="Driver's license or state ID number"><input className={input} autoComplete="off" value={l.number} onChange={(e) => set(`${prefix}.number`, e.target.value)} /></Field>
      <Field label="Issuing state"><input className={input} value={l.state} onChange={(e) => set(`${prefix}.state`, e.target.value)} /></Field>
      <Field label="Issue date"><input type="date" className={input} value={l.issued} onChange={(e) => set(`${prefix}.issued`, e.target.value)} /></Field>
      <Field label="Expiration date"><input type="date" className={input} value={l.expires} onChange={(e) => set(`${prefix}.expires`, e.target.value)} /></Field>
    </div>
  );

  const check = (): string => {
    const need = (v: string, what: string) => (!v.trim() ? `Please fill in ${what}.` : '');
    const ssnOk = (v: string, who: string) => (v.replace(/\D/g, '').length !== 9 ? `Please enter a 9-digit SSN or ITIN for ${who}.` : '');
    const checks = [
      need(f.taxpayer.firstName, 'your first name'), need(f.taxpayer.lastName, 'your last name'), ssnOk(f.taxpayer.ssn, 'yourself'),
      need(f.taxpayer.dob, 'your date of birth'), need(f.address.street, 'your street address'), need(f.address.city, 'your city'),
      need(f.address.state, 'your state'), need(f.address.zip, 'your ZIP code'), need(f.maritalStatus, 'your marital status'),
      need(f.residency.status, 'your residency status'),
    ];
    if (married) {
      checks.push(need(f.spouse.firstName, "your spouse's first name"), need(f.spouse.lastName, "your spouse's last name"),
        ssnOk(f.spouse.ssn, 'your spouse'), need(f.spouse.dob, "your spouse's date of birth"), need(f.spouseResidency.status, "your spouse's residency status"));
    }
    checks.push(need(f.hasDependents, 'whether you have dependents'));
    if (f.hasDependents === 'Yes') {
      if (!f.dependents.length) checks.push('Please add your dependents, or answer "No".');
      f.dependents.forEach((d, i) => checks.push(need(d.firstName, `dependent ${i + 1}'s first name`), need(d.lastName, `dependent ${i + 1}'s last name`),
        ssnOk(d.ssn, `dependent ${i + 1}`), need(d.dob, `dependent ${i + 1}'s date of birth`)));
    }
    checks.push(need(f.questions.digitalAssets, 'the digital assets question'), need(f.questions.foreignAccounts, 'the foreign accounts question'),
      need(f.questions.foreignCompany, 'the foreign company question'));
    return checks.find(Boolean) || '';
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const msg = check();
    if (msg) { setProblem(msg); topRef.current?.scrollIntoView({ block: 'start' }); return; }
    setProblem('');
    setBusy(true);
    try {
      const data = await portalApi.submitInfo(token, engagementId, { ...f, dependents: f.hasDependents === 'Yes' ? f.dependents : [] });
      setF(blank());
      setEditing(false);
      const eng = data.engagements.find((x) => x.id === engagementId);
      setDoneDate(eng?.infoSubmittedDate || 'today');
      onSubmitted(data);
      topRef.current?.scrollIntoView({ block: 'start' });
    } catch (err) {
      if (err instanceof Error && !/SESSION/.test(err.message)) { setProblem(err.message); topRef.current?.scrollIntoView({ block: 'start' }); }
      else onError(err);
    } finally {
      setBusy(false);
    }
  };

  if (!editing) {
    return (
      <section ref={topRef as any} className="rounded-md border border-gray-100 bg-white p-6 shadow-sm md:p-8">
        <div className="flex gap-3">
          <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-gold-dark" aria-hidden="true" />
          <div>
            <h3 className="font-serif text-xl text-navy">Your client information is on file</h3>
            <p className="mt-2 text-sm text-muted">
              Received {doneDate || submittedDate}. For your security, we don&rsquo;t show it here again. If anything has changed
              (address, marital status, dependents), submit the form again and we&rsquo;ll use the newest version.
            </p>
            <button type="button" onClick={() => setEditing(true)} className="mt-5 rounded-sm border border-navy/30 px-5 py-2.5 text-sm font-semibold text-navy hover:bg-navy hover:text-white">
              Submit updated information
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="rounded-md border border-gray-100 bg-white p-6 shadow-sm md:p-8">
      <div ref={topRef} className="scroll-mt-28">
        <h3 className="font-serif text-xl text-navy">Client information</h3>
        <p className="mt-2 flex items-start gap-2 text-sm text-muted">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark" aria-hidden="true" />
          Sent securely to your private folder with our firm. It is not stored on this website, and we never send it by email.
        </p>
        {problem && <div role="alert" className="mt-5 rounded-sm border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{problem}</div>}
      </div>

      <div className="mt-7 space-y-8">
        <Section title="About you">
          {personFields('taxpayer', f.taxpayer, 'Your')}
          <Field label="Phone number" optional className="mt-5 sm:w-1/2 sm:pr-2.5"><input type="tel" className={input} value={f.phone} onChange={(e) => set('phone', e.target.value)} /></Field>
        </Section>

        <Section title="Home address">
          <div className="grid gap-5 sm:grid-cols-6">
            <Field label="Street address" className="sm:col-span-4"><input className={input} autoComplete="street-address" value={f.address.street} onChange={(e) => set('address.street', e.target.value)} /></Field>
            <Field label="Apt / unit" optional className="sm:col-span-2"><input className={input} value={f.address.apt} onChange={(e) => set('address.apt', e.target.value)} /></Field>
            <Field label="City" className="sm:col-span-3"><input className={input} autoComplete="address-level2" value={f.address.city} onChange={(e) => set('address.city', e.target.value)} /></Field>
            <Field label="State" className="sm:col-span-1"><input className={input} autoComplete="address-level1" value={f.address.state} onChange={(e) => set('address.state', e.target.value)} /></Field>
            <Field label="ZIP code" className="sm:col-span-2"><input className={input} inputMode="numeric" autoComplete="postal-code" value={f.address.zip} onChange={(e) => set('address.zip', e.target.value)} /></Field>
          </div>
        </Section>

        <Section title="Marital status" intro={`Your status on December 31, ${y}.`}>
          <Field label="Marital status" className="sm:w-1/2 sm:pr-2.5">
            <select className={input} value={f.maritalStatus} onChange={(e) => set('maritalStatus', e.target.value)}>
              <option value="">Choose&hellip;</option>
              {['Single', 'Married', 'Divorced', 'Widowed', 'Separated'].map((x) => <option key={x}>{x}</option>)}
            </select>
          </Field>
          {married && <div className="mt-6">{personFields('spouse', f.spouse, "Spouse's")}</div>}
        </Section>

        <Section title="Residency status">
          {residencyFields('residency', f.residency, 'Your')}
          {married && <div className="mt-6">{residencyFields('spouseResidency', f.spouseResidency, "Spouse's")}</div>}
        </Section>

        <Section title="Driver's license" intro="Many states ask for this to verify your identity when we e-file.">
          <p className="mb-3 text-sm font-semibold text-navy">Yours</p>
          {licenseFields('license', f.license)}
          {married && (<><p className="mb-3 mt-6 text-sm font-semibold text-navy">Your spouse&rsquo;s</p>{licenseFields('spouseLicense', f.spouseLicense)}</>)}
        </Section>

        <Section title="Dependents">
          <YesNoField legend="Do you have any dependents?" name="hasDependents" value={f.hasDependents}
            onChange={(v) => setF((p) => ({ ...p, hasDependents: v, dependents: v === 'Yes' && !p.dependents.length ? [dependent()] : p.dependents }))} />
          {f.hasDependents === 'Yes' && (
            <div className="mt-4 space-y-6">
              {f.dependents.map((d, i) => (
                <div key={i} className="rounded-sm border border-line bg-ivory/60 p-5">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-navy">Dependent {i + 1}</p>
                    {f.dependents.length > 1 && (
                      <button type="button" onClick={() => setF((p) => ({ ...p, dependents: p.dependents.filter((_, j) => j !== i) }))}
                        className="inline-flex items-center gap-1 text-sm text-muted hover:text-red-700">
                        <Trash2 className="h-4 w-4" aria-hidden="true" /> Remove
                      </button>
                    )}
                  </div>
                  <div className="mt-4 grid gap-5 sm:grid-cols-2">
                    <Field label="First name"><input className={input} value={d.firstName} onChange={(e) => setDep(i, 'firstName', e.target.value)} /></Field>
                    <Field label="Last name"><input className={input} value={d.lastName} onChange={(e) => setDep(i, 'lastName', e.target.value)} /></Field>
                    {ssnInput(d.ssn, (v) => setDep(i, 'ssn', v), 'Social Security number or ITIN')}
                    <Field label="Date of birth"><input type="date" className={input} value={d.dob} onChange={(e) => setDep(i, 'dob', e.target.value)} /></Field>
                    <Field label="Relationship to you">
                      <select className={input} value={d.relationship} onChange={(e) => setDep(i, 'relationship', e.target.value)}>
                        <option value="">Choose&hellip;</option>
                        {RELATIONSHIPS.map((x) => <option key={x}>{x}</option>)}
                      </select>
                    </Field>
                    <Field label={`Months lived with you in ${y}`}>
                      <select className={input} value={d.months} onChange={(e) => setDep(i, 'months', e.target.value)}>
                        <option value="">Choose&hellip;</option>
                        {Array.from({ length: 13 }, (_, m) => <option key={m} value={m}>{m}</option>)}
                      </select>
                    </Field>
                  </div>
                  <div className="mt-3 grid gap-x-8 sm:grid-cols-2">
                    <YesNoField name={`dep${i}-res`} legend="Is this dependent a U.S. citizen, U.S. national or U.S. resident?" value={d.usResident} onChange={(v) => setDep(i, 'usResident', v)} />
                    <YesNoField name={`dep${i}-half`} legend={`Did this dependent live in the U.S. for more than half of ${y}?`} value={d.livedInUsHalfYear} onChange={(v) => setDep(i, 'livedInUsHalfYear', v)} />
                    <YesNoField name={`dep${i}-stu`} legend="Was this dependent a full-time student for at least 5 months of the year?" value={d.student} onChange={(v) => setDep(i, 'student', v)} hint="Matters for dependents aged 19 to 23." />
                    <YesNoField name={`dep${i}-dis`} legend="Is this dependent permanently and totally disabled?" value={d.disabled} onChange={(v) => setDep(i, 'disabled', v)} />
                    <YesNoField name={`dep${i}-sup`} legend="Did this dependent provide more than half of their own financial support?" value={d.ownSupport} onChange={(v) => setDep(i, 'ownSupport', v)} />
                    <YesNoField name={`dep${i}-joint`} legend={`Is this dependent filing a joint return for ${y}?`} value={d.jointReturn} onChange={(v) => setDep(i, 'jointReturn', v)} />
                    <YesNoField name={`dep${i}-care`} legend="Did you pay childcare or dependent care costs for this dependent so you could work?" value={d.childcare} onChange={(v) => setDep(i, 'childcare', v)} />
                    <Field label="Dependent's own gross income for the year" optional className="py-3">
                      <input className={input} inputMode="decimal" placeholder="$" value={d.income} onChange={(e) => setDep(i, 'income', e.target.value)} />
                    </Field>
                  </div>
                </div>
              ))}
              {f.dependents.length < 10 && (
                <button type="button" onClick={() => setF((p) => ({ ...p, dependents: [...p.dependents, dependent()] }))}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy hover:text-gold-dark">
                  <Plus className="h-4 w-4" aria-hidden="true" /> Add another dependent
                </button>
              )}
            </div>
          )}
        </Section>

        <Section title="Additional questions">
          <div className="divide-y divide-line">
            <YesNoField name="q-digital" value={f.questions.digitalAssets} onChange={(v) => set('questions.digitalAssets', v)}
              legend={`At any time during ${y}, did you receive, sell, exchange, gift, stake, mine, or otherwise dispose of any digital assets (Bitcoin, Ethereum, USDT, NFTs, etc.)?`} />
            <YesNoField name="q-fbar" value={f.questions.foreignAccounts} onChange={(v) => set('questions.foreignAccounts', v)}
              legend={`At any time during ${y}, did you have a financial interest in or signature authority over foreign bank, investment or retirement accounts, AND did the total value of all foreign accounts exceed $10,000 at any time during the year?`}
              hint="If yes, we will need to file an FBAR (FinCEN Form 114), and possibly Form 8938 depending on account balances." />
            <YesNoField name="q-foreignco" value={f.questions.foreignCompany} onChange={(v) => set('questions.foreignCompany', v)}
              legend={`At any time during ${y}, did you own 10% or more of a foreign corporation, own any interest in a company registered outside the United States, serve as a director or officer of a foreign company, or form, acquire, sell, or transfer shares of a foreign company?`}
              hint="If yes, additional forms may need to be filed (such as Forms 5471, 8865 or 8858)." />
          </div>
        </Section>

        <Section title="Anything else we should know?">
          <Field label="Notes" optional>
            <textarea rows={4} className={input} value={f.notes} onChange={(e) => set('notes', e.target.value)}
              placeholder="For example: moved during the year, new baby, started a business, sold a home." />
          </Field>
        </Section>
      </div>

      <div className="mt-8 border-t border-line pt-6">
        <button type="submit" disabled={busy}
          className="inline-flex items-center justify-center gap-2 rounded-sm bg-gold px-7 py-3.5 text-sm font-semibold text-navy hover:bg-[#D3B783] disabled:opacity-60">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" aria-hidden="true" />}
          Submit securely
        </button>
        {submittedDate && (
          <button type="button" onClick={() => { setF(blank()); setEditing(false); setProblem(''); }} className="ml-4 text-sm font-semibold text-muted hover:text-navy">
            Cancel
          </button>
        )}
      </div>
    </form>
  );
};

export default ClientInfoForm;
