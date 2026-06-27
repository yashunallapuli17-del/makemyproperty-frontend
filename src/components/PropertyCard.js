"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { MapPin, Bed, Bath, Maximize, Heart, ArrowRight } from 'lucide-react';
import InterestModal from './InterestModal';
import PriceDisplay from './PriceDisplay';
import { useCart } from './CartContext';
import { useAuth } from './AuthContext';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || '/api').replace(/\/api$/, '');

const prefixImageUrl = (url) => {
  if (!url) return 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800';
  if (url.startsWith('http')) return url;
  return `${API_BASE}${url}`;
};

const PropertyCard = ({ property }) => {
  const [showInterestModal, setShowInterestModal] = useState(false);
  const { toggleWishlist, isInWishlist } = useCart() || {};
  const { user } = useAuth();
  const router = useRouter();
  const wishlisted = isInWishlist ? isInWishlist(property.id) : false;
  const rawImages = property.images && property.images.length > 0
    ? property.images
    : ['https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1200&q=95&auto=format&fit=crop'];
  const images = rawImages.map(prefixImageUrl);

  const formatPrice = (price, priceType) => {
    if (price >= 10000000) {
      return `₹${(price / 10000000).toFixed(2)} Cr`;
    } else if (price >= 100000) {
      return `₹${(price / 100000).toFixed(2)} L`;
    } else {
      return `₹${price.toLocaleString()}`;
    }
  };

  const handleEnquire = (e) => {
    e.preventDefault();
    setShowInterestModal(true);
  };

  return (
    <>
      <div className="card-mmp overflow-hidden h-full flex flex-col group">
        {/* Image Area */}
        <div className="relative h-64 overflow-hidden">
          <Link href={`/properties/${property.id}`}>
            <img
              src={images[0]}
              alt={property.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
          </Link>
          <div className="absolute top-4 left-4 flex gap-2">
            <span className="badge-mmp !bg-white/90 !text-neutral-900 !backdrop-blur-sm shadow-sm">
              {property.property_type}
            </span>
            {property.is_featured && (
              <span className="badge-mmp shadow-sm">
                Featured
              </span>
            )}
          </div>
          <button
            onClick={(e) => {
              e.preventDefault();
              if (!user) {
                toast.error('Please login to save to wishlist');
                router.push('/login');
                return;
              }
              const adding = !wishlisted;
              toggleWishlist({
                id: property.id,
                title: property.title,
                price: property.price,
                price_type: property.price_type,
                images: property.images,
                area: property.area,
                city: property.city,
                property_type: property.property_type,
                bedrooms: property.bedrooms,
                bathrooms: property.bathrooms,
                area_sqft: property.area_sqft,
                is_featured: property.is_featured,
                created_at: property.created_at,
              });
              toast.success(adding ? 'Added to wishlist!' : 'Removed from wishlist');
            }}
            className={`absolute top-4 right-4 p-2 bg-white/90 backdrop-blur-sm rounded-full transition-all hover:scale-110 ${
              wishlisted ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
            }`}
            aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          >
            <Heart
              className="w-5 h-5"
              fill={wishlisted ? '#cd1927' : 'none'}
              stroke={wishlisted ? '#cd1927' : 'currentColor'}
              strokeWidth={2}
            />
          </button>
          
          {/* Price Tag Overlay */}
          <div className="absolute bottom-4 left-4 bg-white rounded-lg px-3 py-1.5 shadow-lg">
             <PriceDisplay 
                price={formatPrice(property.price, property.price_type).replace('₹', '')} 
                unit={property.price_type === 'rent' ? 'mo' : ''} 
                size="sm" 
             />
          </div>
        </div>

        {/* Content Area */}
        <div className="p-6 flex flex-col flex-grow">
          <div className="flex items-center text-neutral-400 text-xs font-bold uppercase tracking-widest mb-2">
            <MapPin className="w-3 h-3 mr-1 text-[#cd1927]" />
            {property.area}, {property.city}
          </div>
          <Link href={`/properties/${property.id}`}>
            <h3 className="text-xl font-bold text-neutral-900 mb-3 group-hover:text-[#cd1927] transition-colors line-clamp-1">
              {property.title}
            </h3>
          </Link>
          
          {/* Features Row */}
          <div className="flex items-center justify-between py-4 border-t border-b border-neutral-100">
            <div className="flex flex-col items-center flex-1">
              <div className="flex items-center text-neutral-800 font-bold mb-0.5">
                <Bed className="w-4 h-4 mr-1.5 text-neutral-400" />
                {property.bedrooms || '0'}
              </div>
              <span className="text-xs text-neutral-400 font-bold uppercase tracking-wider">Beds</span>
            </div>
            <div className="w-px h-8 bg-neutral-100"></div>
            <div className="flex flex-col items-center flex-1">
              <div className="flex items-center text-neutral-800 font-bold mb-0.5">
                <Bath className="w-4 h-4 mr-1.5 text-neutral-400" />
                {property.bathrooms || '0'}
              </div>
              <span className="text-xs text-neutral-400 font-bold uppercase tracking-wider">Baths</span>
            </div>
            <div className="w-px h-8 bg-neutral-100"></div>
            <div className="flex flex-col items-center flex-1">
              <div className="flex items-center text-neutral-800 font-bold mb-0.5">
                <Maximize className="w-4 h-4 mr-1.5 text-neutral-400" />
                {property.area_sqft || '0'}
              </div>
              <span className="text-xs text-neutral-400 font-bold uppercase tracking-wider">Sq.Ft</span>
            </div>
          </div>

          {/* Action Bar */}
          <div className="mt-auto pt-6 flex items-center justify-between">
            <button 
              onClick={handleEnquire}
              className="text-xs font-black text-[#cd1927] uppercase tracking-widest flex items-center group/btn"
            >
              Interested
              <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover/btn:translate-x-1" />
            </button>
            <div className="text-xs font-bold text-neutral-400 uppercase">
              {new Date(property.created_at).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
            </div>
          </div>
        </div>
      </div>

      <InterestModal 
        isOpen={showInterestModal} 
        onClose={() => setShowInterestModal(false)} 
        property={property} 
      />
    </>
  );
};

export default PropertyCard;

