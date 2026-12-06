# SumitWise Accounting and Consulting LLC — website

React + TypeScript + Vite, styled with Tailwind CSS (compiled at build time), deployed on Netlify from GitHub.

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## Where to edit things

| What | File |
| --- | --- |
| Phone, email, location, hours | `lib/site.ts` (`FIRM`) |
| Services (titles, descriptions, what's included) | `lib/site.ts` (`SERVICES`) |
| FAQs | `lib/site.ts` (`FAQS`) |
| Homepage photo | `lib/site.ts` (`HERO_IMAGE`) |
| Colors and fonts | `tailwind.config.js`, `index.css`, font link in `index.html` |
| Pages | `pages/` |
| Header, footer, shared pieces | `components/Header.tsx`, `components/Footer.tsx`, `components/ui.tsx` |
| Tax deadlines and document checklist | `pages/ResourcesPage.tsx` |
| Client Portal backend address | `config.ts` (`CLIENT_PORTAL_URL`) |

## Routes

`/` · `/about` · `/services` (sections: `#individual-tax`, `#business-tax`, `#international-tax`, `#fbar-fatca`, `#bookkeeping`, `#payroll`, `#cfo-services`) · `/resources` · `/tax-estimator` · `/faq` · `/contact` · `/portal` · `/privacy` · `/terms`

`public/_redirects` sends every route to `index.html` so direct links work on Netlify.

## Security notes

- No API keys or secrets are in this code. `CLIENT_PORTAL_URL` is a public web-app address; access is controlled by one-time email codes in the Apps Script backend.
- The website never stores client documents. Portal uploads go directly to the firm's Google Workspace through the Apps Script backend; the contact form only opens the visitor's own email app.
