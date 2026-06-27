"use client";

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Star, MapPin, BadgeCheck, ShieldCheck, ShoppingCart, Heart, 
  ArrowLeft, Search, Filter, Phone, MessageSquare, 
  ChevronRight, Package, Clock, Award, Info, Grid, List
} from 'lucide-react';
import { useCart } from '@/components/CartContext';
import { toast } from 'sonner';
import PriceDisplay from '@/components/PriceDisplay';

// Mock Vendors Data
  

const products = [
  { id: 'p1', name: 'Premium PPC Cement', price: 210, vendor: 'v1', category: 'materials', image: 'https://images.unsplash.com/photo-1517409249767-1bcf35e9c0fc?auto=format&fit=crop&q=95&w=1000', unit: 'Bag' },
  { id: 'p2', name: 'High-Strength Steel Bars', price: 450, vendor: 'v1', category: 'materials', image: 'https://images.unsplash.com/photo-1563725516-7fc1209b5523?auto=format&fit=crop&q=95&w=1000', unit: 'Metric Ton' },
  { id: 'p3', name: 'Precision Waterproofing', price: 320, vendor: 'v1', category: 'services', image: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&q=95&w=1000', unit: 'Sq Ft' },
  { id: 'p4', name: 'Red Facing Bricks', price: 12, vendor: 'v1', category: 'materials', image: 'https://images.unsplash.com/photo-1510255959955-46fd2ca3ad79?auto=format&fit=crop&q=95&w=1000', unit: 'Pcs' },
  { id: 'p5', name: 'Structural Consultation', price: 1500, vendor: 'v1', category: 'services', image: 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&q=95&w=1000', unit: 'Session' },
  { id: 'p6', name: 'Interior Lighting Kit', price: 2500, vendor: 'v1', category: 'materials', image: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&q=95&w=1000', unit: 'Bundle' },
];

export default function VendorShopProfile({ params: paramsPromise }) {
  const params = React.use(paramsPromise);
  const vendorId = params.id;
  
  const [vendor, setVendor] = useState(null);
  const [loading, setLoading] = useState(true);

  React.useEffect(() => {
    const fetchVendor = async () => {
      try {
        const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://103.189.89.112:5001';
        const res = await fetch(`${baseUrl}/api/vendors/`);
        if (res.ok) {
          const vData = await res.json();
          const v = vData.find(ven => ven.id.toString() === vendorId);
          if (v) {
            setVendor({
              id: v.id.toString(),
              name: v.business_name || v.name,
              rating: Number(v.mmp_rating || 4.5).toFixed(1),
              reviews: Math.floor(Math.random() * 200) + 12,
              distance: 'Local',
              banner: v.shop_image_url ? (v.shop_image_url.startsWith('http') ? v.shop_image_url : `${baseUrl}${v.shop_image_url}`) : 'https://images.unsplash.com/photo-1541888081-3091e6005720?auto=format&fit=crop&q=95&w=2000',
              locationString: v.address || v.city || 'Bangalore'
            });
          }
        }
      } catch (err) {
        console.error('Error fetching vendor details', err);
      } finally {
        setLoading(false);
      }
    };
    fetchVendor();
  }, [vendorId]);
  const { addToCart, toggleWishlist, wishlist } = useCart();
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesTab = activeTab === 'all' || p.category === activeTab;
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesTab && matchesSearch;
    });
  }, [activeTab, searchQuery]);

  const isInWishlist = (id) => wishlist?.some(w => w.id === id);

  return (
    <div className="min-h-screen bg-neutral-50 pb-24">
      {/* Premium Shop Header */}
      {loading ? (
        <div className="relative h-64 md:h-80 bg-neutral-900 group flex items-center justify-center">
            <span className="text-white/50 text-sm font-black tracking-widest uppercase">Loading Vendor...</span>
        </div>
      ) : !vendor ? (
        <div className="relative h-64 md:h-80 bg-neutral-900 group flex items-center justify-center">
            <span className="text-white/50 text-sm font-black tracking-widest uppercase items-center flex flex-col"><div className="text-4xl mb-2">😞</div>Vendor not found</span>
        </div>
      ) : (
      <div className="relative h-64 md:h-80 bg-neutral-900 group">
        <img 
          src={vendor?.banner || ''} 
          className="w-full h-full object-cover opacity-60 transition-transform duration-1000 group-hover:scale-105"
          alt={vendor?.name || 'Vendor'}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-neutral-900 via-neutral-900/40 to-transparent"></div>
        
        <div className="absolute inset-0 flex flex-col justify-end">
          <div className="max-w-7xl mx-auto w-full px-6 md:px-12 pb-10">
            <Link href="/" className="mb-6 inline-flex items-center text-white/70 hover:text-white transition-colors text-xs font-black uppercase tracking-widest">
              <ArrowLeft className="w-4 h-4 mr-2" /> Back to Discover
            </Link>
            
            <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-6">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <span className="bg-[#cd1927] text-white text-[10px] font-black uppercase tracking-[0.2em] px-3 py-1 rounded-full shadow-lg shadow-[#cd1927]/20">Verified Merchant</span>
                  <div className="flex items-center text-amber-400">
                    <Star className="w-3.5 h-3.5 fill-amber-400 mr-1" />
                    <span className="text-white text-xs font-bold">{vendor.rating} ({vendor.reviews} reviews)</span>
                  </div>
                </div>
                
                <h1 className="text-3xl md:text-5xl font-black text-white tracking-tighter mb-2 italic">
                  {vendor.name.toUpperCase()}.
                </h1>
                
                <div className="flex items-center text-white/70 text-sm font-medium">
                  <MapPin className="w-4 h-4 mr-2 text-[#cd1927]" />
                  <span>{vendor.locationString} · </span>
                  <span className="text-[#cd1927] ml-1 font-bold">{vendor.distance}</span>
                </div>
              </div>
              
              <div className="flex gap-3">
                <button className="bg-white text-neutral-900 px-6 py-3.5 rounded-[1.2rem] text-sm font-black uppercase tracking-widest hover:bg-[#cd1927] hover:text-white transition-all duration-300 shadow-xl flex items-center gap-3">
                  <MessageSquare className="w-4 h-4" /> Message
                </button>
                <button className="bg-[#cd1927] text-white p-3.5 rounded-[1.2rem] hover:bg-[#a3141f] transition-all duration-300 shadow-xl flex items-center justify-center">
                  <Phone className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      )}

      <div className="max-w-7xl mx-auto px-6 md:px-12 mt-12 grid grid-cols-1 lg:grid-cols-12 gap-12">
        
        {/* Discovery Sidebar */}
        <aside className="lg:col-span-3 space-y-8">
          <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-neutral-100">
            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-[#cd1927] mb-6">Discovery Catalog</h3>
            
            <nav className="flex flex-col space-y-2">
              {[
                { id: 'all', name: 'Everything', count: products.length },
                { id: 'materials', name: 'Construction Materials', count: products.filter(p => p.category === 'materials').length },
                { id: 'services', name: 'Professional Services', count: products.filter(p => p.category === 'services').length },
              ].map((category) => (
                <button
                  key={category.id}
                  onClick={() => setActiveTab(category.id)}
                  className={`group relative flex items-center justify-between p-4 rounded-2xl transition-all duration-500 font-bold text-sm text-left ${
                    activeTab === category.id 
                    ? 'bg-[#cd1927] text-white shadow-lg shadow-[#cd1927]/20 scale-[1.02]' 
                    : 'bg-neutral-50 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 border border-transparent hover:border-neutral-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-1.5 h-1.5 rounded-full transition-colors ${activeTab === category.id ? 'bg-white' : 'bg-neutral-300 group-hover:bg-[#cd1927]'}`}></div>
                    <span>{category.name}</span>
                  </div>
                  <span className={`text-[10px] font-black opacity-60 ${activeTab === category.id ? 'text-white' : 'text-neutral-400'}`}>0{category.count}</span>
                </button>
              ))}
            </nav>
            
            <div className="mt-10 p-6 bg-[#cd1927]/5 rounded-[1.5rem] border border-[#cd1927]/10">
              <div className="flex items-center gap-3 mb-3">
                <ShieldCheck className="w-5 h-5 text-[#cd1927]" />
                <span className="text-xs font-black uppercase tracking-widest text-[#cd1927]">Vendor Trust</span>
              </div>
              <p className="text-[11px] font-medium text-neutral-600 leading-relaxed italic">"Always committed to high-quality standards and timely deliveries."</p>
            </div>
          </div>
        </aside>

        {/* Inventory View */}
        <main className="lg:col-span-9 space-y-8">
          
          {/* Controls Bar */}
          <div className="bg-white rounded-[2rem] p-4 shadow-sm border border-neutral-100 flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="relative w-full md:w-96">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
              <input 
                type="text" 
                placeholder="Search vendor inventory..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-neutral-50 border-transparent rounded-[1.2rem] text-sm font-medium placeholder:text-neutral-400 focus:ring-2 focus:ring-[#cd1927]/20 focus:border-[#cd1927]/20 transition-all outline-none"
              />
            </div>
            
            <div className="flex items-center gap-4 w-full md:w-auto">
              <div className="h-10 w-px bg-neutral-100 hidden md:block"></div>
              <div className="flex items-center bg-neutral-50 px-3 py-2 rounded-xl border border-neutral-100 flex-grow md:inline-flex">
                <span className="text-[10px] font-black uppercase tracking-widest text-neutral-400 mr-4">Result Mode</span>
                <div className="flex gap-2">
                  <button className="p-1.5 bg-white shadow-sm border border-neutral-100 rounded-lg text-[#cd1927]"><Grid className="w-4 h-4" /></button>
                  <button className="p-1.5 text-neutral-400 hover:text-neutral-900"><List className="w-4 h-4" /></button>
                </div>
              </div>
            </div>
          </div>

          {/* Product Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            <AnimatePresence mode="popLayout">
              {filteredProducts.map((product) => (
                <motion.div
                  key={product.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="card-mmp group bg-white"
                >
                  <div className="aspect-[4/3] relative overflow-hidden bg-neutral-100">
                    <img 
                      src={product.image} 
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    
                    <div className="absolute top-4 right-4 z-10">
                      <button 
                        onClick={() => {
                          const productToWishlist = {
                            ...product,
                            vendor_id: vendorId
                          };
                          toggleWishlist(productToWishlist);
                          toast.info(isInWishlist(product.id) ? 'Removed from wishlist' : 'Saved to wishlist');
                        }}
                        className={`w-10 h-10 rounded-xl backdrop-blur-md flex items-center justify-center transition-all ${
                          isInWishlist(product.id) 
                          ? 'bg-[#cd1927] text-white shadow-lg shadow-[#cd1927]/40' 
                          : 'bg-white/90 text-neutral-400 hover:text-[#cd1927] border border-neutral-100'
                        }`}
                      >
                        <Heart className="w-4 h-4" fill={isInWishlist(product.id) ? "currentColor" : "none"} />
                      </button>
                    </div>

                    <div className="absolute bottom-4 left-4">
                      <span className="bg-neutral-900/80 backdrop-blur-md text-white text-[9px] font-black uppercase tracking-widest px-2.5 py-1.5 rounded-lg border border-white/10">
                        In Stock
                      </span>
                    </div>
                  </div>

                  <div className="p-6">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-black text-neutral-900 tracking-tight text-lg leading-tight group-hover:text-[#cd1927] transition-all line-clamp-2">{product.name}</h4>
                    </div>
                    
                    <div className="flex items-center text-[10px] font-black uppercase tracking-widest text-[#cd1927] mb-6">
                      <Package className="w-3 h-3 mr-1.5" />
                      {product.category}
                    </div>

                    <div className="w-full h-px bg-neutral-100 mb-6"></div>

                    <div className="flex items-end justify-between">
                      <div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-neutral-400 block mb-1">Price</span>
                        <PriceDisplay price={product.price} unit={product.unit} size="default" />
                      </div>

                      <button 
                        onClick={() => {
                          const productToCart = {
                            ...product,
                            vendor_id: vendorId
                          };
                          addToCart(productToCart);
                        }}
                        className="btn-mmp-primary !px-6 !py-3 flex items-center gap-3 active:scale-95"
                      >
                        <ShoppingCart className="w-4 h-4" /> Add
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {filteredProducts.length === 0 && (
            <div className="py-24 text-center">
              <div className="w-20 h-20 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-6 text-neutral-300">
                <Info className="w-8 h-8" />
              </div>
              <h4 className="text-xl font-black text-neutral-800 tracking-tight mb-2">No items found.</h4>
              <p className="text-neutral-500 font-medium max-w-sm mx-auto">Try adjusting your search query or selecting a different category from the discovery catalog.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
