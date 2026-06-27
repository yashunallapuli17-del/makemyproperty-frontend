"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, MapPin, Home, Building2, ArrowRight, CheckCircle, Users, Award, Clock, Star, Quote, Shield, Headphones, TrendingUp, BadgeCheck, Sparkles, Loader2, ChevronRight, ChevronDown } from 'lucide-react';
import PropertyCard from '@/components/PropertyCard';
import PriceDisplay from '@/components/PriceDisplay';
import { toast } from 'sonner';

const HomePage = () => {
  const [featuredProperties, setFeaturedProperties] = useState([]);
  const [categories, setCategories] = useState([]);
  const [nearbyVendors, setNearbyVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState(null);
  const vendorScrollRef = React.useRef(null);
  const [scrollPosition, setScrollPosition] = useState(0);

  const handleScroll = (e) => {
    setScrollPosition(e.target.scrollLeft);
  };

  const scrollVendors = (direction) => {
    if (vendorScrollRef.current) {
      const { scrollLeft, clientWidth } = vendorScrollRef.current;
      const scrollTo = direction === 'left' ? scrollLeft - clientWidth / 2 : scrollLeft + clientWidth / 2;
      vendorScrollRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
    }
  };

  const router = useRouter();

  // Hero search & location state
  const [heroSearch, setHeroSearch] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('Detecting...');
  const [showLocationDrop, setShowLocationDrop] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isDetectingLocation, setIsDetectingLocation] = useState(true);
  const [locationDetected, setLocationDetected] = useState(false);
  const locations = ['Bangalore', 'Mysuru', 'Hubli', 'Mangaluru', 'Belagavi'];

  // ── Helper: reverse-geocode coords → "Area, City" string ──────────────────
  const reverseGeocode = async (latitude, longitude) => {
    const cacheKey = `mmp_loc_${Math.round(latitude * 100)}_${Math.round(longitude * 100)}`;
    const cached = localStorage.getItem(cacheKey);
    if (cached) return cached;

    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
    );
    if (!res.ok) throw new Error('Geocode failed');
    const data = await res.json();
    const addr = data.address || {};
    const localArea = addr.neighbourhood || addr.suburb || addr.residential || addr.village || '';
    const city = addr.city || addr.town || addr.state_district || '';
    let fullLocation = city;
    if (localArea && city && localArea !== city) fullLocation = `${localArea}, ${city}`;
    else if (localArea) fullLocation = localArea;
    else if (!city) fullLocation = 'Your Location';
    localStorage.setItem(cacheKey, fullLocation);
    return fullLocation;
  };

  // ── Auto-detect location silently on first load ──────────────────────────
  useEffect(() => {
    // If we already cached it this session, skip asking again
    const sessionLoc = sessionStorage.getItem('mmp_session_location');
    if (sessionLoc) {
      setSelectedLocation(sessionLoc);
      setIsDetectingLocation(false);
      setLocationDetected(true);
      return;
    }

    if (!navigator.geolocation) {
      setSelectedLocation('Bangalore');
      setIsDetectingLocation(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const loc = await reverseGeocode(pos.coords.latitude, pos.coords.longitude);
          setSelectedLocation(loc);
          setLocationDetected(true);
          sessionStorage.setItem('mmp_session_location', loc);
          if (!locations.includes(loc)) locations.unshift(loc);
        } catch {
          setSelectedLocation('Bangalore');
        } finally {
          setIsDetectingLocation(false);
        }
      },
      () => {
        // User denied — fall back silently
        setSelectedLocation('Bangalore');
        setIsDetectingLocation(false);
      },
      { timeout: 8000, maximumAge: 5 * 60 * 1000 }
    );
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Manual detect (called from dropdown button) ──────────────────────────
  const handleDetectLocation = () => {
    setIsDetectingLocation(true);
    setSelectedLocation('Detecting...');

    if (!navigator.geolocation) {
      toast.error('Location is not supported by your browser');
      setSelectedLocation('Bangalore');
      setIsDetectingLocation(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const loc = await reverseGeocode(pos.coords.latitude, pos.coords.longitude);
          setSelectedLocation(loc);
          setLocationDetected(true);
          sessionStorage.setItem('mmp_session_location', loc);
          if (!locations.includes(loc)) locations.unshift(loc);
          setShowLocationDrop(false);
          toast.success(`Location set to ${loc}`);
        } catch {
          toast.error('Failed to get location. Using default.');
          setSelectedLocation('Bangalore');
        } finally {
          setIsDetectingLocation(false);
        }
      },
      () => {
        toast.error('Location access denied');
        setSelectedLocation('Bangalore');
        setIsDetectingLocation(false);
      },
      { timeout: 10000 }
    );
  };

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const q = heroSearch.trim();
    if (q) {
      setIsSearchFocused(false);
      router.push(`/categories?search=${encodeURIComponent(q)}`);
    }
  };

  // All searchable items for the live dropdown
  const allSearchItems = React.useMemo(() => {
    const items = [];
    const seen = new Set();
    
    // Helper to add unique items
    const addItem = (label, type, href) => {
      const key = label.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        items.push({ label, type, href });
      }
    };

    // 1. Add API categories first
    categories.forEach(c => addItem(c.name, 'Category', `/category/${c.name.toLowerCase()}`));

    // 2. Add static materials
    const matList = [
      'Adhesives', 'Aggregates', 'Aluminum', 'Bricks', 'Cement', 'Construction',
      'Electrical', 'Finance', 'Glass', 'Gravel', 'Insulation', 'Marble',
      'Paint', 'Pipes', 'Plywood', 'Sand', 'Steel', 'Tiles', 'Wood'
    ];
    matList.forEach(m => addItem(m, 'Material', `/categories?search=${encodeURIComponent(m)}`));

    // 3. Add static services
    const svcList = [
      'Cleaning', 'Electrical', 'Fixtures', 'Interiors', 'Landscaping',
      'Legal', 'Maintenance', 'Plumbing', 'Property Mgmt'
    ];
    svcList.forEach(s => addItem(s, 'Service', `/services`));

    return items;
  }, [categories]);

  const searchSuggestions = React.useMemo(() => {
    if (!heroSearch.trim()) return [];
    const q = heroSearch.toLowerCase();
    return allSearchItems.filter(item => item.label.toLowerCase().includes(q)).slice(0, 6);
  }, [heroSearch, allSearchItems]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setCategoriesLoading(true);
        const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://103.189.89.112:5001';
        
        // Fetch Categories
        const catRes = await fetch('/api/proxy/categories');
        if (catRes.ok) {
          setCategories(await catRes.json());
          setCategoriesError(null);
        } else {
          setCategoriesError('Failed to fetch categories');
        }

        const venRes = await fetch(`${baseUrl}/api/vendors/`);
        if (venRes.ok) {
          const vData = await venRes.json();
          const fallbackImages = [
            '/images/vendors/1.png',
            '/images/vendors/2.png',
            '/images/vendors/3.png'
          ];
          const formatted = vData.filter(v => v.status === 'Active').map((v, idx) => {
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
          setNearbyVendors(formatted);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
        setCategoriesError('API Connection Error');
      } finally {
        setCategoriesLoading(false);
      }
    };
    fetchData();
  }, []);

  const constructionMaterials = [
    { name: 'Adhesives', image: 'https://images.unsplash.com/photo-1507641029285-b9f19ca7b5cd?w=800&q=90&auto=format&fit=crop' },
    { name: 'Aggregates', image: 'https://images.unsplash.com/photo-1508249051566-07f7c461aaab?w=800&q=90&auto=format&fit=crop' },
    { name: 'Aluminum', image: 'https://images.unsplash.com/photo-1563725516-7fc1209b5523?w=800&q=90&auto=format&fit=crop' },
    { name: 'Bricks', image: 'https://images.unsplash.com/photo-1510255959955-46fd2ca3ad79?w=800&q=90&auto=format&fit=crop' },
    { name: 'Cement', image: 'https://images.unsplash.com/photo-1517409249767-1bcf35e9c0fc?w=800&q=90&auto=format&fit=crop' },
    { name: 'Construction', image: 'https://images.unsplash.com/photo-1541888081-3091e6005720?w=800&q=90&auto=format&fit=crop' },
    { name: 'Electrical', image: 'https://images.unsplash.com/photo-1555664424-778a1e5e1b48?w=800&q=90&auto=format&fit=crop' },
    { name: 'Finance', image: 'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=800&q=90&auto=format&fit=crop' },
  ];

  const homeServices = [
    { name: 'Cleaning', image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=400&fit=crop&q=80' },
    { name: 'Construction', image: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=400&fit=crop&q=80' },
    { name: 'Electrical', image: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=400&fit=crop&q=80' },
    { name: 'Fixtures', image: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=400&fit=crop&q=80' },
    { name: 'Interiors', image: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=400&fit=crop&q=80' },
    { name: 'Landscaping', image: 'https://images.unsplash.com/photo-1558904541-efa843a96f09?w=400&fit=crop&q=80' },
    { name: 'Legal', image: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=400&fit=crop&q=80' },
    { name: 'Maintenance', image: 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=400&fit=crop&q=80' },
    { name: 'Plumbing', image: 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?w=400&fit=crop&q=80' },
    { name: 'Property Mgmt', image: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=400&fit=crop&q=80' },
  ];

  const popularServices = [
    { name: 'Home Cleaning', rating: '4.7', reviews: '1.2k', image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=400' },
    { name: 'Home Deep Cleaning', rating: '4.7', reviews: '1.2k', image: 'https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?w=400' },
    { name: 'AC Service & Repair', rating: '4.8', reviews: '2.5k', image: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=400' },
  ];

  const testimonials = [
    {
      name: 'Rajesh Sharma',
      role: 'Business Owner',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
      rating: 5,
      text: 'Make My Propertyz helped me find the perfect office space for my startup. Their team was incredibly professional and understood exactly what I needed.'
    },
    {
      name: 'Priya Patel',
      role: 'IT Professional',
      image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
      rating: 5,
      text: 'I was searching for a 3BHK apartment for months. Within 2 weeks of contacting Make My Propertyz, I found my dream home. Highly recommended!'
    },
    {
      name: 'Amit Kumar',
      role: 'Doctor',
      image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
      rating: 5,
      text: 'Excellent service! The team went above and beyond to help me find a villa in a quiet neighborhood. Their knowledge of the local market is unmatched.'
    }
  ];

  const howItWorks = [
    { step: '01', title: 'Search Property', desc: 'Browse our verified listings', icon: Search },
    { step: '02', title: 'Show Interest', desc: 'No login required!', icon: Sparkles },
    { step: '03', title: 'Get Callback', desc: 'Within 24 hours', icon: Headphones },
    { step: '04', title: 'Visit & Finalize', desc: 'Close the deal', icon: BadgeCheck },
  ];

  return (
    <div className="min-h-screen">

      {/* ================================================================
          SWIGGY-STYLE HERO SECTION
          Red background · Location + Search bar · Two big white cards
      ================================================================ */}
      <section
        className="w-full relative bg-[#cd1927]"
        style={{ minHeight: '520px' }}
      >
        {/* ── Premium High-Resolution 1080p Left Background (Construction) ── */}
        <div className="absolute left-0 top-0 bottom-0 w-[50%] md:w-[40%] xl:w-[30%] z-0 pointer-events-none select-none opacity-95 overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=1080&q=100&auto=format&fit=crop"
            alt="Construction"
            className="w-full h-full object-cover object-right"
            style={{ 
               WebkitMaskImage: 'linear-gradient(to right, black 20%, transparent 100%)',
               maskImage: 'linear-gradient(to right, black 20%, transparent 100%)' 
            }}
          />
        </div>

        {/* ── Premium High-Resolution 1080p Right Background (Interior / Living Space) ── */}
        <div className="absolute right-0 top-0 bottom-0 w-[50%] md:w-[40%] xl:w-[30%] z-0 pointer-events-none select-none opacity-95 overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1615529182904-14819c35db37?w=1080&q=100&auto=format&fit=crop"
            alt="Interior"
            className="w-full h-full object-cover object-left"
            style={{ 
               WebkitMaskImage: 'linear-gradient(to left, black 20%, transparent 100%)',
               maskImage: 'linear-gradient(to left, black 20%, transparent 100%)' 
            }}
          />
        </div>

        {/* ── Subtle Central Glow ── */}
        <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.05)_0%,transparent_60%)] pointer-events-none" />

        {/* ── Centre content ── */}
        <div className="relative z-10 flex flex-col items-center px-4 py-16 md:py-20">

          {/* Location picker + Search bar */}
          <div className="flex flex-col sm:flex-row items-stretch gap-3 w-full max-w-2xl mb-10">

            {/* ── Location Picker with dropdown ── */}
            <div className="relative">
              <button
                onClick={() => !isDetectingLocation && setShowLocationDrop(!showLocationDrop)}
                className="flex items-center gap-2.5 bg-white rounded-2xl px-5 py-4 shadow-2xl hover:scale-[1.01] transition-all min-w-[210px] w-full group"
              >
                {/* Icon: spinner while detecting, green GPS dot when done */}
                {isDetectingLocation ? (
                  <Loader2 className="w-5 h-5 text-[#cd1927] flex-shrink-0 animate-spin" />
                                ) : locationDetected ? (
                  <div className="relative flex-shrink-0">
                    <MapPin className="w-5 h-5 text-[#cd1927]" />
                    <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#cd1927] animate-pulse border border-white" />
                  </div>
                ) : (
                  <MapPin className="w-5 h-5 text-[#cd1927] flex-shrink-0" />
                )}

                <span className="text-sm font-bold flex-1 text-left truncate"
                  style={{ color: isDetectingLocation ? '#9ca3af' : '#1a1a1a' }}>
                  {selectedLocation}
                </span>
                {!isDetectingLocation && (
                  <ChevronDown className={`w-4 h-4 text-neutral-400 flex-shrink-0 transition-transform duration-200 group-hover:text-[#cd1927] ${showLocationDrop ? 'rotate-180' : ''}`} />
                )}
              </button>

              {showLocationDrop && (
                <div className="absolute top-full left-0 mt-2 bg-white rounded-2xl shadow-2xl border border-neutral-100 py-2 z-50 min-w-full overflow-hidden">
                  <button
                    onClick={handleDetectLocation}
                    disabled={isDetectingLocation}
                    className="w-full text-left px-5 py-3 text-sm font-black flex items-center gap-3 transition-colors hover:bg-neutral-50 border-b border-neutral-50 text-[#cd1927] disabled:opacity-60"
                  >
                    {isDetectingLocation
                      ? <Loader2 className="w-4 h-4 animate-spin text-[#cd1927]" />
                      : <MapPin className="w-4 h-4 text-[#cd1927]" />}
                    {isDetectingLocation ? 'Detecting your location...' : locationDetected ? 'Re-detect my location' : 'Detect my location'}
                    {locationDetected && !isDetectingLocation && (
                      <span className="ml-auto w-2 h-2 rounded-full bg-emerald-400" />
                    )}
                  </button>
                  {locations.map(loc => (
                    <button
                      key={loc}
                      onClick={() => { setSelectedLocation(loc); setShowLocationDrop(false); }}
                      className={`w-full text-left px-5 py-3 text-sm font-bold flex items-center gap-3 transition-colors hover:bg-red-50 ${
                        selectedLocation === loc ? 'text-[#cd1927] bg-red-50/60' : 'text-neutral-700'
                      }`}
                    >
                      <MapPin className="w-4 h-4 text-[#cd1927]" />
                      {loc}
                      {selectedLocation === loc && <span className="ml-auto w-2 h-2 rounded-full bg-[#cd1927]" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* ── Search form + live dropdown wrapper ── */}
            <div className="relative flex-1">
              <form
                onSubmit={handleHeroSearch}
                className="flex items-center gap-3 bg-white rounded-2xl px-5 py-4 shadow-2xl"
              >
                <Search className="w-5 h-5 text-neutral-400 flex-shrink-0" />
                <input
                  type="text"
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                  onFocus={() => setIsSearchFocused(true)}
                  onBlur={() => setTimeout(() => setIsSearchFocused(false), 150)}
                  placeholder="Search materials, services or vendors..."
                  className="w-full bg-transparent outline-none text-sm font-semibold text-neutral-700 placeholder:text-neutral-400"
                />
                {heroSearch.trim() && (
                  <button
                    type="submit"
                    className="flex-shrink-0 bg-[#cd1927] text-white rounded-xl px-4 py-2 text-xs font-black hover:bg-[#a3141f] transition-colors"
                  >
                    Search
                  </button>
                )}
              </form>

              {/* ── Live Suggestions Dropdown ── */}
              <AnimatePresence>
                {isSearchFocused && searchSuggestions.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.15 }}
                    className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-neutral-100 overflow-hidden z-50"
                  >
                    {searchSuggestions.map((item, i) => (
                      <button
                        key={`${item.label}-${i}`}
                        onMouseDown={() => {
                          setHeroSearch(item.label);
                          setIsSearchFocused(false);
                          router.push(item.href);
                        }}
                        className="w-full flex items-center gap-3 px-5 py-3 text-left hover:bg-red-50 transition-colors group border-b border-neutral-50 last:border-0"
                      >
                        <Search className="w-4 h-4 text-neutral-300 group-hover:text-[#cd1927] flex-shrink-0 transition-colors" />
                        <span className="text-sm font-bold text-neutral-800 flex-1">{item.label}</span>
                        <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${
                          item.type === 'Category' ? 'bg-blue-50 text-blue-500' :
                          item.type === 'Material' ? 'bg-amber-50 text-amber-600' :
                          'bg-green-50 text-green-600'
                        }`}>{item.type}</span>
                      </button>
                    ))}
                    {heroSearch.trim() && (
                      <div className="px-5 py-3 bg-neutral-50 flex items-center gap-2">
                        <span className="text-xs text-neutral-400 font-semibold">Press Enter to search all results for</span>
                        <span className="text-xs font-black text-[#cd1927]">"{heroSearch}"</span>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* ── Two big Swiggy-style service cards ── */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 w-full max-w-3xl">

            {/* ——— Card 1 : Construction Materials ——— */}
            <Link
              href="/categories"
              className="relative bg-white rounded-[2rem] overflow-hidden group
                         hover:shadow-[0_20px_60px_rgba(0,0,0,0.25)] hover:-translate-y-2
                         transition-all duration-300"
              style={{ minHeight: '230px' }}
            >
              {/* Image on right side of card */}
              <img
                src="https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=600&q=90&auto=format&fit=crop"
                alt="Construction Materials"
                className="absolute right-0 top-0 h-full w-[48%] object-cover
                           group-hover:scale-105 transition-transform duration-500"
              />
              {/* Soft gradient mask so text is always readable */}
              <div
                className="absolute right-0 top-0 h-full w-[48%] pointer-events-none"
                style={{ background: 'linear-gradient(to right, white 0%, rgba(255,255,255,0.55) 45%, transparent 100%)' }}
              />

              {/* Text */}
              <div
                className="relative z-10 p-7 flex flex-col justify-between"
                style={{ minHeight: '230px' }}
              >
                <div>
                  <h2 className="text-[1.65rem] font-black text-neutral-900 uppercase leading-[1.1] tracking-tight">
                    Construction<br />Materials
                  </h2>
                  <p className="text-neutral-500 text-[10px] font-extrabold uppercase tracking-[0.18em] mt-2">
                    From Verified Vendors
                  </p>
                  <p className="text-[#cd1927] font-black text-[13px] mt-2">
                    Best Prices Guaranteed
                  </p>
                </div>
                <span className="inline-flex items-center gap-2 bg-[#cd1927] text-white rounded-full
                                  px-6 py-2.5 font-black text-sm self-start mt-5
                                  group-hover:bg-[#a3141f] transition-colors shadow-lg shadow-red-900/30">
                  Explore
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </div>
            </Link>

            {/* ——— Card 2 : Interior Experts ——— */}
            <Link
              href="/services"
              className="relative bg-white rounded-[2rem] overflow-hidden group
                         hover:shadow-[0_20px_60px_rgba(0,0,0,0.25)] hover:-translate-y-2
                         transition-all duration-300"
              style={{ minHeight: '230px' }}
            >
              {/* Image on right side of card */}
              <img
                src="https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=600&q=90&auto=format&fit=crop"
                alt="Interior Experts"
                className="absolute right-0 top-0 h-full w-[48%] object-cover
                           group-hover:scale-105 transition-transform duration-500"
              />
              {/* Soft gradient mask */}
              <div
                className="absolute right-0 top-0 h-full w-[48%] pointer-events-none"
                style={{ background: 'linear-gradient(to right, white 0%, rgba(255,255,255,0.55) 45%, transparent 100%)' }}
              />

              {/* Text */}
              <div
                className="relative z-10 p-7 flex flex-col justify-between"
                style={{ minHeight: '230px' }}
              >
                <div>
                  <h2 className="text-[1.65rem] font-black text-neutral-900 uppercase leading-[1.1] tracking-tight">
                    Interior<br />Experts
                  </h2>
                  <p className="text-neutral-500 text-[10px] font-extrabold uppercase tracking-[0.18em] mt-2">
                    Plumbing · Painting &amp; More
                  </p>
                  <p className="text-[#cd1927] font-black text-[13px] mt-2">
                    Upto 40% Off
                  </p>
                </div>
                <span className="inline-flex items-center gap-2 bg-[#cd1927] text-white rounded-full
                                  px-6 py-2.5 font-black text-sm self-start mt-5
                                  group-hover:bg-[#a3141f] transition-colors shadow-lg shadow-red-900/30">
                  Explore
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </div>
            </Link>

          </div>
        </div>
      </section>
      {/* ── END HERO ── */}


      {/* Construction Materials / Categories */}
      <section id="categories" className="pt-6 pb-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl md:text-3xl font-bold text-neutral-900 tracking-tight">Construction Materials</h2>
          </div>

          <div className="flex justify-between items-center mb-6 mt-8">
            <h3 className="text-lg md:text-2xl font-bold text-neutral-800 tracking-tight">Categories</h3>
          </div>

          <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 md:gap-6">
            {categoriesLoading ? (
              // Skeleton Loading
              [...Array(6)].map((_, i) => (
                <div key={i} className="w-full aspect-square rounded-[1.5rem] md:rounded-[2rem] bg-neutral-100 animate-pulse"></div>
              ))
            ) : categoriesError ? (
              <div className="col-span-full py-10 text-center bg-red-50 rounded-2xl border border-red-100">
                <p className="text-red-500 font-bold">Error: {categoriesError}</p>
                <p className="text-xs text-red-400 mt-1">Please check your API connection</p>
              </div>
            ) : categories.length === 0 ? (
              <div className="col-span-full py-10 text-center bg-neutral-50 rounded-2xl border border-neutral-100">
                <p className="text-neutral-500 font-bold">No categories available</p>
              </div>
            ) : (
              categories.slice(0, 11).map((item, index) => {
                const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://103.189.89.112:5001';
                return (
                <Link href={`/category/${item.name.toLowerCase()}`} key={index} className="relative group block w-full aspect-square rounded-[1.5rem] md:rounded-[2rem] overflow-hidden shadow-lg hover:shadow-2xl hover:shadow-[#cd1927]/20 transition-all duration-500 hover:-translate-y-2">
                  <img
                    src={item.image_url ? (item.image_url.startsWith('http') ? item.image_url : `${baseUrl}${item.image_url}`) : `https://image.pollinations.ai/prompt/${item.name ? encodeURIComponent(item.name + ' premium construction material') : 'construction%20material'}?width=600&height=600&nologo=true`}
                    alt={item.name}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-[cubic-bezier(0.25,0.46,0.45,0.94)]"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = `https://image.pollinations.ai/prompt/${item.name ? encodeURIComponent(item.name + ' premium construction material') : 'construction%20material'}?width=600&height=600&nologo=true`;
                    }}
                  />

                {/* Always-on gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent"></div>

                {/* Red hover overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#cd1927]/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

                <div className="absolute bottom-0 left-0 right-0 p-4 md:p-5 flex flex-col justify-end">
                  <span className="text-[14px] md:text-lg font-black text-white tracking-tight leading-tight group-hover:translate-x-1 transition-transform duration-300">{item.name}</span>

                  {/* Animated underline */}
                  <div className="h-0.5 bg-white/20 w-6 mt-1.5 overflow-hidden">
                    <div className="h-full bg-white w-full -translate-x-full group-hover:translate-x-0 transition-transform duration-500"></div>
                  </div>
                </div>
              </Link>
                );
              })
            )}

            {/* View All Button Tile (renders if categories > 11) */}
            {!categoriesLoading && categories.length > 11 && (
              <Link href="/categories" className="relative group flex items-center justify-center w-full aspect-square rounded-[1.5rem] md:rounded-[2rem] overflow-hidden bg-neutral-50 hover:bg-[#cd1927]/5 transition-all duration-500 hover:-translate-y-2 border-2 border-dashed border-neutral-200 hover:border-[#cd1927]/30 shadow-sm cursor-pointer">
                <div className="flex flex-col items-center">
                  <div className="w-10 h-10 md:w-14 md:h-14 rounded-full bg-white flex items-center justify-center mb-3 shadow-[0_4px_15px_-4px_rgba(0,0,0,0.05)] group-hover:scale-110 group-hover:bg-[#cd1927] group-hover:text-white transition-all duration-300 text-neutral-400">
                    <ArrowRight className="w-5 h-5" strokeWidth={2.5} />
                  </div>
                  <span className="text-[13px] md:text-[15px] font-extrabold text-neutral-500 group-hover:text-[#cd1927] tracking-tight">View All</span>
                </div>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Nearby Vendors Section */}
      <section className="py-12 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-8">
            <div>
              <h2 className="text-2xl md:text-3xl font-black text-neutral-900 tracking-tighter mb-1">Nearby <span className="text-[#cd1927]">Vendors.</span></h2>
              <p className="text-sm md:text-base text-neutral-500 font-medium tracking-tight">Verified local shops within your reach</p>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/vendors" className="hidden md:flex items-center text-[#cd1927] font-black text-[11px] uppercase tracking-[0.2em] hover:opacity-80 transition-opacity ml-4">
                View All <ChevronRight className="w-4 h-4 ml-1" />
              </Link>
            </div>
          </div>

          <div className="relative group/nearby">
            {/* Floating Navigation Arrows */}
            <div className="hidden md:block">
              <button
                onClick={() => scrollVendors('left')}
                className={`absolute left-0 top-[42%] -translate-y-1/2 -translate-x-1/2 z-20 w-12 h-12 rounded-full bg-white shadow-[0_8px_30px_rgba(0,0,0,0.12)] flex items-center justify-center text-neutral-800 transition-all border border-neutral-100 hover:scale-110 active:scale-95 ${
                  scrollPosition <= 0 ? 'opacity-0 pointer-events-none' : 'opacity-100'
                }`}
              >
                <ArrowRight className="w-6 h-6 rotate-180" strokeWidth={2.5} />
              </button>

              <button
                onClick={() => scrollVendors('right')}
                className="absolute right-0 top-[42%] -translate-y-1/2 translate-x-1/2 z-20 w-12 h-12 rounded-full bg-white shadow-[0_8px_30px_rgba(0,0,0,0.12)] flex items-center justify-center text-neutral-800 transition-all border border-neutral-100 hover:scale-110 active:scale-95"
              >
                <ArrowRight className="w-6 h-6" strokeWidth={2.5} />
              </button>
            </div>

            <div
              ref={vendorScrollRef}
              onScroll={handleScroll}
              className="flex space-x-6 overflow-x-auto pb-10 scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0 scroll-smooth"
            >
            {nearbyVendors.map((vendor) => (
              <motion.div
                key={vendor.id}
                whileHover={{ y: -5 }}
                className="flex-none w-72 md:w-80 group cursor-pointer"
              >
                <Link href={`/vendors/${vendor.id}`}>
                  <div className="relative aspect-[4/3] rounded-[2rem] overflow-hidden shadow-lg border border-neutral-100 bg-neutral-100">
                    <img
                      src={vendor.image}
                      alt={vendor.name}
                      className="w-full h-full object-cover text-transparent group-hover:scale-105 transition-transform duration-700 bg-neutral-200"
                      onError={(e) => { 
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = vendor.fallbackSrc; 
                      }}
                    />

                    {/* Distance Badge */}
                    <div className="absolute top-4 left-4 flex items-center bg-white/95 backdrop-blur-sm px-3 py-1.5 rounded-full shadow-md border border-neutral-100">
                      <MapPin className="w-3 h-3 text-[#cd1927] mr-1.5" />
                      <span className="text-[10px] font-black text-neutral-900 tracking-tight uppercase">{vendor.distance}</span>
                    </div>

                    {/* Rating Badge */}
                    <div className="absolute bottom-4 left-4 flex items-center bg-neutral-900/90 backdrop-blur-sm px-3 py-1.5 rounded-xl text-white">
                      <Star className="w-3 h-3 text-yellow-400 fill-yellow-400 mr-1.5" />
                      <span className="text-[11px] font-black">{vendor.rating}</span>
                    </div>

                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  </div>

                  <div className="mt-4 px-2">
                    <h3 className="text-lg font-black text-neutral-900 tracking-tight leading-tight group-hover:text-[#cd1927] transition-colors line-clamp-1">{vendor.name}</h3>
                    <div className="flex items-center text-[10px] font-black uppercase tracking-[0.1em] text-neutral-400 mt-1">
                      <span>{vendor.category}</span>
                      <span className="mx-2 text-[#cd1927] opacity-40">•</span>
                      <span>{vendor.location}</span>
                    </div>

                    <div className="mt-4 pt-4 border-t border-neutral-100/60">
                      <p className="text-[9px] font-black uppercase text-neutral-400 tracking-[0.2em] mb-1">Starting Price</p>
                      <PriceDisplay price={vendor.startingPrice} unit={vendor.unit} size="default" />
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}

            {/* View All Card */}
            <Link href="/vendors" className="flex-none w-56 group">
              <div className="h-full aspect-[3/4] md:aspect-auto md:h-[260px] rounded-[2rem] border-2 border-dashed border-neutral-200 flex flex-col items-center justify-center p-8 bg-neutral-50/50 hover:bg-[#cd1927]/5 hover:border-[#cd1927]/30 transition-all duration-300">
                <div className="w-14 h-14 rounded-full bg-white flex items-center justify-center mb-4 shadow-sm group-hover:scale-110 transition-transform text-[#cd1927]">
                  <ArrowRight className="w-6 h-6" strokeWidth={3} />
                </div>
                <span className="text-[15px] font-black text-neutral-900 tracking-tight">View All</span>
                <span className="text-[10px] font-black uppercase tracking-widest text-[#cd1927] mt-1 opacity-60 group-hover:opacity-100">12+ Vendors</span>
              </div>
            </Link>
            </div>
          </div>
        </div>
      </section>

      {/* New and Noteworthy */}
      <section className="py-12 bg-neutral-50 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-6">
            <h2 className="text-2xl md:text-3xl font-bold text-neutral-900 tracking-tight mb-1">New and noteworthy</h2>
            <p className="text-sm md:text-base text-neutral-500 font-medium">Most booked services this week</p>
          </div>

          <div className="flex space-x-4 overflow-x-auto pb-6 no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
            {popularServices.map((service, index) => (
              <div key={index} className="flex-none w-64 bg-white rounded-2xl shadow-sm border border-neutral-100 overflow-hidden group hover:shadow-md transition-all">
                <div className="h-40 relative overflow-hidden bg-neutral-100">
                  <img 
                     src={service.image} 
                     alt={service.name} 
                     className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                     onError={(e) => {
                       e.currentTarget.onerror = null;
                       e.currentTarget.src = `https://image.pollinations.ai/prompt/${encodeURIComponent(service.name + ' home service interior photography')}?width=600&height=400&nologo=true`;
                     }}
                  />
                </div>
                <div className="p-4">
                  <h4 className="font-bold text-neutral-900 mb-1">{service.name}</h4>
                  <div className="flex items-center text-sm font-medium text-neutral-600">
                    <Star className="w-4 h-4 text-yellow-400 fill-yellow-400 mr-1" />
                    <span>{service.rating}</span>
                    <span className="text-neutral-400 ml-1">({service.reviews})</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Home Services / Interior Experts */}
      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl md:text-3xl font-bold text-neutral-900 tracking-tight mb-8">Home Services</h2>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
            {homeServices.slice(0, 9).map((service, index) => (
              <Link href="/services" key={index} className="relative group block w-full aspect-[4/5] rounded-[1.5rem] md:rounded-[2rem] overflow-hidden shadow-lg hover:shadow-2xl hover:shadow-[#cd1927]/20 transition-all duration-500 hover:-translate-y-2">
                <img 
                   src={service.image} 
                   alt={service.name} 
                   className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-[cubic-bezier(0.25,0.46,0.45,0.94)]" 
                   onError={(e) => {
                     e.currentTarget.onerror = null;
                     e.currentTarget.src = `https://image.pollinations.ai/prompt/${encodeURIComponent(service.name + ' professional home interior')}?width=600&height=600&nologo=true`;
                   }}
                />

                {/* Always-on subtle gradient for readability */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent"></div>

                {/* Red hover overlay glow */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#cd1927]/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

                <div className="absolute bottom-0 left-0 right-0 p-5 md:p-6 flex flex-col justify-end">
                  <span className="text-[15px] md:text-lg font-black text-white tracking-tight leading-tight group-hover:translate-x-1 transition-transform duration-300">{service.name}</span>

                  {/* Animated underline */}
                  <div className="h-0.5 bg-white/20 w-8 mt-2 overflow-hidden">
                    <div className="h-full bg-white w-full -translate-x-full group-hover:translate-x-0 transition-transform duration-500"></div>
                  </div>
                </div>
              </Link>
            ))}

            {/* View All Tile for Services */}
            {homeServices.length > 9 && (
              <Link href="/services" className="relative group flex items-center justify-center w-full aspect-[4/5] rounded-[1.5rem] md:rounded-[2rem] overflow-hidden bg-neutral-50 hover:bg-[#cd1927]/5 transition-all duration-500 hover:-translate-y-2 border-2 border-dashed border-neutral-200 hover:border-[#cd1927]/30 shadow-sm cursor-pointer">
                <div className="flex flex-col items-center">
                  <div className="w-10 h-10 md:w-14 md:h-14 rounded-full bg-white flex items-center justify-center mb-3 shadow-[0_4px_15px_-4px_rgba(0,0,0,0.05)] group-hover:scale-110 group-hover:bg-[#cd1927] group-hover:text-white transition-all duration-300 text-neutral-400">
                    <ArrowRight className="w-5 h-5" strokeWidth={2.5} />
                  </div>
                  <span className="text-[13px] md:text-[15px] font-extrabold text-neutral-500 group-hover:text-[#cd1927] tracking-tight">View All</span>
                </div>
              </Link>
            )}
          </div>

        </div>
      </section>

      {/* Testimonials - Premium Dark Edition */}
      <section className="py-32 bg-[#0A0A0A] relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#cd1927]/10 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-[#cd1927]/5 rounded-full blur-[120px] translate-y-1/2 -translate-x-1/2"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-24">
            <span className="inline-block text-[#cd1927] font-black text-xs uppercase tracking-[0.5em] mb-4">The Gold Standard</span>
            <h2 className="text-4xl md:text-6xl font-black text-white tracking-tighter mb-6">Client <span className="text-[#cd1927]">Testimonials.</span></h2>
            <p className="text-neutral-400 max-w-2xl mx-auto font-medium text-lg">Excellence recognized by Bangalore's most discerning property investors.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="group relative bg-white/[0.03] backdrop-blur-sm rounded-[3rem] p-12 border border-white/5 hover:border-[#cd1927]/30 transition-all duration-700 hover:-translate-y-2">
                <div className="absolute -top-8 right-12 opacity-10 group-hover:opacity-20 transition-opacity">
                  <Quote className="w-20 h-20 text-white" />
                </div>

                <div className="flex items-center mb-10">
                  <div className="w-12 h-12 bg-gradient-to-br from-[#cd1927] to-[#a3141f] rounded-2xl flex items-center justify-center shadow-xl shadow-[#cd1927]/20">
                    <Quote className="w-6 h-6 text-white" />
                  </div>
                  <div className="ml-5 flex">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="w-3 h-3 text-[#cd1927] fill-[#cd1927] mr-1" />
                    ))}
                  </div>
                </div>

                <p className="text-neutral-300 mb-12 leading-relaxed font-medium italic text-lg relative z-10">
                  "{testimonial.text}"
                </p>

                <div className="flex items-center pt-8 border-t border-white/5">
                  <div className="relative">
                    <img src={testimonial.image} alt={testimonial.name} className="w-16 h-16 rounded-full object-cover border-2 border-white/10 group-hover:border-[#cd1927] transition-colors" />
                    <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-[#cd1927] rounded-full flex items-center justify-center border-2 border-[#0A0A0A]">
                      <CheckCircle className="w-3 h-3 text-white" />
                    </div>
                  </div>
                  <div className="ml-5">
                    <h4 className="font-black text-white tracking-tight text-lg">{testimonial.name}</h4>
                    <p className="text-[#cd1927] text-xs font-black uppercase tracking-[0.2em]">Our Elite Clients</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="relative">
              <div className="grid grid-cols-2 gap-4">
                <img src="https://images.unsplash.com/photo-1541888081-3091e6005720?w=400&fit=crop&q=80" alt="Construction materials" className="rounded-2xl shadow-xl h-48 object-cover w-full" />
                <img src="https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=400&fit=crop&q=80" alt="Expert services" className="rounded-2xl shadow-xl h-48 object-cover w-full mt-8" />
                <img src="https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=400&fit=crop&q=80" alt="Premium cement" className="rounded-2xl shadow-xl h-48 object-cover w-full" />
                <img src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=400&fit=crop&q=80" alt="Interior design" className="rounded-2xl shadow-xl h-48 object-cover w-full mt-8" />
              </div>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-2xl p-6 shadow-2xl border border-neutral-100">
                <div className="flex items-center space-x-4">
                  <div className="w-14 h-14 bg-gradient-to-br from-[#cd1927] to-[#a3141f] rounded-xl flex items-center justify-center">
                    <Award className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <p className="text-3xl font-bold text-neutral-900">15+</p>
                    <p className="text-neutral-500 font-medium">Years Experience</p>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <span className="inline-block text-[#cd1927] font-semibold text-sm uppercase tracking-wider bg-[#cd1927]/10 px-4 py-2 rounded-full mb-4">Why Choose Us</span>
              <h2 className="text-3xl md:text-4xl font-bold text-neutral-900 mb-6">
                Your Trusted Partner for <span className="text-[#cd1927]">Quality execution</span>
              </h2>
              <p className="text-neutral-600 mb-8 leading-relaxed text-base md:text-lg">
                We are committed to delivering premium construction materials and highly-rated professional services right to your doorstep. With rigorous quality checks and a seamless booking process, your next project is in safe hands.
              </p>
              <div className="space-y-4 mb-8">
                {[
                  '100% verified premium construction materials',
                  'Expert professionals for all your home services',
                  'Transparent pricing with no hidden costs',
                  'Quick delivery and hassle-free scheduling',
                  'Dedicated support team available 24/7'
                ].map((item, index) => (
                  <div key={index} className="flex items-center space-x-3 group">
                    <div className="w-6 h-6 bg-[#cd1927] rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                      <CheckCircle className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-neutral-700 font-semibold">{item}</span>
                  </div>
                ))}
              </div>
              <Link href="/about" className="btn-mmp-primary flex items-center space-x-2">
                <span>Learn More About Us</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-[#cd1927] via-[#cd1927] to-[#a3141f] relative overflow-hidden text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <h2 className="text-3xl md:text-5xl font-bold mb-6 tracking-tight">Ready to Start Your Next Project?</h2>
          <p className="text-white/90 mb-10 text-lg md:text-xl max-w-2xl mx-auto font-medium">Browse our extensive catalog of quality materials or book a trusted service professional today.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/categories" className="btn-mmp-white !px-10 flex items-center justify-center space-x-2">
              <span>Shop Materials</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link href="/services" className="bg-white/10 backdrop-blur-sm border-2 border-white/30 px-10 py-4 rounded-xl font-bold hover:bg-white/20 transition-colors flex items-center justify-center">
              Book a Service
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
