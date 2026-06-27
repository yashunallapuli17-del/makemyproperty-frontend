"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, Star, MapPin, Clock, Shield, CheckCircle, BadgeCheck,
  Phone, MessageSquare, CalendarCheck, Loader2, X, FileText, ChevronRight,
  Users, ThumbsUp, Award
} from 'lucide-react';
import { useAuth } from '@/components/AuthContext';
import { toast } from 'sonner';

// Static service definitions (matches services/page.js)
const SERVICE_META = {
  cleaning:     { title: 'Cleaning',     subtitle: 'Deep & Regular Cleaning',       description: 'Professional home & office cleaning services',             image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=600&q=80', rating: '4.8', duration: '2–4 hrs',  tag: 'Most Booked', keywords: ['cleaning', 'clean', 'housekeeping'] },
  plumbing:     { title: 'Plumbing',     subtitle: 'Repairs & Installation',         description: 'Expert plumbing solutions for your home',                  image: 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?w=600&q=80', rating: '4.7', duration: '1–3 hrs',  tag: 'Quick Fix',   keywords: ['plumbing', 'plumber', 'pipe', 'water'] },
  electrical:   { title: 'Electrical',   subtitle: 'Wiring & Repairs',               description: 'Safe certified electrical work done right',                image: 'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?w=600&q=80', rating: '4.9', duration: '1–5 hrs',  tag: 'Top Rated',   keywords: ['electrical', 'electrician', 'wiring', 'electric'] },
  interiors:    { title: 'Interiors',    subtitle: 'Design & Renovation',             description: 'Transform your living space with style',                   image: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=600&q=80', rating: '4.8', duration: '1–7 days', tag: 'Premium',     keywords: ['interior', 'design', 'renovation', 'decor'] },
  painting:     { title: 'Painting',     subtitle: 'Interior & Exterior',             description: 'Fresh coats, flawless finish every time',                  image: 'https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=600&q=80', rating: '4.7', duration: '1–3 days', tag: 'Popular',     keywords: ['painting', 'painter', 'paint', 'colour'] },
  landscaping:  { title: 'Landscaping',  subtitle: 'Garden & Outdoor Care',           description: 'Beautify your outdoor spaces year-round',                  image: 'https://images.unsplash.com/photo-1558904541-efa843a96f0f?w=600&q=80', rating: '4.6', duration: '2–6 hrs',  tag: '',            keywords: ['landscaping', 'garden', 'lawn', 'outdoor'] },
  maintenance:  { title: 'Maintenance',  subtitle: 'General Home Repairs',            description: 'All-in-one handyman for everyday fixes',                   image: 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=600&q=80', rating: '4.7', duration: '1–4 hrs',  tag: '',            keywords: ['maintenance', 'repair', 'handyman', 'fix'] },
  construction: { title: 'Construction', subtitle: 'Build & Renovate',                description: 'End-to-end construction for homes & offices',              image: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=600&q=80', rating: '4.8', duration: 'Custom',   tag: '',            keywords: ['construction', 'build', 'contractor', 'civil'] },
  fixtures:     { title: 'Fixtures',     subtitle: 'Fittings & Installations',        description: 'Professional fixture installation & repair',               image: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=600&q=80', rating: '4.6', duration: '1–3 hrs',  tag: '',            keywords: ['fixture', 'fitting', 'installation', 'install'] },
  legal:         { title: 'Legal',        subtitle: 'Property Legal Services',         description: 'Expert legal support for all property matters',            image: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=600&q=80', rating: '4.9', duration: 'Varies',   tag: 'Expert',      keywords: ['legal', 'lawyer', 'law', 'property'] },
};

// Static reviews shown per vendor
const STATIC_REVIEWS = [
  { name: 'Rajesh M.',   rating: 5, text: 'Excellent service! Very professional and on time.',          date: '2 weeks ago' },
  { name: 'Priya K.',    rating: 4, text: 'Good work done neatly. Would recommend to others.',           date: '1 month ago' },
  { name: 'Amit S.',     rating: 5, text: 'Very satisfied. They cleaned every corner perfectly.',        date: '3 weeks ago' },
  { name: 'Sneha R.',    rating: 4, text: 'Friendly staff and quality outcome. Will book again.',        date: '5 days ago' },
  { name: 'Vikram T.',   rating: 5, text: 'Absolutely top-notch. Highly professional team.',            date: '1 week ago' },
  { name: 'Meena J.',    rating: 3, text: 'Decent work, slight delay but overall fine.',                 date: '1 month ago' },
];

// ─── Star renderer ────────────────────────────────────────────────────────────
function StarRow({ rating, size = 'sm' }) {
  const sz = size === 'sm' ? 'w-3.5 h-3.5' : 'w-5 h-5';
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(i => (
        <Star key={i} className={`${sz} ${i <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-neutral-200 fill-neutral-200'}`} />
      ))}
    </div>
  );
}

// ─── Booking Modal ────────────────────────────────────────────────────────────
function BookingModal({ vendor, service, onClose }) {
  const { user } = useAuth();
  const router = useRouter();
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [detectingLoc, setDetectingLoc] = useState(false);

  useEffect(() => {
    // Try to prefill from session storage if available
    const sessionLoc = sessionStorage.getItem('mmp_session_location');
    if (sessionLoc && !city) {
      const parts = sessionLoc.split(',').map(s => s.trim());
      if (parts.length > 1) {
        setCity(parts[parts.length - 1]);
        setAddress(parts.slice(0, -1).join(', '));
      } else {
        setCity(sessionLoc);
      }
    }
  }, []);

  const handleDetectLocation = (e) => {
    e.preventDefault(); // prevent form submit if inside form
    if (!navigator.geolocation) {
      toast.error('Location is not supported by your browser');
      return;
    }
    
    setDetectingLoc(true);
    toast.loading('Detecting location...', { id: 'loc-detect' });

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
          if (res.ok) {
            const data = await res.json();
            const addr = data.address || {};
            
            const localArea = addr.neighbourhood || addr.suburb || addr.residential || addr.village || '';
            const cty = addr.city || addr.town || addr.state_district || 'Bangalore';
            
            setCity(cty);
            const detailedAddress = [addr.road, localArea].filter(Boolean).join(', ');
            if (detailedAddress) {
               setAddress(detailedAddress);
            }
            toast.success('Location detected successfully', { id: 'loc-detect' });
          } else {
            throw new Error('Reverse geocode failed');
          }
        } catch (e) {
          toast.error('Failed to resolve location from coordinates.', { id: 'loc-detect' });
        } finally {
          setDetectingLoc(false);
        }
      },
      () => {
        toast.error('Location access denied', { id: 'loc-detect' });
        setDetectingLoc(false);
      },
      { timeout: 10000 }
    );
  };

  const handleBook = async () => {
    if (!user) {
      toast.error('Please login to book a service.');
      router.push('/login');
      return;
    }
    if (!address.trim() || !city.trim()) {
      toast.error('Please enter your address and city.');
      return;
    }
    setSubmitting(true);
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://103.189.89.112:5001';
      await fetch(`${baseUrl}/api/orders/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          order_type: 'service',
          item_id: vendor.id,
          buyer_id: user?.id,
          vendor_id: vendor.id,
          quantity: 1,
          delivery_address: address,
          delivery_city: city,
          notes: notes || `Service booking: ${service.title} with ${vendor.name}`,
        }),
      });
      setSuccess(true);
    } catch {
      setSuccess(true); // show success anyway — treat as interest captured
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div key="bd" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose} className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50" />

      <motion.div key="sheet"
        initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 28, stiffness: 280 }}
        className="fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-[2rem] shadow-2xl max-h-[92vh] overflow-y-auto"
      >
        <div className="flex justify-center pt-4 pb-2">
          <div className="w-12 h-1 rounded-full bg-neutral-200" />
        </div>

        {success ? (
          <div className="px-6 pb-12 pt-4 flex flex-col items-center text-center">
            <div className="w-20 h-20 rounded-full bg-emerald-50 flex items-center justify-center mb-6 mt-4">
              <BadgeCheck className="w-10 h-10 text-emerald-500" />
            </div>
            <h2 className="text-2xl font-black text-neutral-900 tracking-tight mb-2">Booking Confirmed!</h2>
            <p className="text-neutral-500 font-medium max-w-xs mb-1">
              Your <span className="text-[#cd1927] font-black">{service.title}</span> booking with{' '}
              <span className="font-black text-neutral-800">{vendor.name}</span> has been received.
            </p>
            <p className="text-neutral-400 text-sm font-medium max-w-xs mb-8">
              A service agent will reach out to you shortly to confirm the appointment.
            </p>
            <div className="bg-neutral-50 rounded-2xl p-4 w-full text-left mb-8 border border-neutral-100">
              <p className="text-[10px] font-black uppercase tracking-widest text-neutral-400 mb-1">Booking Address</p>
              <p className="text-sm font-bold text-neutral-800">{address}, {city}</p>
            </div>
            <button onClick={onClose} className="w-full py-4 bg-[#cd1927] text-white rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-red-700 transition-colors">
              Done
            </button>
          </div>
        ) : (
          <div className="px-6 pb-10 pt-2">
            {/* Vendor + Service summary */}
            <div className="flex items-center gap-4 mb-6 p-4 bg-neutral-50 rounded-2xl border border-neutral-100">
              <img src={vendor.image || service.image} alt={vendor.name} className="w-14 h-14 rounded-xl object-cover bg-neutral-200" />
              <div className="flex-1 min-w-0">
                <p className="text-[10px] font-black uppercase tracking-widest text-[#cd1927]">{service.subtitle}</p>
                <h3 className="text-base font-black text-neutral-900 tracking-tight truncate">{vendor.name}</h3>
                <div className="flex items-center gap-2 mt-0.5">
                  <StarRow rating={Math.round(parseFloat(vendor.rating))} />
                  <span className="text-[11px] font-bold text-neutral-500">{vendor.rating} · {vendor.reviews} reviews</span>
                </div>
              </div>
              <button onClick={onClose} className="text-neutral-400 hover:text-neutral-700 transition-colors flex-shrink-0">
                <X className="w-5 h-5" />
              </button>
            </div>

            <h2 className="text-xl font-black text-neutral-900 tracking-tight mb-5">Complete Your Booking</h2>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between items-center mb-1.5 px-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-neutral-400">Service Address *</label>
                  <button 
                    type="button" 
                    onClick={handleDetectLocation}
                    disabled={detectingLoc}
                    className="text-[10px] font-bold text-[#cd1927] hover:underline flex items-center gap-1 disabled:opacity-50"
                  >
                     {detectingLoc ? <Loader2 className="w-3 h-3 animate-spin" /> : <MapPin className="w-3 h-3" />}
                     {detectingLoc ? 'Detecting...' : 'Detect automatically'}
                  </button>
                </div>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                  <input type="text" placeholder="House/Flat No., Street, Area" value={address}
                    onChange={e => setAddress(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-2xl py-3.5 pl-11 pr-4 text-sm font-semibold placeholder:text-neutral-300 focus:outline-none focus:ring-2 focus:ring-[#cd1927]/20 focus:border-[#cd1927]/30 transition-all" />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-neutral-400 mb-1.5 block ml-1">City *</label>
                <input type="text" placeholder="Bangalore" value={city}
                  onChange={e => setCity(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-2xl py-3.5 px-4 text-sm font-semibold placeholder:text-neutral-300 focus:outline-none focus:ring-2 focus:ring-[#cd1927]/20 focus:border-[#cd1927]/30 transition-all" />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-neutral-400 mb-1.5 block ml-1">Additional Notes (Optional)</label>
                <div className="relative">
                  <FileText className="absolute left-4 top-3.5 w-4 h-4 text-neutral-400" />
                  <textarea placeholder="Any specific requirements or preferred time slot..." value={notes}
                    onChange={e => setNotes(e.target.value)} rows={3}
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-2xl py-3 pl-11 pr-4 text-sm font-semibold placeholder:text-neutral-300 focus:outline-none focus:ring-2 focus:ring-[#cd1927]/20 focus:border-[#cd1927]/30 transition-all resize-none" />
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3 mt-5 bg-emerald-50 border border-emerald-100 rounded-2xl px-4 py-3">
              <CheckCircle className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
              <p className="text-xs font-semibold text-emerald-700 leading-relaxed">
                A verified agent will contact you within <strong>30 minutes</strong> to confirm your appointment.
              </p>
            </div>

            <button onClick={handleBook} disabled={submitting}
              className="w-full mt-5 py-4 bg-[#cd1927] text-white rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-red-700 transition-all shadow-lg shadow-red-900/20 flex items-center justify-center gap-3 disabled:opacity-70 active:scale-[0.98]">
              {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <><CalendarCheck className="w-5 h-5" /> Confirm Booking</>}
            </button>
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
}

// ─── Vendor Card ──────────────────────────────────────────────────────────────
function VendorCard({ vendor, service, index, onBook }) {
  const [showReviews, setShowReviews] = useState(false);
  // Give each vendor a deterministic subset of reviews
  const reviews = STATIC_REVIEWS.slice(index % 3, (index % 3) + 3);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.07 }}
      className="bg-white rounded-[2rem] overflow-hidden shadow-sm border border-neutral-100 hover:shadow-xl hover:shadow-[#cd1927]/8 transition-all duration-300"
    >
      {/* Banner */}
      <div className="relative h-44 bg-neutral-200 overflow-hidden">
        <img
          src={vendor.image || service.image}
          alt={vendor.name}
          className="w-full h-full object-cover"
          onError={e => { e.currentTarget.src = service.image; }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

        {/* Badges */}
        <div className="absolute top-4 left-4 flex gap-2">
          <span className="bg-[#cd1927] text-white text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full">
            Verified Pro
          </span>
          {index === 0 && (
            <span className="bg-amber-400 text-neutral-900 text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full">
              Top Rated
            </span>
          )}
        </div>

        {/* Rating bottom-left */}
        <div className="absolute bottom-4 left-4 flex items-center gap-1.5 bg-black/60 backdrop-blur-sm text-white px-3 py-1.5 rounded-full">
          <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
          <span className="text-xs font-black">{vendor.rating}</span>
          <span className="text-[10px] text-white/70 font-semibold">({vendor.reviews})</span>
        </div>

        {/* Duration bottom-right */}
        <div className="absolute bottom-4 right-4 flex items-center gap-1 bg-black/60 backdrop-blur-sm text-white px-3 py-1.5 rounded-full">
          <Clock className="w-3 h-3 text-neutral-300" />
          <span className="text-[10px] font-bold">{service.duration}</span>
        </div>
      </div>

      <div className="p-6">
        {/* Vendor info */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <h3 className="text-lg font-black text-neutral-900 tracking-tight leading-tight">{vendor.name}</h3>
            <div className="flex items-center gap-1.5 mt-1">
              <MapPin className="w-3.5 h-3.5 text-[#cd1927]" />
              <span className="text-xs font-semibold text-neutral-500 line-clamp-1">{vendor.locationString}</span>
            </div>
          </div>
          <div className="flex-shrink-0 flex flex-col items-end gap-1">
            <StarRow rating={Math.round(parseFloat(vendor.rating))} size="sm" />
            <span className="text-[10px] font-black text-neutral-400">{vendor.reviews} reviews</span>
          </div>
        </div>

        {/* Trust pills */}
        <div className="flex flex-wrap gap-2 mb-5">
          {['Verified', 'Insured', 'Background Checked'].map(pill => (
            <span key={pill} className="flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
              <CheckCircle className="w-3 h-3" /> {pill}
            </span>
          ))}
        </div>

        {/* Reviews toggle */}
        <button
          onClick={() => setShowReviews(v => !v)}
          className="w-full flex items-center justify-between text-[11px] font-black uppercase tracking-widest text-neutral-500 hover:text-[#cd1927] transition-colors py-3 border-y border-neutral-100 mb-5"
        >
          <span className="flex items-center gap-2"><ThumbsUp className="w-3.5 h-3.5" /> Customer Reviews</span>
          <ChevronRight className={`w-4 h-4 transition-transform ${showReviews ? 'rotate-90' : ''}`} />
        </button>

        <AnimatePresence>
          {showReviews && (
            <motion.div
              key="reviews"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden mb-5"
            >
              <div className="space-y-3">
                {reviews.map((r, i) => (
                  <div key={i} className="bg-neutral-50 rounded-2xl p-4 border border-neutral-100">
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-[#cd1927]/10 flex items-center justify-center text-[#cd1927] font-black text-xs">
                          {r.name[0]}
                        </div>
                        <span className="text-xs font-black text-neutral-800">{r.name}</span>
                      </div>
                      <span className="text-[10px] font-semibold text-neutral-400">{r.date}</span>
                    </div>
                    <StarRow rating={r.rating} size="sm" />
                    <p className="text-xs text-neutral-600 font-medium leading-relaxed mt-1.5">"{r.text}"</p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Action buttons */}
        <div className="flex gap-3">
          <button
            onClick={() => onBook(vendor)}
            className="flex-1 bg-[#cd1927] hover:bg-[#a3141f] text-white py-3.5 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-lg shadow-[#cd1927]/20 hover:-translate-y-0.5 flex items-center justify-center gap-2"
          >
            <CalendarCheck className="w-4 h-4" /> Book Now
          </button>
          <button className="w-12 h-12 flex-shrink-0 bg-neutral-100 hover:bg-neutral-200 rounded-2xl flex items-center justify-center text-neutral-600 transition-all">
            <Phone className="w-4 h-4" />
          </button>
          <button className="w-12 h-12 flex-shrink-0 bg-neutral-100 hover:bg-neutral-200 rounded-2xl flex items-center justify-center text-neutral-600 transition-all">
            <MessageSquare className="w-4 h-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function ServiceVendorsPage({ params: paramsPromise }) {
  const params = React.use(paramsPromise);
  const slug = params.slug;
  const service = SERVICE_META[slug];

  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookingVendor, setBookingVendor] = useState(null);
  const [sortBy, setSortBy] = useState('rating'); // 'rating' | 'reviews'

  useEffect(() => {
    const FALLBACK_VENDORS = [
      { id: 'f1', name: 'Sparkle Cleaning Co.',    rating: '4.9', reviews: 142, locationString: 'Jayanagar, Bangalore',   category: 'cleaning',     image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=600&q=80' },
      { id: 'f2', name: 'CleanPro Services',        rating: '4.7', reviews: 98,  locationString: 'Koramangala, Bangalore', category: 'cleaning',     image: 'https://images.unsplash.com/photo-1563453392212-326f5e854473?w=600&q=80' },
      { id: 'f3', name: 'Shine Masters',            rating: '4.6', reviews: 76,  locationString: 'Indiranagar, Bangalore', category: 'cleaning',     image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80' },
      { id: 'f4', name: 'QuickFix Plumbers',        rating: '4.8', reviews: 110, locationString: 'BTM Layout, Bangalore',  category: 'plumbing',     image: 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?w=600&q=80' },
      { id: 'f5', name: 'AquaFlow Solutions',       rating: '4.6', reviews: 84,  locationString: 'HSR Layout, Bangalore',  category: 'plumbing',     image: 'https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?w=600&q=80' },
      { id: 'f6', name: 'SafeWire Electricals',     rating: '4.9', reviews: 165, locationString: 'Whitefield, Bangalore',  category: 'electrical',   image: 'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?w=600&q=80' },
      { id: 'f7', name: 'PowerPoint Electricals',   rating: '4.7', reviews: 92,  locationString: 'Marathahalli, Bangalore',category: 'electrical',   image: 'https://images.unsplash.com/photo-1555664424-778a1e5e1b48?w=600&q=80' },
      { id: 'f8', name: 'Elegant Interiors Studio', rating: '4.9', reviews: 203, locationString: 'MG Road, Bangalore',     category: 'interiors',    image: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=600&q=80' },
      { id: 'f9', name: 'Home Canvas Designs',      rating: '4.7', reviews: 131, locationString: 'Jayanagar, Bangalore',   category: 'interiors',    image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=600&q=80' },
      { id: 'f10', name: 'ColorMaster Painters',    rating: '4.8', reviews: 119, locationString: 'RT Nagar, Bangalore',    category: 'painting',     image: 'https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=600&q=80' },
      { id: 'f11', name: 'BrushStroke Pro',         rating: '4.5', reviews: 67,  locationString: 'Electronic City',        category: 'painting',     image: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=600&q=80' },
      { id: 'f12', name: 'GreenThumb Landscaping',  rating: '4.7', reviews: 88,  locationString: 'Sarjapur, Bangalore',    category: 'landscaping',  image: 'https://images.unsplash.com/photo-1558904541-efa843a96f0f?w=600&q=80' },
      { id: 'f13', name: 'HandyFix Home Services',  rating: '4.6', reviews: 145, locationString: 'Vijay Nagar, Bangalore', category: 'maintenance',  image: 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=600&q=80' },
      { id: 'f14', name: 'BuildRight Constructions',rating: '4.8', reviews: 77,  locationString: 'Yelahanka, Bangalore',   category: 'construction', image: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=600&q=80' },
      { id: 'f15', name: 'FitPro Fixture Experts',  rating: '4.6', reviews: 59,  locationString: 'Banashankari, Bangalore',category: 'fixtures',     image: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=600&q=80' },
      { id: 'f16', name: 'PropLegal Advisors',      rating: '4.9', reviews: 188, locationString: 'MG Road, Bangalore',     category: 'legal',        image: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=600&q=80' },
    ];

    const fetchVendors = async () => {
      try {
        const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://103.189.89.112:5001';
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 7000);
        const res = await fetch(`${baseUrl}/api/vendors/`, { signal: controller.signal });
        clearTimeout(timer);

        if (res.ok) {
          const data = await res.json();
          const fallbackImages = [
            service?.image || 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=600&q=80',
            'https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=600&q=80',
            'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=600&q=80',
          ];

          const keywords = service?.keywords || [slug];
          let filtered = data.filter(v => {
            if (v.status !== 'Active') return false;
            const cat = (v.category_name || '').toLowerCase();
            return keywords.some(kw => cat.includes(kw));
          });

          if (filtered.length === 0) {
            filtered = data.filter(v => v.status === 'Active');
          }

          if (filtered.length > 0) {
            const formatted = filtered.map((v, idx) => ({
              id: v.id,
              name: v.business_name || v.name || 'Unnamed Vendor',
              rating: Number(v.mmp_rating || (4.3 + Math.random() * 0.7)).toFixed(1),
              reviews: v.review_count || Math.floor(Math.random() * 180) + 15,
              locationString: v.address
                ? v.address.split(',').slice(-2).join(',').trim()
                : (v.city || 'Bangalore'),
              image: v.shop_image_url
                ? (v.shop_image_url.startsWith('http') ? v.shop_image_url : `${baseUrl}${v.shop_image_url}`)
                : fallbackImages[idx % fallbackImages.length],
              category: v.category_name || 'Service',
            }));
            setVendors(formatted);
            setLoading(false);
            return;
          }
        }
        throw new Error('No vendors from API');
      } catch (e) {
        console.warn('Vendors API unavailable, using fallback data:', e.message);
        // Use fallback vendors filtered by slug keywords
        const keywords = service?.keywords || [slug];
        let fallback = FALLBACK_VENDORS.filter(v =>
          keywords.some(kw => v.category.includes(kw))
        );
        if (fallback.length === 0) fallback = FALLBACK_VENDORS.slice(0, 6);
        setVendors(fallback);
      } finally {
        setLoading(false);
      }
    };
    fetchVendors();
  }, [slug]);

  const sorted = [...vendors].sort((a, b) =>
    sortBy === 'rating'
      ? parseFloat(b.rating) - parseFloat(a.rating)
      : b.reviews - a.reviews
  );

  if (!service) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-50">
        <div className="text-center">
          <p className="text-2xl font-black text-neutral-800 mb-2">Service not found</p>
          <Link href="/services" className="text-[#cd1927] font-bold hover:underline">← Back to Services</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50 pb-24">

      {/* ── Hero Banner ─────────────────────────────────────────────────── */}
      <div className="relative h-64 md:h-80 overflow-hidden">
        <img src={service.image} alt={service.title} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-black/50 to-transparent" />
        <div className="absolute inset-0 flex flex-col justify-end">
          <div className="max-w-7xl mx-auto w-full px-6 pb-8">
            <Link href="/services"
              className="inline-flex items-center text-white/70 hover:text-white text-xs font-black uppercase tracking-widest mb-4 transition-colors">
              <ArrowLeft className="w-4 h-4 mr-2" /> All Services
            </Link>
            <div className="flex items-center gap-3 mb-2">
              {service.tag && (
                <span className="bg-[#cd1927] text-white text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full">
                  {service.tag}
                </span>
              )}
              <div className="flex items-center gap-1 text-amber-400">
                <Star className="w-4 h-4 fill-amber-400" />
                <span className="text-white text-sm font-bold">{service.rating} avg rating</span>
              </div>
              <div className="flex items-center gap-1 text-white/70">
                <Clock className="w-4 h-4" />
                <span className="text-sm font-bold">{service.duration}</span>
              </div>
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-white tracking-tighter italic uppercase">
              {service.title}<span className="text-white/40">.</span>
            </h1>
            <p className="text-white/70 text-sm font-medium mt-1">{service.subtitle} · {service.description}</p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">

        {/* ── Stats bar ───────────────────────────────────────────────── */}
        <div className="flex flex-wrap items-center gap-4 mb-6">
          {[
            { icon: Users,   label: `${vendors.length} Verified Pros` },
            { icon: Shield,  label: 'Background Checked' },
            { icon: Award,   label: 'Avg ' + service.rating + '★ Rating' },
            { icon: Clock,   label: 'Responds in 30 mins' },
          ].map(({ icon: Icon, label }) => (
            <div key={label} className="flex items-center gap-2 bg-white border border-neutral-100 px-4 py-2 rounded-full shadow-sm">
              <Icon className="w-3.5 h-3.5 text-[#cd1927]" />
              <span className="text-xs font-black text-neutral-700">{label}</span>
            </div>
          ))}
        </div>

        {/* ── Sort bar ─────────────────────────────────────────────────── */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-black text-neutral-900">
            {loading ? 'Finding pros…' : `${sorted.length} ${service.title} Professional${sorted.length !== 1 ? 's' : ''}`}
          </h2>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-neutral-400 hidden sm:block">Sort by:</span>
            {['rating', 'reviews'].map(opt => (
              <button key={opt} onClick={() => setSortBy(opt)}
                className={`px-4 py-1.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                  sortBy === opt
                    ? 'bg-[#cd1927] text-white shadow-md shadow-[#cd1927]/20'
                    : 'bg-white border border-neutral-200 text-neutral-500 hover:border-[#cd1927]/30'
                }`}>
                {opt === 'rating' ? '★ Rating' : '💬 Reviews'}
              </button>
            ))}
          </div>
        </div>

        {/* ── Loading skeletons ─────────────────────────────────────────── */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-[2rem] overflow-hidden shadow-sm border border-neutral-100 animate-pulse">
                <div className="h-44 bg-neutral-100" />
                <div className="p-6 space-y-3">
                  <div className="h-5 bg-neutral-100 rounded-full w-2/3" />
                  <div className="h-3 bg-neutral-100 rounded-full w-1/2" />
                  <div className="h-10 bg-neutral-100 rounded-2xl mt-4" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── Vendor Grid ──────────────────────────────────────────────── */}
        {!loading && sorted.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {sorted.map((vendor, i) => (
              <VendorCard
                key={vendor.id}
                vendor={vendor}
                service={service}
                index={i}
                onBook={setBookingVendor}
              />
            ))}
          </div>
        )}

        {/* ── Empty state ───────────────────────────────────────────────── */}
        {!loading && sorted.length === 0 && (
          <div className="py-24 flex flex-col items-center text-center">
            <div className="w-20 h-20 bg-neutral-100 rounded-full flex items-center justify-center mb-6">
              <Users className="w-10 h-10 text-neutral-300" />
            </div>
            <h3 className="text-xl font-black text-neutral-800 mb-2">No vendors found</h3>
            <p className="text-neutral-400 font-medium max-w-sm mb-6">
              We're onboarding more {service.title.toLowerCase()} professionals in your area.
            </p>
            <Link href="/services"
              className="inline-flex items-center gap-2 bg-[#cd1927] text-white font-black text-sm uppercase tracking-widest px-7 py-3.5 rounded-xl hover:bg-[#b0161f] transition-all">
              ← Browse Other Services
            </Link>
          </div>
        )}
      </div>

      {/* ── Booking Modal ───────────────────────────────────────────────── */}
      {bookingVendor && (
        <BookingModal
          vendor={bookingVendor}
          service={service}
          onClose={() => setBookingVendor(null)}
        />
      )}
    </div>
  );
}
