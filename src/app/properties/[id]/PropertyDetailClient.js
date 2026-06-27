"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  MapPin, Bed, Bath, Maximize, Building2, Calendar, ArrowLeft,
  Share2, Heart, Phone, Check, ExternalLink, IndianRupee,
  ShieldCheck, ArrowUpRight, Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import InterestModal from '@/components/InterestModal';
import PriceDisplay from '@/components/PriceDisplay';

const PropertyDetailClient = ({ property }) => {
  const [showInterestModal, setShowInterestModal] = useState(false);
  const [activeImage, setActiveImage] = useState(0);

  const formatPrice = (price, priceType) => {
    if (price >= 10000000) {
      return `₹${(price / 10000000).toFixed(2)} Cr`;
    } else if (price >= 100000) {
      return `₹${(price / 100000).toFixed(2)} L`;
    } else {
      return `₹${price.toLocaleString()}`;
    }
  };

  const images = property.images?.length > 0
    ? property.images
    : ['https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1200'];

  // Diagnostic log to trace data flow
  useEffect(() => {
    console.log('Property Data:', property);
    console.log('Processed Amenities:', property.amenities);
  }, [property]);

  let amenities = [];
  if (Array.isArray(property.amenities) && property.amenities.length > 0) {
    amenities = property.amenities;
  } else if (typeof property.amenities === 'string' && property.amenities.length > 0) {
    amenities = property.amenities.split(',').map(item => item.trim());
  }

  return (
    <div className="min-h-screen bg-neutral-50 pt-12 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumbs / Back */}
        <Link href="/properties" className="inline-flex items-center space-x-2 text-neutral-500 hover:text-[#cd1927] transition-colors mb-8 font-medium">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to properties</span>
        </Link>

        <div className="grid lg:grid-cols-12 gap-10">
          {/* Main Content */}
          <div className="lg:col-span-8">
            <h1 className="text-3xl font-bold text-neutral-900 mb-2">{property.title}</h1>
            <div className="flex items-center text-neutral-500 mb-6">
              <MapPin className="w-4 h-4 mr-1 text-[#cd1927]" />
              <span>{property.area}, {property.city}</span>
            </div>

            {/* Image Gallery */}
            <div className="bg-white rounded-3xl overflow-hidden shadow-lg mb-8">
              <div className="aspect-[16/9] relative">
                <img src={images[activeImage]} alt={property.title} className="w-full h-full object-cover" />
              </div>
              <div className="p-4 flex gap-4 overflow-x-auto no-scrollbar">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImage(idx)}
                    className={`flex-shrink-0 w-24 h-16 rounded-xl overflow-hidden border-2 transition-all ${activeImage === idx ? 'border-[#cd1927]' : 'border-transparent'}`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

            {/* Property Features */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-neutral-100 flex flex-col items-center text-center">
                <Maximize className="w-6 h-6 text-[#cd1927] mb-3" />
                <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">Area</span>
                <p className="font-bold text-neutral-900">{property.area_sqft || 'N/A'} Sqft</p>
              </div>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-neutral-100 flex flex-col items-center text-center">
                <Bed className="w-6 h-6 text-[#cd1927] mb-3" />
                <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">Beds</span>
                <p className="font-bold text-neutral-900">{property.bedrooms || '0'}</p>
              </div>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-neutral-100 flex flex-col items-center text-center">
                <Bath className="w-6 h-6 text-[#cd1927] mb-3" />
                <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">Baths</span>
                <p className="font-bold text-neutral-900">{property.bathrooms || '0'}</p>
              </div>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-neutral-100 flex flex-col items-center text-center">
                <Building2 className="w-6 h-6 text-[#cd1927] mb-3" />
                <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">Type</span>
                <p className="font-bold text-neutral-900 truncate">{property.property_subtype}</p>
              </div>
            </div>

            {/* Description */}
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-neutral-100 mb-10">
              <h2 className="text-2xl font-bold text-neutral-900 mb-6">Property Description</h2>
              <p className="text-neutral-600 leading-relaxed whitespace-pre-wrap">
                {property.description}
              </p>
            </div>

            {/* Amenities */}
            {amenities.length > 0 && (
              <div className="bg-white rounded-3xl p-8 shadow-sm border border-neutral-100">
                <h2 className="text-2xl font-bold text-neutral-900 mb-6">Amenities</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-y-4 gap-x-6">
                  {amenities.map((item, i) => (
                    <div key={i} className="flex items-center space-x-3 text-neutral-700">
                      <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                      <span className="text-sm font-medium">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-4">
            <div className="sticky top-28 space-y-8">
              {/* Pricing & CTA Card */}
                <div className="card-mmp p-8 !shadow-xl">
                  <div className="mb-6">
                    <span className="text-xs font-bold text-neutral-400 uppercase tracking-widest block mb-1">Price</span>
                    <PriceDisplay 
                      price={formatPrice(property.price).replace('₹', '')} 
                      unit={property.price_type === 'rent' ? 'mo' : ''} 
                      size="xl" 
                    />
                  </div>

                  <button
                    onClick={() => setShowInterestModal(true)}
                    className="btn-mmp-primary w-full"
                  >
                    Interested
                  </button>
                  <div className="flex items-center justify-center space-x-2 text-neutral-500 text-sm mt-4">
                    <ShieldCheck className="w-4 h-4 text-green-500" />
                    <span>Verified Listing</span>
                  </div>
                </div>

              {/* Contact Card */}
              <div className="bg-gradient-to-br from-[#cd1927] to-[#a3141f] rounded-3xl p-8 shadow-xl text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                <div className="relative z-10">
                  <h3 className="text-xl font-bold mb-6 tracking-tight">Need Expert Advice?</h3>
                  <div className="flex items-center space-x-4 mb-8">
                    <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center overflow-hidden border border-white/20">
                      <img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR0qrRsN4DsL58uOJ1s2IAnejBjZ8iw1xVi5Lt_P1HlH_6xmZx6yA5oBUTyRu9stMA8wx0j&s?w=150" alt="Agent" className="w-full h-full object-cover" />
                    </div>
                    <div>
                      {/* <p className="font-bold">Rajesh Sharma</p> */}
                      <p className="text-[10px] font-black uppercase tracking-widest text-white/70">Connect to Our Expert</p>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <button className="btn-mmp-white w-full !text-xs  flex items-center justify-center space-x-3">
                      <Phone className="w-4 h-4" />
                      <span>Direct Call</span>
                    </button>
                    <button className="w-full py-4 bg-[#25D366] text-white rounded-xl font-black text-xs uppercase tracking-widest hover:opacity-90 transition-all flex items-center justify-center space-x-3 shadow-lg">
                      <Zap className="w-4 h-4" />
                      <span>WhatsApp</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <InterestModal
        isOpen={showInterestModal}
        onClose={() => setShowInterestModal(false)}
        property={property}
      />
    </div>
  );
};

export default PropertyDetailClient;
