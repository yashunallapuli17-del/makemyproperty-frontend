"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Heart, Trash2, ArrowRight, Home, ShoppingCart, Package, Building2 } from 'lucide-react';
import { useCart } from '@/components/CartContext';
import { useAuth } from '@/components/AuthContext';
import { useRouter } from 'next/navigation';
import PropertyCard from '@/components/PropertyCard';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

// ── Product card shown inside wishlist ──────────────────────────────────────
const ProductWishlistCard = ({ item, onRemove, onAddToCart }) => (
  <div className="flex flex-col h-full bg-white rounded-[2rem] overflow-hidden shadow-sm border border-neutral-100 hover:shadow-xl hover:shadow-[#cd1927]/8 transition-all duration-300 group">
    {/* Image */}
    <div className="aspect-[4/3] overflow-hidden relative bg-neutral-100">
      <img
        src={item.image || item.image_url || 'https://images.unsplash.com/photo-1541888081-3091e6005720?auto=format&fit=crop&q=80'}
        alt={item.name}
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
        onError={(e) => { e.currentTarget.src = 'https://images.unsplash.com/photo-1541888081-3091e6005720?auto=format&fit=crop&q=80'; }}
      />
      {/* Remove from wishlist */}
      <button
        onClick={(e) => { e.preventDefault(); onRemove(item); }}
        className="absolute top-4 right-4 z-10 p-2.5 bg-white/90 backdrop-blur-sm rounded-full text-[#cd1927] hover:bg-white hover:scale-110 transition-all shadow-md"
        aria-label="Remove from wishlist"
      >
        <Heart fill="currentColor" strokeWidth={1} className="w-5 h-5" />
      </button>
      {/* Product badge */}
      <div className="absolute top-4 left-4 z-10">
        <span className="bg-white/90 backdrop-blur-sm text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg shadow-sm text-neutral-700 flex items-center gap-1">
          <Package className="w-3 h-3" /> Product
        </span>
      </div>
    </div>

    {/* Body */}
    <div className="p-6 flex flex-col flex-1">
      <h4 className="text-lg font-black text-neutral-900 leading-tight mb-1 line-clamp-2">{item.name}</h4>
      {item.vendor && (
        <p className="text-neutral-400 text-xs font-semibold mb-4">
          By <span className="font-bold text-neutral-700">{item.vendor}</span>
        </p>
      )}

      <div className="mt-auto pt-4 border-t border-neutral-100 flex items-end justify-between gap-3">
        <div>
          <span className="text-[10px] text-neutral-400 font-bold uppercase tracking-widest block mb-1">Price</span>
          <div className="text-2xl font-black text-neutral-900">₹{parseFloat(item.price || 0).toLocaleString('en-IN')}</div>
        </div>
        <button
          onClick={(e) => { e.preventDefault(); onAddToCart(item); }}
          className="flex items-center gap-2 bg-[#cd1927] hover:bg-[#a3141f] text-white px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest shadow-lg shadow-[#cd1927]/20 transition-all hover:-translate-y-0.5"
          aria-label="Add to cart"
        >
          <ShoppingCart className="w-4 h-4" />
          Add to Cart
        </button>
      </div>
    </div>
  </div>
);

