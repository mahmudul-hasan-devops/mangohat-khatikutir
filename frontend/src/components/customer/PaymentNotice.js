import React, { useEffect, useState } from 'react';
import orderService from '../../services/orderService';

const PaymentNotice = () => {
  const [info, setInfo] = useState({ bkash: '01700000000', nagad: '01700000000' });

  useEffect(() => {
    orderService
      .getPaymentInfo()
      .then((data) => setInfo({ bkash: data.bkash, nagad: data.nagad }))
      .catch(() => {});
  }, []);

  return (
    <div className="card bg-yellow-50 border-l-4 border-yellow-500 mb-6">
      <h4 className="text-lg font-bold text-yellow-900 mb-3">
        💰 ডেলিভারি চার্জ অগ্রিম দিন (১৫০ টাকা)
      </h4>
      <div className="space-y-2 text-sm text-gray-800">
        <div className="bg-white p-3 rounded-lg">
          <p className="font-semibold">📱 bKash নাম্বার:</p>
          <p className="text-lg font-bold text-pink-600">{info.bkash}</p>
        </div>
        <div className="bg-white p-3 rounded-lg">
          <p className="font-semibold">📱 Nagad নাম্বার:</p>
          <p className="text-lg font-bold text-orange-600">{info.nagad}</p>
        </div>
        <p className="text-xs text-gray-600 mt-3">
          ✅ বিকাশ বা নগদ (পার্সোনাল) সেন্ড মানি করুন।
          <br />
          ✅ সেন্ড মানি করার পর যে নাম্বার থেকে টাকা পাঠিয়েছেন সেটি নিচের ঘরে লিখুন।
          <br />
          ✅ পণ্যের মূল্য (বাকি টাকা) ডেলিভারির সময় হাতে নগদ পরিশোধ করবেন।
        </p>
      </div>
    </div>
  );
};

export default PaymentNotice;
