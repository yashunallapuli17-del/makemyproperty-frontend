"use client";

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ArrowLeft, LayoutGrid, Sparkles, Loader2, ChevronRight, Filter } from 'lucide-react';

// ── Offline fallback — shown when backend is unreachable ─────────────────────
const FALLBACK_CATEGORIES = [
  { id: '1',  name: 'Adhesives',     image_url: 'https://images.unsplash.com/photo-1507641029285-b9f19ca7b5cd?w=600&q=80' },
  { id: '2',  name: 'Aggregates',    image_url: 'https://images.unsplash.com/photo-1508249051566-07f7c461aaab?w=600&q=80' },
  { id: '3',  name: 'Aluminum',      image_url: 'https://images.unsplash.com/photo-1563725516-7fc1209b5523?w=600&q=80' },
  { id: '4',  name: 'Bricks',        image_url: 'https://images.unsplash.com/photo-1510255959955-46fd2ca3ad79?w=600&q=80' },
  { id: '5',  name: 'Cement',        image_url: 'https://images.unsplash.com/photo-1517409249767-1bcf35e9c0fc?w=600&q=80' },
  { id: '6',  name: 'Construction',  image_url: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=600&q=80' },
  { id: '7',  name: 'Electrical',    image_url: 'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?w=600&q=80' },
  { id: '8',  name: 'Finance',       image_url: 'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=600&q=80' },
  { id: '9',  name: 'Fixtures',      image_url: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=600&q=80' },
  { id: '10', name: 'Interiors',     image_url: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=600&q=80' },
  { id: '11', name: 'Landscaping',   image_url: 'https://images.unsplash.com/photo-1558904541-efa843a96f0f?w=600&q=80' },
  { id: '12', name: 'Legal',         image_url: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=600&q=80' },
  { id: '13', name: 'Maintenance',   image_url: 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=600&q=80' },
  { id: '14', name: 'Plumbing',      image_url: 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?w=600&q=80' },
  { id: '15', name: 'Property Mgmt', image_url: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=600&q=80' },
  { id: '16', name: 'Glass',         image_url: 'https://images.unsplash.com/photo-1533106497176-45ae19e74ad2?w=600&q=80' },
  { id: '17', name: 'Granite',       image_url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&q=80' },
  { id: '18', name: 'Painting',      image_url: 'https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=600&q=80' },
];

function CategoriesContent() {
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get('search') || '';
  
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [usingFallback, setUsingFallback] = useState(false);
  const [searchQuery, setSearchQuery] = useState(initialSearch);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 6000); // 6s timeout
        const response = await fetch('/api/proxy/categories', { signal: controller.signal });
        clearTimeout(timer);
        if (response.ok) {
          const data = await response.json();
          if (Array.isArray(data) && data.length > 0) {
            setCategories(data);
            setUsingFallback(false);
            setError(null);
            return;
          }
        }
        throw new Error('Empty or invalid response');
      } catch (err) {
        console.warn('Categories API unavailable, using fallback data:', err.message);
        setCategories(FALLBACK_CATEGORIES);
        setUsingFallback(true);
        setError(null); // Don't show error — show fallback data instead
      } finally {
        setLoading(false);
      }
    };
    fetchCategories();
  }, []);

  const filteredCategories = categories.filter(cat => 
    cat?.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://103.189.89.112:5001';

  return (
    <div className="min-h-screen bg-[#FDFDFD] pb-20">
      {/* Header Section */}
      <div className="bg-[#cd1927] pt-24 pb-8 px-4 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
          <div className="absolute top-[-10%] right-[-5%] w-[400px] h-[400px] bg-white rounded-full blur-[100px]"></div>
          <div className="absolute bottom-[-20%] left-[-10%] w-[300px] h-[300px] bg-black rounded-full blur-[80px]"></div>
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
          <Link href="/" className="inline-flex items-center text-white/80 hover:text-white mb-8 transition-colors text-xs font-black uppercase tracking-widest">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Home
          </Link>
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <LayoutGrid className="w-5 h-5 text-white/60" />
                <span className="text-white/60 font-black text-[10px] uppercase tracking-[0.4em]">Browse All</span>
              </div>
              <h1 className="text-4xl md:text-6xl font-black text-white tracking-tighter uppercase italic line-height-1">
                Explore <span className="text-white/40">Categories.</span>
              </h1>
              <p className="text-white/70 max-w-xl mt-6 font-medium text-sm md:text-md leading-relaxed">
                Discover the finest selection of quality construction materials and expert property services in Bangalore, all verified for excellence.
              </p>
            </div>

            {/* Search Bar - Integrated in Header */}
            <div className="w-full md:w-96 relative group">
              <input
                type="text"
                placeholder="Find a category..."
                className="w-full bg-white/10 border border-white/20 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-white/30 transition-all font-bold backdrop-blur-md"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/50" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 relative z-20">
        <div className="bg-white rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.05)] border border-neutral-100 p-6 md:p-8">
          
          {loading ? (
            <div className="flex flex-col items-center justify-center py-32 space-y-4">
              <Loader2 className="w-10 h-10 text-[#cd1927] animate-spin" />
              <p className="text-neutral-400 font-black uppercase tracking-widest text-xs">Loading Categories...</p>
            </div>
          ) : error ? (
            <div className="py-20 text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-red-50 rounded-full mb-6">
                <Filter className="w-8 h-8 text-red-500" />
              </div>
              <h3 className="text-xl font-black text-neutral-800 mb-2">Oops! Something went wrong</h3>
              <p className="text-neutral-500 font-medium mb-8">{error}</p>
              <button 
                onClick={() => window.location.reload()}
                className="bg-[#cd1927] text-white px-8 py-3 rounded-xl font-bold shadow-lg hover:bg-red-700 transition-all"
              >
                Try Again
              </button>
            </div>
          ) : filteredCategories.length === 0 ? (
            <div className="py-32 text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-neutral-50 rounded-full mb-6">
                <Search className="w-8 h-8 text-neutral-300" />
              </div>
              <h3 className="text-xl font-black text-neutral-800 mb-2">No categories found</h3>
              <p className="text-neutral-500 font-medium italic">We couldn't find anything matching "{searchQuery}"</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 md:gap-8">
              {filteredCategories.map((item, index) => (
                <motion.div
                  key={item.id || index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Link 
                    href={`/category/${item.name.toLowerCase()}`}
                    className="relative group block w-full aspect-[4/5] rounded-[2rem] overflow-hidden shadow-md hover:shadow-2xl hover:shadow-[#cd1927]/20 transition-all duration-500 hover:-translate-y-2 border border-neutral-100"
                  >
                    <img 
                      src={item.image_url ? (item.image_url.startsWith('http') ? item.image_url : `${baseUrl}${item.image_url}`) : `https://image.pollinations.ai/prompt/${item.name ? encodeURIComponent(item.name + ' premium construction material') : 'construction%20material'}?width=600&height=600&nologo=true`} 
                      alt={item.name} 
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-[cubic-bezier(0.25,0.46,0.45,0.94)]" 
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = `https://image.pollinations.ai/prompt/${item.name ? encodeURIComponent(item.name + ' premium construction material') : 'construction%20material'}?width=600&height=600&nologo=true`;
                      }}
                    />

                    {/* Gradient Overlays */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent"></div>
                    <div className="absolute inset-0 bg-gradient-to-t from-[#cd1927]/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

                    <div className="absolute bottom-0 left-0 right-0 p-6 flex flex-col justify-end">
                      <div className="flex items-center space-x-2 text-[#cd1927] mb-2 opacity-0 group-hover:opacity-100 transition-all -translate-x-4 group-hover:translate-x-0">
                        <Sparkles className="w-3 h-3 fill-[#cd1927]" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-white">Verified Shop</span>
                      </div>
                      
                      <h3 className="text-lg md:text-xl font-black text-white tracking-tight leading-tight group-hover:translate-x-1 transition-transform duration-300">
                        {item.name}
                      </h3>

                      <div className="flex items-center justify-between mt-4">
                        <div className="h-0.5 bg-white/20 w-8 overflow-hidden">
                          <div className="h-full bg-white w-full -translate-x-full group-hover:translate-x-0 transition-transform duration-500"></div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-white opacity-0 group-hover:opacity-100 -translate-x-4 group-hover:translate-x-0 transition-all" />
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function CategoriesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FDFDFD] flex items-center justify-center"><Loader2 className="w-10 h-10 text-[#cd1927] animate-spin" /></div>}>
      <CategoriesContent />
    </Suspense>
  );
}
