'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const banners = [
  {
    badge: 'SPECIAL OFFER',
    title: 'Premium Property Maintenance',
    discount: 'Up to 30% OFF',
    bgColor: 'bg-[#cd1927]',
  },
  {
    badge: 'NEW ARRIVAL',
    title: 'Luxury Home Interiors',
    discount: 'Starting at 2.5 Cr ₹',
    bgColor: 'bg-red-800',
  },
  {
    badge: 'MEGA SALE',
    title: 'Quality Construction Materials',
    discount: 'Free Delivery on First Order',
    bgColor: 'bg-red-900',
  },
];

const HeroCarousel = () => {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % banners.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="mt-6 relative px-4">
      <div className="relative h-[200px] overflow-hidden rounded-[2rem] shadow-xl">
        <AnimatePresence mode="wait">
          <motion.div
            key={current}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.5, ease: 'easeInOut' }}
            className={`absolute inset-0 flex flex-col justify-center px-10 py-8 ${banners[current].bgColor} text-white`}
          >
            <div className="z-10 flex flex-col items-start gap-4">
              <span className="bg-white/20 px-4 py-1.5 rounded-full text-[10px] font-black tracking-widest border border-white/20 uppercase">
                {banners[current].badge}
              </span>
              <h2 className="text-3xl font-black leading-[1.1] max-w-[250px] uppercase italic tracking-tighter drop-shadow-lg">
                {banners[current].title}
              </h2>
              <p className="text-sm font-black tracking-tight drop-shadow-md text-white/90">
                {banners[current].discount}
              </p>
            </div>
            
            {/* Background Decorative Circles */}
            <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-48 h-48 bg-white/10 rounded-full blur-2xl" />
            <div className="absolute bottom-0 right-10 translate-y-1/2 w-40 h-40 bg-white/10 rounded-full blur-3xl shadow-white/10" />
            <div 
              className="absolute right-12 top-10 w-24 h-24 border-[12px] border-white/5 rounded-full"
            />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Pagination Dots */}
      <div className="flex justify-center gap-2 mt-4">
        {banners.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            className={`transition-all duration-300 h-2 rounded-full ${
              current === i ? 'w-8 bg-[#cd1927]' : 'w-2 bg-gray-200'
            }`}
          />
        ))}
      </div>
    </div>
  );
};

export default HeroCarousel;

