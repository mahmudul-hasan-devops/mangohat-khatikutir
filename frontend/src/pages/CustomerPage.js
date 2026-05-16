import React, { useState, useRef, useEffect } from 'react';
import Header from '../components/common/Header';
import Footer from '../components/common/Footer';
import HeroSection from '../components/customer/HeroSection';
import TrustBar from '../components/customer/TrustBar';
import PackageSelector from '../components/customer/PackageSelector';
import OrderSummary from '../components/customer/OrderSummary';
import CustomerForm from '../components/customer/CustomerForm';
import WhatsAppButton from '../components/customer/WhatsAppButton';
import productService from '../services/productService';

const CustomerPage = () => {
  const [selectedWeight, setSelectedWeight] = useState(null);
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [activeProduct, setActiveProduct] = useState(null);
  
  // স্ক্রলিং এর জন্য Refs
  const orderSectionRef = useRef(null);
  const packageSelectorRef = useRef(null);

  useEffect(() => {
    productService.getProducts()
      .then(data => {
        if (data.results && data.results.length > 0) {
          setActiveProduct(data.results[0]);
        }
      })
      .catch(err => console.error("Failed to fetch products", err));
  }, []);

  // প্যাকেজ সিলেক্ট করলে ফর্ম সেকশনে স্ক্রল করবে
  useEffect(() => {
    if (selectedWeight && orderSectionRef.current) {
      // একটু ডিলে দিয়ে স্ক্রল করা হচ্ছে যাতে UI রেডি হওয়ার সময় পায়
      setTimeout(() => {
        const offset = 80; // Sticky header এর জন্য স্পেস রাখা
        const topPos = orderSectionRef.current.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top: topPos, behavior: 'smooth' });
      }, 100);
    }
  }, [selectedWeight]);

  // Header এর বাটনে ক্লিক করলে প্যাকেজ সেকশনে স্ক্রল করবে
  const scrollToPackages = () => {
    if (packageSelectorRef.current) {
      const offset = 80; // Sticky header এর জন্য স্পেস রাখা
      const topPos = packageSelectorRef.current.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top: topPos, behavior: 'smooth' });
    }
  };

  const handleOrderSuccess = (order) => {
    setConfirmedOrder(order);
    setSelectedWeight(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header এ onOrderClick পাঠানো হচ্ছে */}
      <Header onOrderClick={scrollToPackages} />
      
      <main className="flex-grow">
        {confirmedOrder && (
          <div className="bg-green-100 border-l-4 border-green-500 p-4 m-4 rounded-lg max-w-container mx-auto mt-6">
            <h3 className="font-bold text-green-800 text-lg">
              ✅ আপনার অর্ডার সফলভাবে গ্রহণ করা হয়েছে!
            </h3>
            <p className="text-green-700">
              অর্ডার নম্বর: <strong>{confirmedOrder.order_number}</strong>
            </p>
            <p className="text-sm text-green-700 mt-1">
              ২৪ ঘন্টার মধ্যে আপনাকে কল করে অর্ডার নিশ্চিত করা হবে।
            </p>
            <button
              onClick={() => setConfirmedOrder(null)}
              className="mt-2 text-sm underline text-green-800"
            >
              বন্ধ করুন
            </button>
          </div>
        )}

        <HeroSection product={activeProduct} />
        <TrustBar />
        
        {/* এই সেকশনে স্ক্রল করানোর জন্য ref দেওয়া হলো */}
        <div ref={packageSelectorRef}>
          <PackageSelector 
            selectedWeight={selectedWeight} 
            onSelect={setSelectedWeight} 
            product={activeProduct}
          />
        </div>

        {selectedWeight && (
          <section ref={orderSectionRef} className="py-12 bg-white">
            <div className="max-w-container mx-auto px-4 grid grid-cols-1 lg:grid-cols-2 gap-8">
              <OrderSummary weight={selectedWeight} product={activeProduct} />
              <CustomerForm weight={selectedWeight} onSuccess={handleOrderSuccess} />
            </div>
          </section>
        )}
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
};

export default CustomerPage;