import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import Hero from './components/Hero';
import ServicesSection from './components/ServicesSection';
import ContactForm from './components/ContactForm';
import TaxCalculator from './components/TaxCalculator';
import ClientPortal from './components/ClientPortal';
import FaqSection from './components/FaqSection';
import { Tab } from './types';
import { Check, Clock, Phone, MapPin, Mail } from 'lucide-react';

// Each page gets its own web address, e.g. sumitwise.com/portal
const TAB_PATHS: Record<Tab, string> = {
  [Tab.HOME]: '/',
  [Tab.ABOUT]: '/about',
  [Tab.CALCULATOR]: '/tax-estimator',
  [Tab.CONTACT]: '/contact',
  [Tab.PORTAL]: '/portal',
  [Tab.SERVICES]: '/services',
  [Tab.FAQ]: '/faq',
};

const tabFromPath = (path: string): Tab => {
  const clean = path.replace(/\/+$/, '').toLowerCase() || '/';
  const match = (Object.keys(TAB_PATHS) as Tab[]).find((tab) => TAB_PATHS[tab] === clean);
  return match ?? Tab.HOME;
};

const App: React.FC = () => {
  const [activeTab, setActiveTabState] = useState<Tab>(() => tabFromPath(window.location.pathname));

  const setActiveTab = (tab: Tab) => {
    if (window.location.pathname !== TAB_PATHS[tab]) {
      window.history.pushState(null, '', TAB_PATHS[tab]);
    }
    setActiveTabState(tab);
  };

  // Support the browser's back and forward buttons
  useEffect(() => {
    const onPopState = () => setActiveTabState(tabFromPath(window.location.pathname));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Scroll to top when tab changes
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [activeTab]);

  const renderContent = () => {
    switch (activeTab) {
      case Tab.HOME:
        return (
          <main className="flex-grow">
            <Hero
              onCtaClick={() => setActiveTab(Tab.CONTACT)}
              onPortalClick={() => setActiveTab(Tab.PORTAL)}
            />
            
            <ServicesSection onContact={() => setActiveTab(Tab.CONTACT)} />
            
            {/* Why Choose Us */}
            <section className="bg-slate-900 text-white py-20">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="max-w-3xl mx-auto text-center lg:text-left lg:grid lg:grid-cols-1 items-center">
                  <div>
                    <h2 className="text-3xl font-extrabold mb-6 text-center lg:text-left">Why Choose SumitWise?</h2>
                    <p className="text-gray-400 mb-8 text-lg">
                      We combine deep tax and accounting expertise with the personal attention of a small firm. Our proactive approach saves you time and money.
                    </p>
                    <ul className="space-y-4 max-w-xl mx-auto lg:mx-0 text-left">
                      {[
                        'Over 20 years of combined experience',
                        'Proactive tax planning, not just reactive filing',
                        'All client work done by our team in the United States',
                        'Secure client portal for your documents',
                        'Transparent, flat-fee pricing structure'
                      ].map((item, idx) => (
                        <li key={idx} className="flex items-start">
                          <div className="flex-shrink-0 h-6 w-6 rounded-full bg-accent-500 flex items-center justify-center">
                            <Check className="h-4 w-4 text-white" />
                          </div>
                          <span className="ml-3 text-lg text-gray-300">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </section>
            <FaqSection compact />
          </main>
        );

      case Tab.ABOUT:
        return (
          <main className="flex-grow">
            <div className="bg-brand-900 py-16 text-center">
              <h1 className="text-4xl font-extrabold text-white">About Our Firm</h1>
              <p className="mt-4 text-xl text-gray-300 max-w-2xl mx-auto px-4">
                Dedicated to integrity, accuracy, and client success.
              </p>
            </div>
            
            <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="prose prose-lg text-gray-500 mx-auto">
                <p className="mb-6">
                  SumitWise Accounting and Consulting LLC began with a simple mission: to provide high-quality tax and accounting services that help individuals and business owners make smarter financial decisions.
                </p>
                <p className="mb-6">
                  We believe your accountant should be more than a once-a-year tax filer. We are your strategic partner all year, from tax planning and bookkeeping to payroll and CFO guidance. In an ever-changing tax environment, we stay ahead of the curve so you don't have to.
                </p>
                <p className="mb-6">
                  All client work is done by our own team in the United States. We don't outsource your taxes, books or payroll overseas.
                </p>
              </div>
            </section>
          </main>
        );

      case Tab.CALCULATOR:
        return <TaxCalculator onSchedule={() => setActiveTab(Tab.CONTACT)} />;

      case Tab.PORTAL:
        return <ClientPortal />;

      case Tab.SERVICES:
        return (
          <main className="flex-grow">
            <div className="bg-brand-900 py-16 text-center px-4">
              <h1 className="text-4xl font-extrabold text-white">Our Services</h1>
              <p className="mt-4 text-xl text-gray-300 max-w-2xl mx-auto">
                Tax preparation and planning, bookkeeping, payroll and CFO services for individuals and businesses.
              </p>
            </div>
            <ServicesSection onContact={() => setActiveTab(Tab.CONTACT)} />
          </main>
        );

      case Tab.FAQ:
        return (
          <main className="flex-grow bg-slate-50">
            <div className="bg-brand-900 py-16 text-center px-4">
              <h1 className="text-4xl font-extrabold text-white">Frequently Asked Questions</h1>
              <p className="mt-4 text-xl text-gray-300 max-w-2xl mx-auto">
                Quick answers about how we work with you.
              </p>
            </div>
            <FaqSection />
          </main>
        );

      case Tab.CONTACT:
        return (
          <main className="flex-grow bg-slate-50">
            <div className="bg-brand-900 py-16 text-center">
              <h1 className="text-4xl font-extrabold text-white">Contact Us</h1>
              <p className="mt-4 text-xl text-gray-300">
                Ready to get started? We're here to help.
              </p>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Contact Info Sidebar */}
                <div className="lg:col-span-1 space-y-8">
                  <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h3 className="text-lg font-bold text-gray-900 mb-4">Office Information</h3>
                    <ul className="space-y-4">
                      <li className="flex items-start">
                        <MapPin className="h-6 w-6 text-accent-500 mr-3 shrink-0" />
                        <span className="text-gray-600">
                          Ashburn, Virginia<br/>
                          <span className="text-xs font-bold text-accent-600">(By appointment only)</span>
                        </span>
                      </li>
                      <li className="flex items-center">
                        <Phone className="h-6 w-6 text-accent-500 mr-3 shrink-0" />
                        <span className="text-gray-600">(571) 604-8919</span>
                      </li>
                      <li className="flex items-center">
                        <Mail className="h-6 w-6 text-accent-500 mr-3 shrink-0" />
                        <span className="text-gray-600">contact@sumitwise.com</span>
                      </li>
                    </ul>
                  </div>

                  <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h3 className="text-lg font-bold text-gray-900 mb-4">Business Hours</h3>
                    <ul className="space-y-3">
                      <li className="flex justify-between text-sm">
                        <span className="text-gray-600 flex items-center"><Clock className="h-4 w-4 mr-2"/> Monday - Friday</span>
                        <span className="font-medium text-gray-900">9:00 AM - 6:00 PM</span>
                      </li>
                      <li className="flex justify-between text-sm">
                        <span className="text-gray-600 flex items-center"><Clock className="h-4 w-4 mr-2"/> Saturday (Tax Season)</span>
                        <span className="font-medium text-gray-900">10:00 AM - 4:00 PM</span>
                      </li>
                      <li className="flex justify-between text-sm">
                        <span className="text-gray-600 flex items-center"><Clock className="h-4 w-4 mr-2"/> Sunday</span>
                        <span className="font-medium text-gray-900">Closed</span>
                      </li>
                    </ul>
                  </div>
                </div>

                {/* Contact Form */}
                <div className="lg:col-span-2">
                  <ContactForm />
                </div>
              </div>
            </div>
          </main>
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col font-sans">
      <Header activeTab={activeTab} onTabChange={setActiveTab} />
      {renderContent()}
      <Footer onNavigate={setActiveTab} />
    </div>
  );
};

export default App;
