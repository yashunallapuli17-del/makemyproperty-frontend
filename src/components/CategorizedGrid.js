'use client';

import React from 'react';
import Link from 'next/link';

const CategorizedGrid = ({ title, type, items, showSeeAll = true }) => {
  return (
    <section className="mt-8 px-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold tracking-tight text-gray-900">{title}</h2>
        {showSeeAll && (
          <Link href={`/${title.toLowerCase().replace(' ', '-')}`} className="text-xs font-bold text-[#cd1927] uppercase tracking-wider hover:opacity-80 transition-opacity">
            See All
          </Link>
        )}
      </div>

      <div className="grid grid-cols-4 gap-4">
        {items.map((item, idx) => (
          <div key={idx} className="flex flex-col items-center gap-2 group">
            {type === 'rounded' ? (
              <div className="w-16 h-16 rounded-3xl overflow-hidden shadow-sm shadow-gray-200 group-hover:scale-105 transition-transform">
                <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
              </div>
            ) : (
              <div className="w-16 h-16 rounded-2xl overflow-hidden shadow-sm shadow-gray-200 group-hover:scale-105 transition-transform">
                <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
              </div>
            )}
            <p className="text-[10px] font-black text-center text-gray-700 leading-[1] mt-1 uppercase tracking-tight truncate w-full">
              {item.title}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
};

export default CategorizedGrid;

