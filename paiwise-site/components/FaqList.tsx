import React from 'react';
import { Plus } from 'lucide-react';
import type { Faq } from '../lib/site';

const FaqList: React.FC<{ items: Faq[]; openFirst?: boolean }> = ({ items, openFirst = true }) => (
  <div className="divide-y divide-line border-y border-line">
    {items.map((item, i) => (
      <details key={item.q} className="group" open={openFirst && i === 0}>
        <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 text-left font-serif text-lg text-navy [&::-webkit-details-marker]:hidden">
          {item.q}
          <Plus
            className="mt-1 h-5 w-5 shrink-0 text-gold-dark transition-transform duration-200 group-open:rotate-45"
            aria-hidden="true"
          />
        </summary>
        <p className="-mt-1 max-w-2xl pb-6 leading-relaxed text-muted">{item.a}</p>
      </details>
    ))}
  </div>
);

export default FaqList;
