import React from 'react';

const trustItems = [
  { icon: '🌿', label: '১০০% খাঁটি' },
  { icon: '🚚', label: 'দ্রুত ডেলিভারি' },
  { icon: '💰', label: 'ক্যাশ অন ডেলিভারি' },
  { icon: '✅', label: 'গ্যারান্টিযুক্ত' },
];

const TrustBar = () => (
  <section className="bg-white shadow-sm py-6">
    <div className="max-w-container mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-4">
      {trustItems.map((item, i) => (
        <div key={i} className="text-center">
          <div className="text-3xl mb-1">{item.icon}</div>
          <p className="text-sm font-semibold text-gray-700">{item.label}</p>
        </div>
      ))}
    </div>
  </section>
);

export default TrustBar;
