import React from 'react';

const Footer = () => (
  <footer className="bg-gray-800 text-white py-8 mt-12">
    <div className="max-w-container mx-auto px-4 text-center">
      <div className="text-2xl mb-2">🥭 খাঁটি কুটির</div>
      <p className="text-sm text-gray-400">© {new Date().getFullYear()} খাঁটি কুটির | সকল অধিকার সংরক্ষিত।</p>
      <p className="text-xs text-gray-500 mt-2">প্রিমিয়াম রাজশাহী আমের একমাত্র নির্ভরযোগ্য ঠিকানা</p>
    </div>
  </footer>
);

export default Footer;
