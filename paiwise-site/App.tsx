import React from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import TaxCalculator from './components/TaxCalculator';
import { Link, RouterProvider, usePageMeta, useRouter } from './lib/router';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import ServicesPage from './pages/ServicesPage';
import ResourcesPage from './pages/ResourcesPage';
import FaqPage from './pages/FaqPage';
import ContactPage from './pages/ContactPage';
import PortalPage from './pages/PortalPage';
import { PrivacyPage, TermsPage } from './pages/LegalPages';

const EstimatorPage: React.FC = () => {
  const { navigate } = useRouter();
  usePageMeta(
    'Tax Estimator | SumitWise Accounting and Consulting LLC',
    'Estimate your federal income tax, effective rate and marginal rate with the free SumitWise tax estimator.'
  );
  return <TaxCalculator onSchedule={() => navigate('/contact')} />;
};

const NotFoundPage: React.FC = () => {
  usePageMeta('Page not found | SumitWise Accounting and Consulting LLC', 'The page you were looking for could not be found.');
  return (
    <section className="section bg-ivory">
      <div className="container-site max-w-xl text-center">
        <p className="eyebrow">404</p>
        <h1 className="heading-lg mt-3">We couldn&rsquo;t find that page</h1>
        <p className="mt-4 text-muted">The link may be out of date. Try the homepage or contact us.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link to="/" className="btn-navy">Go to homepage</Link>
          <Link to="/contact" className="btn-outline-dark">Contact us</Link>
        </div>
      </div>
    </section>
  );
};

const ROUTES: Record<string, React.FC> = {
  '/': HomePage,
  '/about': AboutPage,
  '/services': ServicesPage,
  '/resources': ResourcesPage,
  '/tax-estimator': EstimatorPage,
  '/faq': FaqPage,
  '/contact': ContactPage,
  '/portal': PortalPage,
  '/privacy': PrivacyPage,
  '/terms': TermsPage,
};

const Page: React.FC = () => {
  const { path } = useRouter();
  const Current = ROUTES[path] || NotFoundPage;
  return <Current />;
};

const App: React.FC = () => (
  <RouterProvider>
    <div className="flex min-h-screen flex-col">
      <Header />
      <main id="main" className="flex-1" tabIndex={-1}>
        <Page />
      </main>
      <Footer />
    </div>
  </RouterProvider>
);

export default App;
