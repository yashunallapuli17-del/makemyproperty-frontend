"use client";

import React, { useState } from 'react';
import axios from 'axios';
import { X, Loader2, CheckCircle, Phone, Mail, User, MapPin, ShieldCheck, Zap, Sparkles, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import PriceDisplay from './PriceDisplay';

const API_URL = process.env.NEXT_PUBLIC_API_URL || '';

const InterestModal = ({ isOpen, onClose, property }) => {
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const API_URL = (process.env.NEXT_PUBLIC_API_URL || '/api').replace(/\/api$/, '');
      const response = await axios.post(`${API_URL}/api/properties/interest`, {
        property_id: property.id,
        name: formData.name,
        email: formData.email,
        phone: formData.phone
      });
      setSubmitted(true);
      toast.success('Interest captured successfully! High-priority callback scheduled.');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Handshake failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setSubmitted(false);
    setFormData({ name: '', email: '', phone: '' });
    onClose();
  };

  const formatPrice = (price) => {
    if (price >= 10000000) {
      return `₹${(price / 10000000).toFixed(2)} Cr`;
    } else if (price >= 100000) {
      return `₹${(price / 100000).toFixed(2)} L`;
    } else {
      return `₹${price?.toLocaleString()}`;
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
          className="absolute inset-0 bg-neutral-900/60 backdrop-blur-sm"
        />

        {/* Modal Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative w-full max-w-4xl bg-white rounded-[2.5rem] overflow-hidden shadow-2xl flex flex-col md:flex-row min-h-[500px]"
        >
          {/* Left Side: Property Preview */}
          <div className="hidden md:flex md:w-5/12 bg-gradient-to-br from-[#cd1927] to-[#a3141f] relative p-12 flex-col justify-between text-white overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2"></div>
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/5 rounded-full blur-[80px] translate-y-1/2 -translate-x-1/2"></div>

            <div className="relative z-10">
              <div className="bg-white/20 backdrop-blur-md border border-white/20 px-4 py-2 rounded-full w-fit mb-8 flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                <span className="text-[10px] font-black uppercase tracking-widest text-white/90">Priority Inquiry</span>
              </div>

              <h3 className="text-3xl font-black leading-tight tracking-tighter mb-4">{property?.title}</h3>
              <div className="flex items-center text-white/70 font-bold tracking-tight text-xs mb-8">
                <MapPin className="w-3 h-3 mr-1.5 text-white" />
                <span>{property?.area}, {property?.city}</span>
              </div>

              <div className="bg-white/10 backdrop-blur-md border border-white/10 rounded-2xl p-6">
                <p className="text-[10px] font-black uppercase tracking-widest text-white/50 mb-2">Market Valuation</p>
                <div className="text-white">
                  <PriceDisplay 
                    price={formatPrice(property?.price).replace('₹', '')} 
                    unit={property?.price_type === 'rent' ? 'Mo' : ''} 
                    size="xl" 
                    inverted={true} 
                  />
                </div>
              </div>
            </div>

            <div className="relative z-10">
              <div className="flex items-center space-x-3 text-[10px] font-black uppercase tracking-widest text-white/60">
                <ShieldCheck className="w-4 h-4 text-white" />
                <span>48-Point Verified Asset</span>
              </div>
            </div>
          </div>

          {/* Right Side: Form */}
          <div className="flex-1 p-8 md:p-14 bg-white relative">
            <button
              onClick={handleClose}
              className="absolute top-8 right-8 w-10 h-10 rounded-full border border-neutral-100 flex items-center justify-center text-neutral-400 hover:text-neutral-900 hover:border-neutral-200 transition-all active:scale-90"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="max-w-md mx-auto h-full flex flex-col justify-center">
              <AnimatePresence mode="wait">
                {submitted ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="text-center"
                    key="success"
                  >
                    <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-8">
                      <CheckCircle className="w-10 h-10 text-green-600" />
                    </div>
                    <h3 className="text-3xl font-black text-neutral-900 tracking-tighter mb-4">Request Lodged.</h3>
                    <p className="text-neutral-500 font-medium mb-10 leading-relaxed">
                      Our senior consultant for <span className="text-neutral-900 underline">{property?.city}</span> has been notified. Expect a callback within 2 hours.
                    </p>
                    <button
                      onClick={handleClose}
                      className="btn-mmp-primary w-full"
                    >
                      Return to Portfolio
                    </button>
                  </motion.div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-10"
                    key="form"
                  >
                    <div>
                      <h3 className="text-3xl font-black text-neutral-900 tracking-tighter mb-2">Express Interest</h3>
                      <p className="text-neutral-500 font-medium text-sm">Fill in your coordinates and finalize your site visit.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                      <div className="relative group">
                        <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400 group-focus-within:text-[#cd1927] transition-colors" />
                        <input
                          type="text"
                          required
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          className="w-full pl-12 pr-4 py-4 bg-neutral-50 border border-neutral-100 rounded-2xl text-sm font-bold tracking-tight focus:bg-white focus:border-[#cd1927]/30 focus:ring-4 focus:ring-[#cd1927]/5 outline-none transition-all placeholder:text-neutral-300"
                          placeholder="Full Name"
                        />
                      </div>

                      <div className="relative group">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400 group-focus-within:text-[#cd1927] transition-colors" />
                        <input
                          type="email"
                          required
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          className="w-full pl-12 pr-4 py-4 bg-neutral-50 border border-neutral-100 rounded-2xl text-sm font-bold tracking-tight focus:bg-white focus:border-[#cd1927]/30 focus:ring-4 focus:ring-[#cd1927]/5 outline-none transition-all placeholder:text-neutral-300"
                          placeholder="Email Address"
                        />
                      </div>

                      <div className="relative group">
                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400 group-focus-within:text-[#cd1927] transition-colors" />
                        <input
                          type="tel"
                          required
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          className="w-full pl-12 pr-4 py-4 bg-neutral-50 border border-neutral-100 rounded-2xl text-sm font-bold tracking-tight focus:bg-white focus:border-[#cd1927]/30 focus:ring-4 focus:ring-[#cd1927]/5 outline-none transition-all placeholder:text-neutral-300"
                          placeholder="Mobile Number"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={loading}
                        className="btn-mmp-primary w-full !rounded-[1.5rem] flex items-center justify-center space-x-3 !tracking-[0.3em]"
                      >
                        {loading ? (
                          <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                          <>
                            <Zap className="w-4 h-4 fill-current" />
                            <span>Initialize Callback</span>
                          </>
                        )}
                      </button>
                    </form>

                    <div className="flex items-center justify-center space-x-3 text-neutral-400">
                      <Sparkles className="w-4 h-4 text-primary opacity-50" />
                      <span className="text-[10px] font-black uppercase tracking-widest">Confidential · Direct · Efficient</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default InterestModal;

