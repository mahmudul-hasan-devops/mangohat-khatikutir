import React from 'react';
import { formatCurrency } from '../../utils/formatters';

const WEIGHT_OPTIONS = [
  { weight: 5, label: '৫ কেজি বক্স' },
  { weight: 10, label: '১০ কেজি বক্স' },
  { weight: 20, label: '২০ কেজি বক্স' },
];

const PackageSelector = ({ selectedWeight, onSelect, product }) => {
  // ডাটাবেস থেকে বেস প্রাইস (১০ কেজির জন্য স্ট্যান্ডার্ড)
  const basePricePerKg = product ? parseFloat(product.price_per_kg) : 110;

  return (
    <section className="py-12 bg-mango-50">
      <div className="max-w-container mx-auto px-4">
        <h3 className="text-2xl md:text-3xl font-bold text-center text-gray-800 mb-2">
          আপনার প্যাকেজ বেছে নিন
        </h3>
        <p className="text-center text-gray-600 mb-8">
          ডেলিভারি চার্জ ফিক্সড ১৫০ টাকা
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {WEIGHT_OPTIONS.map((pkg) => {
            const isSelected = selectedWeight === pkg.weight;
            
            // ডায়নামিক প্রাইসিং লজিক (৫ কেজিতে +১৫, ২০ কেজিতে -১৫)
            let effectivePricePerKg = basePricePerKg;
            if (pkg.weight === 5) effectivePricePerKg += 15;
            if (pkg.weight === 20) effectivePricePerKg -= 15;

            // প্যাকেজের মোট দাম
            const calculatedPrice = pkg.weight * effectivePricePerKg;

            return (
              <button
                key={pkg.weight}
                type="button"
                onClick={() => onSelect(pkg.weight)}
                className={`card text-center transition-all duration-200 transform hover:scale-105 cursor-pointer flex flex-col items-center justify-center
                  ${isSelected ? 'ring-4 ring-mango-500 bg-mango-100' : 'hover:shadow-xl'}`}
              >
                <div className="text-5xl mb-3">📦</div>
                <h4 className="text-2xl font-bold text-mango-700 mb-1">{pkg.label}</h4>
                
                {/* প্যাকেজ অনুযায়ী প্রতি কেজির দাম দেখানো হচ্ছে */}
                <p className="text-sm font-semibold text-mango-600 mb-2 bg-white px-3 py-1 rounded-full border border-mango-200">
                  প্রতি কেজি {formatCurrency(effectivePricePerKg)}
                </p>

                <p className="text-3xl font-bold text-gray-800 mb-1">
                  {formatCurrency(calculatedPrice)}
                </p>
                <p className="text-sm text-gray-500">+ ১৫০ টাকা ডেলিভারি</p>
                
                {isSelected && (
                  <div className="mt-3 text-mango-600 font-semibold bg-mango-200 px-4 py-1 rounded-lg">
                    ✓ নির্বাচিত
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default PackageSelector;