// ── Main Page ────────────────────────────────────────────────────────────────
export default function WishlistPage() {
  const { wishlist, toggleWishlist, addToCart } = useCart() || { wishlist: [], toggleWishlist: () => {}, addToCart: () => {} };
  const { user, loading } = useAuth();
  const router = useRouter();

  // Tab: 'all' | 'properties' | 'products'
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    if (!loading && !user) {
      toast.error('Please login to view your wishlist');
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-50">
        <div className="w-10 h-10 border-4 border-[#cd1927] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) return null;

  // Separate properties vs products
  const properties = wishlist.filter(item => Boolean(item.title));
  const products   = wishlist.filter(item => !item.title);

  const displayedItems =
    activeTab === 'properties' ? properties :
    activeTab === 'products'   ? products   :
    wishlist;

  const tabs = [
    { key: 'all',        label: 'All',        count: wishlist.length },
    { key: 'properties', label: 'Properties', count: properties.length, icon: Building2 },
    { key: 'products',   label: 'Products',   count: products.length,   icon: Package },
  ];

  const clearAll = () => {
    displayedItems.forEach(item => toggleWishlist(item));
    toast.success(`${activeTab === 'all' ? 'Wishlist' : activeTab === 'properties' ? 'Properties' : 'Products'} cleared`);
  };

  return (
    <div className="min-h-screen bg-neutral-50">

      {/* ── Hero Banner ─────────────────────────────────────────────────── */}
      <div className="bg-gradient-to-br from-[#cd1927] via-[#cd1927] to-[#8a0f1a] text-white py-14 px-4 relative overflow-hidden">
        {/* Decorative blobs */}
        <div className="absolute top-0 right-0 w-72 h-72 bg-white/10 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/4 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full blur-[80px] translate-y-1/2 -translate-x-1/4 pointer-events-none" />

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="flex items-center gap-4 mb-2">
            <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
              <Heart fill="white" stroke="white" className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-black tracking-tight">My Wishlist</h1>
              <p className="text-white/70 text-sm font-medium mt-0.5">
                {wishlist.length === 0
                  ? 'Nothing saved yet'
                  : `${wishlist.length} ${wishlist.length === 1 ? 'item' : 'items'} saved · ${properties.length} propert${properties.length === 1 ? 'y' : 'ies'} · ${products.length} product${products.length === 1 ? '' : 's'}`}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">

        {wishlist.length === 0 ? (
          /* ── Empty State ──────────────────────────────────────────────── */
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="flex flex-col items-center justify-center py-28 text-center"
          >
            <div className="relative mb-8">
              <div className="w-28 h-28 rounded-full bg-red-50 flex items-center justify-center">
                <Heart className="w-14 h-14 text-[#cd1927]/20" strokeWidth={1.5} />
              </div>
              <span className="absolute -top-1 -right-1 w-8 h-8 bg-white rounded-full shadow-md flex items-center justify-center text-lg border border-neutral-100">
                😔
              </span>
            </div>
            <h2 className="text-2xl font-black text-neutral-800 mb-3">Nothing saved yet</h2>
            <p className="text-neutral-400 font-medium max-w-sm mb-8 text-sm leading-relaxed">
              Tap the heart icon on any property or product to save it here for quick access later.
            </p>
            <div className="flex gap-3 flex-wrap justify-center">
              <Link
                href="/"
                className="inline-flex items-center gap-2 bg-[#cd1927] text-white font-black text-sm uppercase tracking-widest px-7 py-3.5 rounded-xl hover:bg-[#b0161f] transition-all hover:-translate-y-0.5 shadow-lg shadow-red-200"
              >
                <Home className="w-4 h-4" />
                Browse Properties
              </Link>
              <Link
                href="/categories"
                className="inline-flex items-center gap-2 bg-white border-2 border-neutral-200 text-neutral-800 font-black text-sm uppercase tracking-widest px-7 py-3.5 rounded-xl hover:border-[#cd1927]/40 transition-all hover:-translate-y-0.5"
              >
                <Package className="w-4 h-4" />
                Shop Materials
              </Link>
            </div>
          </motion.div>
        ) : (
          <>
            {/* ── Tab Bar ─────────────────────────────────────────────── */}
            <div className="flex items-center gap-3 mb-8 overflow-x-auto pb-1">
              {tabs.map(tab => {
                const Icon = tab.icon;
                const active = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-black text-sm transition-all whitespace-nowrap border ${
                      active
                        ? 'bg-[#cd1927] text-white border-[#cd1927] shadow-lg shadow-[#cd1927]/20'
                        : 'bg-white text-neutral-600 border-neutral-200 hover:border-[#cd1927]/30 hover:text-[#cd1927]'
                    }`}
                  >
                    {Icon && <Icon className="w-4 h-4" />}
                    {tab.label}
                    <span className={`text-xs px-2 py-0.5 rounded-full font-black ${
                      active ? 'bg-white/30 text-white' : 'bg-neutral-100 text-neutral-500'
                    }`}>
                      {tab.count}
                    </span>
                  </button>
                );
              })}

              {/* Spacer + Clear button */}
              <div className="ml-auto flex-shrink-0">
                {displayedItems.length > 0 && (
                  <button
                    onClick={clearAll}
                    className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-red-500 hover:text-red-700 transition-colors px-4 py-2.5 rounded-xl hover:bg-red-50 border border-transparent hover:border-red-100"
                  >
                    <Trash2 className="w-4 h-4" />
                    Clear
                  </button>
                )}
              </div>
            </div>

            {/* ── Empty tab state ──────────────────────────────────────── */}
            {displayedItems.length === 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="py-20 text-center bg-white rounded-[2rem] border border-neutral-100"
              >
                <div className="w-16 h-16 bg-neutral-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  {activeTab === 'properties'
                    ? <Building2 className="w-8 h-8 text-neutral-300" />
                    : <Package className="w-8 h-8 text-neutral-300" />
                  }
                </div>
                <h3 className="text-lg font-black text-neutral-700 mb-2">
                  No {activeTab === 'properties' ? 'properties' : 'products'} saved
                </h3>
                <p className="text-neutral-400 text-sm font-medium">
                  Switch to another tab or start saving items.
                </p>
              </motion.div>
            )}

            {/* ── Grid ─────────────────────────────────────────────────── */}
            {displayedItems.length > 0 && (
              <>
                <p className="text-neutral-500 text-sm font-semibold mb-5">
                  Showing <span className="text-neutral-900 font-black">{displayedItems.length}</span>{' '}
                  {activeTab === 'all' ? 'saved item' : activeTab === 'properties' ? 'propert' : 'product'}
                  {displayedItems.length === 1
                    ? (activeTab === 'properties' ? 'y' : activeTab === 'products' ? '' : '')
                    : (activeTab === 'properties' ? 'ies' : activeTab === 'products' ? 's' : 's')}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  <AnimatePresence mode="popLayout">
                    {displayedItems.map((item, index) => {
                      const isProperty = Boolean(item.title);
                      return (
                        <motion.div
                          key={item.id || index}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          transition={{ duration: 0.3, delay: index * 0.04 }}
                          layout
                        >
                          {isProperty ? (
                            <PropertyCard property={item} />
                          ) : (
                            <ProductWishlistCard
                              item={item}
                              onRemove={(it) => {
                                toggleWishlist(it);
                                toast.success('Removed from wishlist');
                              }}
                              onAddToCart={(it) => {
                                addToCart(it);
                                toast.success('Added to Cart!');
                              }}
                            />
                          )}
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>

                {/* ── Browse More CTA ──────────────────────────────────── */}
                <div className="mt-14 flex flex-col sm:flex-row gap-4 justify-center items-center">
                  <Link
                    href="/"
                    className="inline-flex items-center gap-2 text-sm font-black text-[#cd1927] uppercase tracking-widest hover:underline group"
                  >
                    <Home className="w-4 h-4" />
                    Browse Properties
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                  <span className="hidden sm:block text-neutral-300">·</span>
                  <Link
                    href="/cart"
                    className="inline-flex items-center gap-2 text-sm font-black text-neutral-700 uppercase tracking-widest hover:text-[#cd1927] group"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    View Cart
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
