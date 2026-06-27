"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ChevronLeft, MapPin, Star, ArrowRight, Search, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function AllVendorsPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [allVendors, setAllVendors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchVendors = async () => {
      try {
        const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://103.189.89.112:5001';
        const res = await fetch(`${baseUrl}/api/vendors/`);
        if (res.ok) {
          const data = await res.json();
          const fallbackImages = [
            'https://images.unsplash.com/photo-1587293852726-70cdb56c2866?w=800&q=80',
            'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&q=80',
            'https://images.unsplash.com/photo-1558904541-efa843a96f09?w=800&q=80',
            'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=800&q=80',
            'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=800&q=80'
          ];
          const formatted = data.filter(v => v.status === 'Active').map((v, idx) => {
            const getArea = (addr) => {
              if (!addr) return '';
              const parts = addr.split(',').map(s => s.trim());
              const skip = ['cross', 'main', 'no', '#', 'flat', 'floor', 'shop', 'opp', 'near'];
              const good = parts.filter(p => !skip.some(w => p.toLowerCase().includes(w)) && !p.toLowerCase().includes('bangalore') && !p.toLowerCase().includes('bengaluru') && !p.match(/^\d+$/));
              const area = good.length > 0 ? good[good.length - 1] : parts[0];
              return area.length > 15 ? area.substring(0, 15) + '...' : area;
            };
            return {
            id: v.id.toString(),
            name: v.business_name || v.name,
            distance: v.address ? `${getArea(v.address)}, ${v.city || 'Bangalore'}` : (v.city || 'Bangalore'),
            rating: Number(v.mmp_rating || 4.5).toFixed(1),
            location: v.city || 'Bangalore',
            fallbackSrc: fallbackImages[idx % fallbackImages.length],
            image: v.shop_image_url ? (v.shop_image_url.startsWith('http') ? v.shop_image_url : `${baseUrl}${v.shop_image_url}`) : fallbackImages[idx % fallbackImages.length],
            category: v.category_name || 'Materials'
          };
        });
          setAllVendors(formatted);
        }
      } catch (err) {
        console.error('Error fetching vendors', err);
      } finally {
        setLoading(false);
      }
    };
    fetchVendors();
  }, []);



  const filteredVendors = allVendors.filter(v => 
    v.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    v.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-neutral-50 pb-24 font-poppins">
      
      {/* Premium Hero Section */}
      <div className="relative bg-[#111111] py-16 px-4 overflow-hidden shadow-2xl">
        <div className="absolute inset-0 border-b border-white/10" />
        <div className="max-w-7xl mx-auto relative z-10">
          <button onClick={() => router.back()} className="inline-flex items-center text-white/70 hover:text-white mb-6 uppercase tracking-widest text-xs font-bold transition-colors">
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back
          </button>
          
          <h1 className="text-4xl md:text-5xl font-black text-white tracking-tighter leading-tight mb-4">
            Discover <span className="text-[#cd1927]">Vendors.</span>
          </h1>
          <p className="text-white/60 text-lg max-w-xl font-medium">
            Browse through securely vetted partners, top local stores, and premium brands inside the Make My Propertyz network.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-20 -mt-6">
        
        <div className="bg-white rounded-2xl shadow-xl border border-neutral-100 p-4 mb-10">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
            <input
              type="text"
              placeholder="Search by vendor name or category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-neutral-50 rounded-xl outline-none font-medium text-sm border-transparent focus:ring-2 focus:ring-[#cd1927]/20"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {loading ? (
             <div className="col-span-full py-24 flex items-center justify-center">
                <Loader2 className="w-10 h-10 animate-spin text-[#cd1927]" />
             </div>
          ) : filteredVendors.map((vendor) => (
            <Link href={`/vendors/${vendor.id}`} key={vendor.id} className="group cursor-pointer">
              <div className="relative aspect-[4/3] rounded-[2rem] overflow-hidden shadow-lg border border-neutral-100 bg-neutral-100 hover:shadow-2xl transition-all hover:-translate-y-2">
                <img
                  src={vendor.image}
                  alt={vendor.name}
                  className="w-full h-full object-cover text-transparent group-hover:scale-105 transition-transform duration-700 bg-neutral-200"
                  onError={(e) => { 
                    e.currentTarget.onerror = null; 
                    e.currentTarget.src = vendor.fallbackSrc; 
                  }}
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent pointer-events-none"></div>

                <div className="absolute top-4 left-4 flex items-center bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/20">
                  <MapPin className="w-3 h-3 text-[#cd1927] mr-1.5" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-white">{vendor.distance}</span>
                </div>

                <div className="absolute bottom-4 left-4 right-4 z-10">
                  <h3 className="text-xl font-black text-white tracking-tight leading-tight group-hover:text-[#cd1927] transition-colors mb-1">{vendor.name}</h3>
                  <div className="flex items-center text-xs font-bold text-white/70 uppercase tracking-wider mb-4">
                    {vendor.location} · {vendor.category}
                  </div>

                  <div className="flex items-end justify-between">
                    <div className="flex items-center">
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      <span className="ml-1.5 text-sm font-black text-white">{vendor.rating}</span>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 group-hover:bg-[#cd1927] group-hover:border-[#cd1927] text-white transition-all">
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          ))}
          
          
          {!loading && filteredVendors.length === 0 && (
            <div className="col-span-full py-20 text-center">
               <h3 className="text-lg font-bold text-neutral-400">No vendors found matching "{searchQuery}".</h3>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
