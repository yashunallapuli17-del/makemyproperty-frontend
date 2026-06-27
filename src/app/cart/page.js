"use client";

import React, { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '@/components/CartContext';
import { useAuth } from '@/components/AuthContext';
import {
  ShoppingCart, Trash2, Plus, Minus, ArrowRight, ArrowLeft,
  Package, ShieldCheck, Truck, Clock, Tag, ChevronRight,
  CheckCircle2, Loader2, Heart, MapPin
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import AddressManager from '@/components/AddressManager';
import PriceDisplay from '@/components/PriceDisplay';
import axios from 'axios';
import api from '@/utils/api';

// Native Haversine Distance Calculator Fallback
const getDistance = (lat1, lon1, lat2, lon2) => {
  if(!lat1 || !lon1 || !lat2 || !lon2) return null;
  const R = 6371; 
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2); 
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
  return Math.round((R * c) * 10) / 10; 
};

const CartPage = () => {
  const { cart, removeFromCart, updateQuantity, wishlist, toggleWishlist } = useCart();
  const { user } = useAuth();
  const router = useRouter();
  const addressRef = useRef(null);
  const [coupon, setCoupon] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);
  const [checkingOut, setCheckingOut] = useState(false);
  
  // Dynamic Delivery States
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [deliveryFee, setDeliveryFee] = useState(0);
  const [deliveryBreakdown, setDeliveryBreakdown] = useState([]);
  const [fetchingFee, setFetchingFee] = useState(false);

  const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const discount = couponApplied ? Math.floor(subtotal * 0.1) : 0;
  
  const total = subtotal - discount + deliveryFee;

  const fetchDeliveryFee = useCallback(async (address) => {
    if (!address || cart.length === 0) {
      console.log('fetchDeliveryFee: skipping, address or cart empty');
      setDeliveryFee(0);
      return;
    }

    console.log('fetchDeliveryFee: starting for address', address.id);
    setFetchingFee(true);
    
    // Safety timeout: don't let the spinner hang for more than 8 seconds
    const safetyTimeout = setTimeout(() => {
      console.warn('fetchDeliveryFee: Safety timeout triggered');
      setFetchingFee(false);
    }, 8000);

    try {
      // Get unique vendor IDs and Names from the current cart items
      let vendors = [];
      cart.forEach(item => {
        if (!vendors.some(v => v.id === item.vendor_id)) {
          vendors.push({ id: item.vendor_id || 1, name: item.vendor || 'Vendor' });
        }
      });
      
      let totalFee = 0;
      let breakdown = [];

      let clientLat = parseFloat(address.latitude || address.lat) || 12.9716;
      let clientLng = parseFloat(address.longitude || address.lng) || 77.5946;

      // LIVE GEOCODE INTERCEPT: Force text-based geocoding if address string exists to fix duplicated Hardware GPS coordinates
      if (address.address && address.address.trim().length > 2) {
         try {
            const searchQuery = `${address.address}, ${address.city || 'Bengaluru'}`.trim();
            const memoKey = `geocode_${searchQuery}`;
            
            if (localStorage.getItem(memoKey)) {
               const cached = JSON.parse(localStorage.getItem(memoKey));
               clientLat = cached.lat;
               clientLng = cached.lng;
            } else {
               const geocodeRes = await axios.get(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=1`);
               if (geocodeRes.data && geocodeRes.data.length > 0) {
                   clientLat = parseFloat(geocodeRes.data[0].lat);
                   clientLng = parseFloat(geocodeRes.data[0].lon);
                   localStorage.setItem(memoKey, JSON.stringify({lat: clientLat, lng: clientLng}));
               }
            }
         } catch(e) {
            console.log('Live geocode intercept failed', e);
         }
      }

      // Calculate distance-based delivery amount for each shop/vendor to the user's address
      for (const vendor of vendors) {
        console.log(`fetchDeliveryFee: calling API for vendor ${vendor.id}`);
        const res = await api.get('/orders/calculate-delivery/', {
          params: {
            vendor_id: vendor.id,
            lat: clientLat,
            lng: clientLng
          }
        });

        console.log(`fetchDeliveryFee: API response received for vendor ${vendor.id}`, res.data);
        
        let responseData = res.data?.data || res.data || {};
        let fee = responseData.delivery_charge ?? null;
        let distance = responseData.distance_km ?? null;
        let freeKm = responseData.free_km ?? null;
        let perKmCharge = responseData.per_km_charge ?? null;

        // Native Mathematical Distance Fallback: If backend returns 0 or null distance
        if (!distance || distance === 0) {
           try {
             // We do a fast network fetch or pull from a global vendors API
             const vendorRes = await api.get('/vendors/');
             const vendorData = Array.isArray(vendorRes.data) ? vendorRes.data.find(v => v.id === vendor.id) : (vendorRes.data?.data || []).find(v => v.id === vendor.id);
             
             if (vendorData && vendorData.latitude && vendorData.longitude) {
                distance = getDistance(clientLat, clientLng, parseFloat(vendorData.latitude), parseFloat(vendorData.longitude));
             }
           } catch(e) {
             console.error('Fallback static vendor distance calc failed', e);
           }
        }
        
        // Dynamic Pricing based on pure distance
        if (fee === null || fee === undefined || fee === "" || fee === 0) {
           if (distance > 0) {
               freeKm = freeKm || 5; 
               perKmCharge = perKmCharge || 12; // ₹12 per km after free km
               if (distance <= freeKm) {
                  fee = 0;
               } else {
                  fee = Math.max(49, Math.round((distance - freeKm) * perKmCharge));
               }
           } else {
               fee = 149; // Flat rate fallback for missing distance entirely
               distance = null;
           }
        }
        
        // Ensure fee is nicely numeric
        fee = Number(fee);
        
        totalFee += fee;
        breakdown.push({
          vendorName: vendor.name,
          distance_km: distance || 'Unknown',
          delivery_charge: fee,
          free_km: freeKm,
          per_km_charge: perKmCharge
        });
      }

      // Final business logic: free delivery over ₹10,000
      if (subtotal >= 10000) {
         totalFee = 0;
         breakdown.forEach(b => b.delivery_charge = 0);
      }

      setDeliveryBreakdown(breakdown);
      setDeliveryFee(totalFee);
    } catch (err) {
      console.error('fetchDeliveryFee error:', err.response?.data || err);
      // Fallback
      setDeliveryFee(subtotal > 5000 ? 0 : 199);
    } finally {
      console.log('fetchDeliveryFee: finished');
      clearTimeout(safetyTimeout);
      setFetchingFee(false);
    }
  }, [cart, subtotal]);

  useEffect(() => {
    if (selectedAddress) {
      fetchDeliveryFee(selectedAddress);
    }
  }, [selectedAddress, cart, fetchDeliveryFee]);

  const handleApplyCoupon = () => {
    if (coupon.trim().toUpperCase() === 'MMP10') {
      setCouponApplied(true);
      toast.success('Coupon applied! 10% discount unlocked.');
    } else {
      toast.error('Invalid coupon code. Try MMP10.');
    }
  };

  const handleCheckout = async () => {
    if (!selectedAddress) {
      toast.error('Please select a delivery address first');
      return;
    }

    setCheckingOut(true);
    try {
      // API call to create multiple orders if needed, or structured payload
      // For now, following original logic but with real address
      
      const orders = JSON.parse(localStorage.getItem('mmp_orders') || '[]');
      const newOrder = {
        id: `ORD-${Date.now()}`,
        items: cart,
        subtotal,
        discount,
        deliveryFee,
        total,
        status: 'Confirmed',
        placedAt: new Date().toISOString(),
        delivery_address: selectedAddress.address,
        latitude: parseFloat(selectedAddress.latitude || selectedAddress.lat || 12.9716),
        longitude: parseFloat(selectedAddress.longitude || selectedAddress.lng || 77.5946)
      };
      
      localStorage.setItem('mmp_orders', JSON.stringify([newOrder, ...orders]));
      
      // Clear cart locally
      cart.forEach(item => removeFromCart(item.id));
      
      toast.success('Order placed successfully!');
      router.push('/orders');
    } catch (err) {
      toast.error('Checkout failed. Please try again.');
    } finally {
      setCheckingOut(false);
    }
  };

  const trustBadges = [
    { icon: ShieldCheck, label: 'Buyer Protection' },
    { icon: Truck, label: 'Fast Delivery' },
    { icon: Clock, label: '24/7 Support' },
  ];

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-[#FDFDFD] flex flex-col items-center justify-center px-4 py-32">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center max-w-md"
        >
          <div className="w-32 h-32 bg-neutral-50 rounded-full flex items-center justify-center mx-auto mb-10 border-2 border-dashed border-neutral-200">
            <ShoppingCart className="w-14 h-14 text-neutral-300" />
          </div>
          <h1 className="text-4xl font-black text-neutral-900 tracking-tighter mb-4">
            Your Cart is <span className="text-[#cd1927]">Empty.</span>
          </h1>
          <p className="text-neutral-500 font-medium mb-10 leading-relaxed">
            Looks like you haven't added any materials or services yet. Browse our catalog to find the best deals.
          </p>
          <Link href="/" className="btn-mmp-primary inline-flex items-center space-x-3">
            <ArrowLeft className="w-4 h-4" />
            <span>Continue Shopping</span>
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDFDFD]">
      {/* Page Header */}
      <div className="bg-gradient-to-r from-[#cd1927] to-[#a3141f] text-white py-16 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2" />
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="flex items-center space-x-6">
            <button
              onClick={() => router.back()}
              className="w-12 h-12 bg-white/20 border border-white/20 hover:bg-white/30 rounded-2xl flex items-center justify-center transition-all group backdrop-blur-md"
            >
              <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            </button>
            <div>
              <h1 className="text-4xl font-black tracking-tighter">
                Your <span className="opacity-70">Cart.</span>
              </h1>
              <p className="text-white/70 text-[10px] font-black uppercase tracking-widest mt-1">
                {cart.reduce((acc, i) => acc + i.quantity, 0)} items ready for checkout
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid lg:grid-cols-3 gap-12">

          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-6">
            <AnimatePresence>
              {cart.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20, height: 0 }}
                  transition={{ duration: 0.3 }}
                  className="card-mmp p-6 flex flex-col sm:flex-row gap-6 group"
                >
                  {/* Product Image */}
                  <div className="w-full sm:w-36 h-36 rounded-2xl overflow-hidden bg-neutral-100 flex-shrink-0 relative">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Package className="w-10 h-10 text-neutral-300" />
                      </div>
                    )}
                    <div className="absolute top-3 left-3 bg-[#cd1927] text-white text-[8px] font-black uppercase tracking-widest px-2 py-1 rounded-lg">
                      New
                    </div>
                  </div>

                  {/* Product Info */}
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="text-lg font-black text-neutral-900 tracking-tight mb-1 group-hover:text-[#cd1927] transition-colors">
                        {item.name}
                      </h3>
                      <p className="text-[10px] font-black uppercase tracking-widest text-neutral-400 mb-4">
                        Ready Stock · Ships in 24h
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4">
                      {/* Quantity Controls */}
                      <div className="flex items-center bg-neutral-50 border border-neutral-100 rounded-xl overflow-hidden">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="w-10 h-10 flex items-center justify-center hover:bg-neutral-100 transition-colors text-neutral-600 hover:text-[#cd1927]"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="w-12 text-center font-black text-sm text-neutral-900">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="w-10 h-10 flex items-center justify-center hover:bg-neutral-100 transition-colors text-neutral-600 hover:text-[#cd1927]"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Price */}
                      <div className="text-right">
                        <p className="text-[10px] font-black uppercase tracking-widest text-neutral-400 mb-0.5">
                          MMP Price
                        </p>
                        <PriceDisplay price={item.price * item.quantity} size="default" className="items-end" />
                        {item.quantity > 1 && (
                          <div className="mt-1 opacity-70">
                            <PriceDisplay price={item.price} size="xs" unit="each" />
                          </div>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => { toggleWishlist(item); toast.info('Saved to wishlist'); }}
                          className={`p-2.5 rounded-xl border transition-all ${
                            wishlist?.some(w => w.id === item.id)
                              ? 'bg-[#cd1927]/5 border-[#cd1927]/20 text-[#cd1927]'
                              : 'border-neutral-100 hover:border-[#cd1927]/20 hover:text-[#cd1927] text-neutral-400'
                          }`}
                        >
                          <Heart
                            className="w-4 h-4"
                            fill={wishlist?.some(w => w.id === item.id) ? 'currentColor' : 'none'}
                          />
                        </button>
                        <button
                          onClick={() => { removeFromCart(item.id); toast.success('Item removed'); }}
                          className="p-2.5 rounded-xl border border-neutral-100 text-neutral-400 hover:border-red-200 hover:bg-red-50 hover:text-red-500 transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            <Link
              href="/"
              className="flex items-center space-x-2 text-[#cd1927] font-black text-xs uppercase tracking-widest hover:underline mt-4"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Continue Shopping</span>
            </Link>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">

            {/* NEW: Address Manager */}
            <div ref={addressRef} className="scroll-mt-24">
              <AddressManager onAddressSelect={(addr) => {
                console.log('CartPage: address selected', addr);
                setSelectedAddress(addr);
              }} />
            </div>

            {/* Coupon */}
            <div className="bg-white rounded-[2rem] p-8 shadow-[0_10px_40px_rgba(0,0,0,0.04)] border border-neutral-100">
              <h3 className="text-[10px] font-black uppercase tracking-widest text-neutral-400 mb-6 flex items-center">
                <Tag className="w-3 h-3 mr-2 text-[#cd1927]" /> Promo Code
              </h3>
              {couponApplied ? (
                <div className="flex items-center space-x-3 p-4 bg-green-50 rounded-xl border border-green-200">
                  <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />
                  <div>
                    <p className="text-xs font-black text-green-700 uppercase tracking-widest">MMP10 Applied</p>
                    <p className="text-[10px] text-green-600 font-bold">10% discount unlocked</p>
                  </div>
                </div>
              ) : (
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={coupon}
                    onChange={(e) => setCoupon(e.target.value.toUpperCase())}
                    placeholder="Enter code (try MMP10)"
                    className="flex-1 px-4 py-3 bg-neutral-50 rounded-xl border border-neutral-100 text-sm font-bold outline-none focus:border-[#cd1927]/30 focus:ring-2 focus:ring-[#cd1927]/5 transition-all"
                    onKeyPress={(e) => e.key === 'Enter' && handleApplyCoupon()}
                  />
                  <button
                    onClick={handleApplyCoupon}
                    className="px-4 py-3 bg-neutral-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-[#cd1927] transition-all"
                  >
                    Apply
                  </button>
                </div>
              )}
            </div>

            {/* Order Summary */}
            <div className="bg-white rounded-[2rem] p-8 shadow-[0_10px_40px_rgba(0,0,0,0.04)] border border-neutral-100 relative overflow-hidden">
              <AnimatePresence>
                {fetchingFee && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-white/60 backdrop-blur-[1px] z-10 flex items-center justify-center flex-col"
                  >
                    <Loader2 className="w-8 h-8 animate-spin text-[#cd1927] mb-2" />
                    <p className="text-[10px] font-black uppercase tracking-widest text-neutral-400">Recalculating...</p>
                  </motion.div>
                )}
              </AnimatePresence>

              <h3 className="text-[10px] font-black uppercase tracking-widest text-neutral-400 mb-8">
                Order Summary
              </h3>

              <div className="space-y-4 mb-8">
                <div className="flex justify-between text-sm font-bold text-neutral-600">
                  <span>Subtotal ({cart.reduce((a, i) => a + i.quantity, 0)} items)</span>
                  <span className="flex items-center"><span className="font-sans text-[0.75em] opacity-80 mr-0.5 pt-0.5">₹</span>{subtotal.toLocaleString()}</span>
                </div>
                {couponApplied && (
                  <div className="flex justify-between text-sm font-bold text-green-600">
                    <span>Discount (MMP10)</span>
                    <span className="flex items-center">−<span className="font-sans text-[0.75em] opacity-80 mr-0.5 pt-0.5 ml-0.5">₹</span>{discount.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex flex-col gap-2">
                  <div className="flex justify-between text-sm font-bold text-neutral-600">
                    <div className="flex items-center">
                      <span>Delivery</span>
                      {selectedAddress && (
                        <span className="ml-2 text-[9px] text-[#cd1927] bg-[#cd1927]/5 px-1.5 py-0.5 rounded">Dynamic</span>
                      )}
                    </div>
                    <span className={deliveryFee === 0 ? 'text-green-600' : 'flex items-center'}>
                      {selectedAddress ? (
                        deliveryFee === 0 ? 'FREE' : <><span className="font-sans text-[0.75em] opacity-80 mr-0.5 pt-0.5">₹</span>{deliveryFee}</>
                      ) : (
                        <button 
                          onClick={() => addressRef.current?.scrollIntoView({ behavior: 'smooth' })}
                          className="text-green-600 hover:text-green-700 hover:underline transition-all cursor-pointer font-black"
                        >
                          Select Address
                        </button>
                      )}
                    </span>
                  </div>
                  
                  {/* Detailed Breakdown */}
                  {selectedAddress && deliveryBreakdown.length > 0 && (
                    <div className="pl-4 border-l-2 border-[#cd1927]/20 mt-1 space-y-2 pb-2 pt-1 border-b border-neutral-50">
                      {deliveryBreakdown.map((bd, idx) => (
                        <div key={idx} className="flex justify-between items-center text-[11px]">
                          <span className="text-neutral-500 font-medium">
                            {bd.distance_km ? `${bd.distance_km} km Distance` : 'Standard Delivery'}
                          </span>
                          <span className="text-neutral-800 font-bold flex items-center">
                            {bd.delivery_charge === 0 ? 'FREE' : <><span className="font-sans text-[0.75em] opacity-80 mr-0.5 mt-0.5">₹</span>{bd.delivery_charge}</>}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="border-t border-neutral-100 pt-6 mb-8">
                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-neutral-400 mb-1">Total Payable</p>
                    <PriceDisplay price={total} originalPrice={subtotal + deliveryFee} size="lg" hideDiscountBadge={false} />
                  </div>
                  {couponApplied && (
                    <p className="text-xs font-black text-green-600 bg-green-50 px-3 py-1.5 rounded-xl">
                      −₹{discount.toLocaleString()} saved!
                    </p>
                  )}
                </div>
              </div>

              <button
                onClick={() => {
                  if (!selectedAddress) {
                    addressRef.current?.scrollIntoView({ behavior: 'smooth' });
                    toast.error('Please select a delivery address first');
                  } else {
                    handleCheckout();
                  }
                }}
                disabled={checkingOut}
                className="w-full bg-[#cd1927] hover:bg-neutral-900 text-white py-6 rounded-[1.5rem] font-black text-xs uppercase tracking-[0.2em] transition-all flex items-center justify-center space-x-3 group relative overflow-hidden disabled:opacity-50"
              >
                <div className="flex items-center space-x-3 relative z-10">
                  {checkingOut ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Processing...</span>
                    </>
                  ) : (
                    <>
                      <span>{selectedAddress ? 'Complete Order' : 'Select Address First'}</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-all" />
                    </>
                  )}
                </div>
              </button>
            </div>

            {/* Trust Badges */}
            <div className="bg-neutral-900 rounded-[2rem] p-8 text-white">
              <p className="text-[10px] font-black uppercase tracking-widest text-[#cd1927] mb-6">
                Buyer Assurance
              </p>
              <div className="space-y-5">
                {trustBadges.map((badge, i) => (
                  <div key={i} className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center">
                      <badge.icon className="w-5 h-5 text-[#cd1927]" />
                    </div>
                    <span className="text-xs font-black uppercase tracking-widest text-white/80">
                      {badge.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
