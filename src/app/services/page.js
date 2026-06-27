'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, LayoutGrid, Search, ArrowRight, Star, Clock, Shield, CheckCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';

const homeServices = [
  { id: 1, slug: 'cleaning',     title: 'Cleaning',     subtitle: 'Deep & Regular Cleaning',    description: 'Professional home & office cleaning services',      image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=600&q=80', rating: '4.8', duration: '2-4 hrs',  tag: 'Most Booked' },
  { id: 2, slug: 'plumbing',     title: 'Plumbing',     subtitle: 'Repairs & Installation',       description: 'Expert plumbing solutions for your home',             image: 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?w=600&q=80', rating: '4.7', duration: '1-3 hrs',  tag: 'Quick Fix' },
  { id: 3, slug: 'electrical',   title: 'Electrical',   subtitle: 'Wiring & Repairs',             description: 'Safe certified electrical work done right',            image: 'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?w=600&q=80', rating: '4.9', duration: '1-5 hrs',  tag: 'Top Rated' },
  { id: 4, slug: 'interiors',    title: 'Interiors',    subtitle: 'Design & Renovation',          description: 'Transform your living space with style',              image: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=600&q=80', rating: '4.8', duration: '1-7 days', tag: 'Premium' },
  { id: 5, slug: 'painting',     title: 'Painting',     subtitle: 'Interior & Exterior',          description: 'Fresh coats, flawless finish every time',             image: 'https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=600&q=80', rating: '4.7', duration: '1-3 days', tag: 'Popular' },
  { id: 6, slug: 'landscaping',  title: 'Landscaping',  subtitle: 'Garden & Outdoor Care',        description: 'Beautify your outdoor spaces year-round',             image: 'https://images.unsplash.com/photo-1558904541-efa843a96f0f?w=600&q=80', rating: '4.6', duration: '2-6 hrs',  tag: '' },
  { id: 7, slug: 'maintenance',  title: 'Maintenance',  subtitle: 'General Home Repairs',         description: 'All-in-one handyman for everyday fixes',              image: 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=600&q=80', rating: '4.7', duration: '1-4 hrs',  tag: '' },
  { id: 8, slug: 'construction', title: 'Construction', subtitle: 'Build & Renovate',             description: 'End-to-end construction for homes & offices',         image: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=600&q=80', rating: '4.8', duration: 'Custom',   tag: '' },
  { id: 9, slug: 'fixtures',     title: 'Fixtures',     subtitle: 'Fittings & Installations',     description: 'Professional fixture installation & repair',          image: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=600&q=80', rating: '4.6', duration: '1-3 hrs',  tag: '' },
  { id: 10, slug: 'legal',       title: 'Legal',        subtitle: 'Property Legal Services',      description: 'Expert legal support for all property matters',       image: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=600&q=80', rating: '4.9', duration: 'Varies',   tag: 'Expert' },
];

// ── (Booking modal removed — booking happens on /services/[slug]) ──────────


// ── Main Page ──────────────────────────────────────────────────────────────
export default function ServicesPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = homeServices.filter(s =>
    s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.subtitle.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50 pb-24 font-poppins">

      {/* ── Header Banner ── */}
      <div className="w-full bg-[#cd1927] pt-24 md:pt-32 pb-16 px-4 sm:px-6 shadow-xl relative z-10 overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-black/10 rounded-full translate-y-1/2 -translate-x-1/2 pointer-events-none" />

        <div className="max-w-7xl mx-auto relative flex flex-col md:flex-row justify-between md:items-end gap-8">
          <div className="flex flex-col">
            <Link href="/" className="inline-flex items-center text-white/80 hover:text-white mb-10 uppercase tracking-widest text-[11px] font-black transition-colors">
              <ChevronLeft className="w-4 h-4 mr-1 stroke-[3]" />
              BACK TO HOME
            </Link>

            <div className="flex items-center text-white/90 mb-3 uppercase tracking-widest text-[11px] font-black">
              <LayoutGrid className="w-4 h-4 mr-2" />
              ALL HOME SERVICES
            </div>

            <h1 className="text-5xl md:text-7xl font-black tracking-tighter leading-none italic uppercase flex flex-col sm:flex-row gap-2 sm:gap-4 drop-shadow-sm">
              <span className="text-white">HOME</span>
              <span className="text-white/40">SERVICES.</span>
            </h1>

            <p className="text-white/90 text-sm md:text-base font-medium max-w-xl mt-6 leading-relaxed">
              Trusted professionals for all your home needs. Book in seconds — a verified agent confirms within 30 minutes.
            </p>

            <div className="flex flex-wrap gap-4 mt-6">
              {[
                { icon: Shield, label: 'Verified Experts' },
                { icon: Star, label: 'Rated 4.8★' },
                { icon: Clock, label: 'Agent in 30 mins' },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 px-4 py-2 rounded-full">
                  <Icon className="w-3.5 h-3.5 text-white" />
                  <span className="text-white text-[11px] font-black uppercase tracking-widest">{label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Search */}
          <div className="w-full md:w-80 relative shrink-0">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/60" />
            <input
              type="text"
              placeholder="Find a service..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/10 border border-white/20 text-white placeholder-white/60 rounded-2xl py-3.5 pl-12 pr-4 focus:outline-none focus:bg-white/20 hover:bg-white/15 transition-all placeholder:text-[13px] font-semibold tracking-wide"
            />
          </div>
        </div>
      </div>

      {/* ── Services Grid ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-12">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 text-center space-y-3">
            <Search className="w-12 h-12 text-neutral-300" />
            <p className="text-xl font-black text-neutral-400">No services found</p>
            <button onClick={() => setSearchQuery('')} className="text-[#cd1927] font-bold hover:underline text-sm">
              Clear search
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filtered.map((service) => (
              <div
                key={service.id}
                onClick={() => router.push(`/services/${service.slug}`)}
                className="group bg-white rounded-[2rem] overflow-hidden shadow-sm border border-neutral-100 hover:shadow-2xl hover:shadow-[#cd1927]/10 hover:-translate-y-2 transition-all duration-400 flex flex-col cursor-pointer"
              >
                {/* Image */}
                <div className="relative aspect-[16/10] overflow-hidden bg-neutral-100">
                  <img
                    src={service.image}
                    alt={service.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                    onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1541888081-3091e6005720?w=600&q=80'; }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

                  {service.tag && (
                    <span className="absolute top-3 left-3 bg-[#cd1927] text-white text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full shadow-lg">
                      {service.tag}
                    </span>
                  )}
                  <div className="absolute bottom-3 left-3 flex items-center bg-black/70 backdrop-blur-sm text-white text-[11px] font-bold px-2.5 py-1 rounded-full gap-1">
                    <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" /> {service.rating}
                  </div>
                  <div className="absolute bottom-3 right-3 flex items-center bg-black/70 backdrop-blur-sm text-white text-[11px] font-bold px-2.5 py-1 rounded-full gap-1">
                    <Clock className="w-3 h-3 text-neutral-300" /> {service.duration}
                  </div>
                </div>

                {/* Content */}
                <div className="p-5 flex flex-col flex-grow">
                  <div className="flex-grow">
                    <p className="text-[10px] font-black uppercase tracking-widest text-[#cd1927] mb-1">{service.subtitle}</p>
                    <h3 className="text-xl font-black text-neutral-900 tracking-tight group-hover:text-[#cd1927] transition-colors mb-2">{service.title}</h3>
                    <p className="text-neutral-500 text-sm font-medium leading-relaxed">{service.description}</p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-neutral-100 flex items-center justify-between">
                    <div className="flex items-center text-[11px] font-black text-neutral-400 uppercase tracking-widest gap-1.5">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                      Verified Pros
                    </div>
                    <span className="flex items-center gap-1.5 text-[#cd1927] font-black text-xs uppercase tracking-widest group-hover:gap-2.5 transition-all">
                      Book Now <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
