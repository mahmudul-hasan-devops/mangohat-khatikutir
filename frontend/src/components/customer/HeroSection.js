import React from 'react';

const HeroSection = ({ product }) => {
  // Use dynamic data from DB, with a safe fallback while loading
  const title = product?.name || 'খাঁটি রাজশাহীর আম';
  const description = product?.description || 'সরাসরি বাগান থেকে আপনার দরজায় — কোনো ফরমালিন নয়, কোনো ভেজাল নয়।';
  const image = product?.image || null;

  return (
    <section className="bg-gradient-to-br from-mango-100 to-mango-200 py-12 md:py-20">
      <div className="max-w-container mx-auto px-4 flex flex-col md:flex-row items-center justify-center gap-8">
        
        {/* Left Side: Dynamic Title & Description */}
        <div className="text-center md:text-left flex-1 max-w-2xl mx-auto">
          <div className="text-7xl mb-4 md:hidden">🥭</div>
          <h2 className="text-3xl md:text-5xl font-bold text-mango-800 mb-4">
            {title}
          </h2>
          <p className="text-lg md:text-xl text-gray-700 mb-6 whitespace-pre-line leading-relaxed">
            {description}
          </p>
        </div>

        {/* Right Side: Dynamic Image or Fallback Emoji */}
        {image ? (
          <div className="flex-1 max-w-md w-full">
            <img 
              src={image} 
              alt={title} 
              className="w-full h-auto rounded-2xl shadow-xl object-cover border-4 border-white" 
            />
          </div>
        ) : (
          <div className="hidden md:flex flex-1 justify-center items-center text-[180px] drop-shadow-lg">
             🥭
          </div>
        )}

      </div>
    </section>
  );
};

export default HeroSection;