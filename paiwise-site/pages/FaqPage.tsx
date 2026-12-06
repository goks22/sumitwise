import React from 'react';
import { usePageMeta } from '../lib/router';
import { FAQS } from '../lib/site';
import { CtaBand, PageHero } from '../components/ui';
import FaqList from '../components/FaqList';

const FaqPage: React.FC = () => {
  usePageMeta(
    'FAQs | SumitWise Accounting and Consulting LLC',
    'Answers to common questions about working with SumitWise: secure document sharing, e-signing, foreign account reporting, fees and more.'
  );

  return (
    <>
      <PageHero eyebrow="FAQs" title="Frequently asked questions" intro="Quick answers about how we work with you." />
      <section className="section bg-white">
        <div className="container-site max-w-3xl">
          <FaqList items={FAQS} />
        </div>
      </section>
      <CtaBand title="Still have a question?" text="We’re happy to help. Reach out and we’ll get back to you promptly." />
    </>
  );
};

export default FaqPage;
