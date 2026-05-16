import React, { useState, useEffect } from 'react';

const Header = ({ onOrderClick }) => {
  const [isScrolled, setIsScrolled] = useState(false);

  // স্ক্রল করলে হেডারটিকে শ্যাডো এবং একটু ছোট করার জন্য
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header 
      className={`sticky top-0 z-50 transition-all duration-300 ${
        isScrolled 
          ? 'bg-mango-600 shadow-md py-2' 
          : 'bg-gradient-to-r from-mango-500 to-mango-600 shadow-lg py-4'
      } text-white`}
    >
      <div className="max-w-container mx-auto px-4 flex items-center justify-between">
        
        {/* লোগো এবং নাম */}
        <div 
          className="flex items-center gap-2 md:gap-3 cursor-pointer" 
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          <span className={`${isScrolled ? 'text-2xl' : 'text-3xl'} transition-all`}>🥭</span>
          <h1 className={`${isScrolled ? 'text-xl' : 'text-2xl md:text-3xl'} font-bold transition-all`}>
            খাঁটি কুটির
          </h1>
          <p className={`hidden lg:block text-sm ml-2 opacity-90 transition-all ${isScrolled ? 'hidden' : ''}`}>
            প্রিমিয়াম রাজশাহী আম
          </p>
        </div>

        {/* Sticky Order Button */}
        {onOrderClick && (
          <button 
            onClick={onOrderClick}
            className="bg-white text-mango-700 hover:bg-yellow-50 font-bold py-2 px-4 rounded-full shadow-md transition-transform hover:scale-105 active:scale-95 text-sm md:text-base flex items-center gap-2"
          >
            <span>🛒</span> এখনই অর্ডার করুন
          </button>
        )}
        
      </div>
    </header>
  );
};

export default Header;