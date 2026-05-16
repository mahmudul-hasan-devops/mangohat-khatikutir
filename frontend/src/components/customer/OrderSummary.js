import React from 'react';
import { DELIVERY_CHARGE } from '../../utils/constants';
import { formatCurrency } from '../../utils/formatters';

const OrderSummary = ({ weight, product }) => {
  if (!weight) return null;

  // ওজনকে নিশ্চিতভাবে Number এ কনভার্ট করা হচ্ছে
  const numWeight = Number(weight);

  // বেস প্রাইস (ডাটাবেস থেকে)
  const basePricePerKg = product ? parseFloat(product.price_per_kg) : 110;
  
  // ডায়নামিক প্রাইসিং লজিক (৫ কেজিতে +১৫, ২০ কেজিতে -১৫)
  let effectivePricePerKg = basePricePerKg;
  if (numWeight === 5) {
    effectivePricePerKg += 15;
  } else if (numWeight === 20) {
    effectivePricePerKg -= 15;
  }

  // হিসাব
  const productPrice = numWeight * effectivePricePerKg;
  const grandTotal = productPrice + DELIVERY_CHARGE;

  return (
    <div className="card bg-mango-50 border-2 border-mango-200">
      <h4 className="text-xl font-bold text-mango-800 mb-4">📋 অর্ডার সারাংশ</h4>
      <div className="space-y-2 text-gray-700">
        <div className="flex justify-between">
          <span>প্যাকেজ ওজন:</span>
          <span className="font-semibold">{numWeight} কেজি</span>
        </div>
        <div className="flex justify-between">
          <span>আমের মূল্য ({formatCurrency(effectivePricePerKg)}/কেজি):</span>
          <span className="font-semibold">{formatCurrency(productPrice)}</span>
        </div>
        <div className="flex justify-between">
          <span>ডেলিভারি চার্জ:</span>
          <span className="font-semibold">{formatCurrency(DELIVERY_CHARGE)}</span>
        </div>
        <hr className="my-2 border-mango-300" />
        <div className="flex justify-between text-lg font-bold text-mango-800">
          <span>মোট বিল:</span>
          <span>{formatCurrency(grandTotal)}</span>
        </div>
        <div className="mt-3 p-3 bg-yellow-100 rounded-lg text-sm">
          <p>
            <strong>এখনই দিন:</strong> {formatCurrency(DELIVERY_CHARGE)} (ডেলিভারি চার্জ)
          </p>
          <p>
            <strong>ডেলিভারিতে দিন:</strong> {formatCurrency(productPrice)} (আমের মূল্য)
          </p>
        </div>
      </div>
    </div>
  );
};

export default OrderSummary;