"use client";

import React, { useState } from 'react';
import axios from 'axios';
import { MapPin, Phone, Mail, Clock, Send, Loader2, CheckCircle, ShieldCheck, Zap, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

const API_URL = process.env.NEXT_PUBLIC_API_URL || '';

const ContactPage = () => {
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post(`${API_URL}/api/contact`, formData);
      setSubmitted(true);
      toast.success('Message sent successfully!');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to send message');
    } finally {
      setLoading(false);
    }
  };

  const contactInfo = [
    {
      icon: MapPin,
      title: 'Corporate Office',
      details: ['2nd floor, No 702', 'Nagarabhavi 2nd Stage, 11th Block', 'Marilingappa Extension, Naagarabhaavi', 'Bengaluru, Karnataka 560072']
    },
    {
      icon: MapPin,
      title: 'Branch Office',
      details: ['7, Jnanabharathi BDA Layout', 'Jnana Ganga Nagar', 'Bengaluru, Karnataka 560056']
    },
    {
      icon: Phone,
      title: 'Call Us',
      details: ['8551 07 8551', 'Direct Support Available']
    },
    {
      icon: Mail,
      title: 'Email Us',
      details: ['contact@makemypropertyz.com']
    },
    {
      icon: Clock,
      title: 'Working Hours',
      details: ['Mon - Sat: 9:00 AM - 7:00 PM', 'Sunday: By Appointment']
    }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-[#cd1927] to-[#a3141f] text-white py-32 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/5 rounded-full blur-[80px] translate-y-1/2 -translate-x-1/2"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <span className="inline-block text-white font-black text-[10px] uppercase tracking-[0.4em] mb-6 bg-white/10 px-6 py-3 rounded-full border border-white/10">Concierge Desk</span>
            <h1 className="text-5xl md:text-7xl font-black mb-8 tracking-tighter leading-none">Connect with <br/> the <span className="text-white/60 text-italic">Experts.</span></h1>
            <p className="text-lg text-white/80 max-w-2xl mx-auto font-medium leading-relaxed">
              Experience personalized property consulting. Our team is available 24/7 to assist with Bangalore's most exclusive listings.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-24 bg-neutral-50 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-3 gap-16">
            {/* Contact Info */}
            <div className="lg:col-span-1 space-y-12">
              <div>
                <h2 className="text-3xl font-black text-neutral-900 mb-6 tracking-tight">Get in Touch</h2>
                <p className="text-neutral-500 font-medium leading-relaxed">
                  Our team is here to help you with any questions about properties, services, or how we can assist you in finding your dream property.
                </p>
              </div>

              <div className="space-y-8">
                {contactInfo.map((info, index) => (
                  <div key={index} className="flex items-start space-x-6 group">
                    <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm group-hover:bg-[#cd1927] group-hover:text-white transition-all border border-neutral-100">
                      <info.icon className="w-6 h-6 text-[#cd1927] group-hover:text-white transition-colors" />
                    </div>
                    <div>
                      <h3 className="font-black text-neutral-900 text-sm uppercase tracking-widest mb-2">{info.title}</h3>
                      {info.details.map((detail, i) => (
                        <p key={i} className="text-neutral-500 font-medium text-sm">{detail}</p>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-[2.5rem] shadow-xl p-8 md:p-12 border border-neutral-100">
                <AnimatePresence mode="wait">
                  {submitted ? (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="text-center py-12"
                    >
                      <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-8">
                        <CheckCircle className="w-12 h-12 text-green-500" />
                      </div>
                      <h3 className="text-3xl font-black text-neutral-900 mb-4 tracking-tighter">Thank You!</h3>
                      <p className="text-neutral-500 font-medium mb-12 max-w-sm mx-auto">
                        Your message has been sent successfully. Our team will get back to you within 24 hours.
                      </p>
                      <button
                        onClick={() => {
                          setSubmitted(false);
                          setFormData({ name: '', email: '', phone: '', message: '' });
                        }}
                        className="btn-mmp-primary px-10"
                      >
                        Send Another Message
                      </button>
                    </motion.div>
                  ) : (
                    <>
                      <h2 className="text-3xl font-black text-neutral-900 mb-10 tracking-tight">Send us a Message</h2>
                      <form onSubmit={handleSubmit} className="space-y-8">
                        <div className="grid md:grid-cols-2 gap-8">
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest ml-1">Full Name</label>
                            <input
                              type="text"
                              required
                              value={formData.name}
                              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                              className="w-full px-6 py-4 bg-neutral-50 border border-neutral-100 rounded-xl focus:bg-white focus:ring-4 focus:ring-[#cd1927]/5 focus:border-[#cd1927]/30 outline-none transition-all font-bold text-sm tracking-tight placeholder:text-neutral-300"
                              placeholder="John Doe"
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest ml-1">Email Address</label>
                            <input
                              type="email"
                              required
                              value={formData.email}
                              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                              className="w-full px-6 py-4 bg-neutral-50 border border-neutral-100 rounded-xl focus:bg-white focus:ring-4 focus:ring-[#cd1927]/5 focus:border-[#cd1927]/30 outline-none transition-all font-bold text-sm tracking-tight placeholder:text-neutral-300"
                              placeholder="john@example.com"
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest ml-1">Phone Number</label>
                          <input
                            type="tel"
                            required
                            value={formData.phone}
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                            className="w-full px-6 py-4 bg-neutral-50 border border-neutral-100 rounded-xl focus:bg-white focus:ring-4 focus:ring-[#cd1927]/5 focus:border-[#cd1927]/30 outline-none transition-all font-bold text-sm tracking-tight placeholder:text-neutral-300"
                            placeholder="+91 98765 43210"
                          />
                        </div>

                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest ml-1">Your Requirements</label>
                          <textarea
                            required
                            rows={5}
                            value={formData.message}
                            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                            className="w-full px-6 py-4 bg-neutral-50 border border-neutral-100 rounded-2xl focus:bg-white focus:ring-4 focus:ring-[#cd1927]/5 focus:border-[#cd1927]/30 outline-none transition-all font-bold text-sm tracking-tight placeholder:text-neutral-300 resize-none"
                            placeholder="Tell us about your property search..."
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={loading}
                          className="btn-mmp-primary w-full !tracking-[0.4em]"
                        >
                          {loading ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                          ) : (
                            <>
                              <span>Send Message</span>
                              <Send className="w-4 h-4" />
                            </>
                          )}
                        </button>
                      </form>
                    </>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Map Section */}
      <section className="h-[500px] bg-neutral-200 grayscale hover:grayscale-0 transition-all duration-1000">
        <iframe
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3887.9695215948877!2d77.50715287427072!3d12.97380121483162!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bae3c2e051372e9%3A0xaed83869ac7a0cc1!2s11th%20Block%2C%2011%20Block%2C%20702B%2C%2011th%20Block%2C%20Marilingappa%20Extension%2C%20Naagarabhaavi%2C%20Bengaluru%2C%20Karnataka%20560072!5e0!3m2!1sen!2sin!4v1774157252530!5m2!1sen!2sin"
          width="100%"
          height="100%"
          style={{ border: 0 }}
          allowFullScreen=""
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          title="Office Location"
        ></iframe>
      </section>
    </div>
  );
};

export default ContactPage;

