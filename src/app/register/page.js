"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthContext';
import { ArrowLeft, Mail, Lock, User, Phone, CheckCircle, Loader2, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

const RegisterPage = () => {
  const { signup } = useAuth();
  const router = useRouter();
  const [formData, setFormData] = useState({ 
    name: '', 
    email: '', 
    phone: '', 
    password: '',
    role: 'buyer',
    linked_id: null
  });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await signup(formData);
      toast.success('Registration successful! Welcome aboard.');
      router.push('/');
    } catch (error) {
      toast.error('Registration failed. Please check your details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      className="min-h-screen flex items-center justify-center px-4 py-12 relative overflow-hidden bg-cover bg-center"
      style={{ backgroundImage: "url('https://images.unsplash.com/photo-1589939705384-5185137a7f0f?q=80&w=2070&auto=format&fit=crop')" }}
    >
      {/* Overlay to dim background slightly */}
      <div className="absolute inset-0 bg-black/40" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-[550px] w-full bg-white rounded-[2rem] shadow-[0_30px_70px_rgba(0,0,0,0.2)] px-8 py-10 md:px-12 md:py-12 relative z-10"
      >
        {/* Back Button */}
        <button 
          onClick={() => router.back()}
          className="absolute top-6 left-6 md:top-8 md:left-8 flex items-center text-neutral-400 hover:text-[#cd1927] transition-colors text-xs font-black uppercase tracking-widest group outline-none"
          title="Go Back"
        >
          <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
          <span>Back</span>
        </button>

        {/* Logo */}
        <div className="flex justify-center mb-8">
          <Link href="/">
            <img
              src="/mmp_logo.png"
              alt="Make My Propertyz"
              className="h-16 md:h-20 w-auto object-contain transition-transform hover:scale-105"
            />
          </Link>
        </div>

        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl md:text-4xl font-black text-neutral-900 tracking-tighter mb-3 leading-none">
            Start Your <span className="text-[#cd1927]">Journey</span> 🚀
          </h1>
          <p className="text-neutral-500 font-medium text-sm max-w-sm mx-auto">Create an account to manage lists, compare prices, and track orders effortlessly.</p>
        </div>

        {/* Form Grid */}
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-[0.15em] text-neutral-400 ml-1">Full Name</label>
              <div className="relative group">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400 group-focus-within:text-[#cd1927] transition-colors" />
                <input
                  type="text"
                  required
                  className="w-full bg-neutral-50 border border-neutral-100 rounded-2xl py-4 pl-12 pr-4 text-sm font-bold placeholder:text-neutral-300 focus:outline-none focus:ring-2 focus:ring-[#cd1927]/5 focus:border-[#cd1927]/30 transition-all"
                  placeholder="John Doe"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-[0.15em] text-neutral-400 ml-1">Phone Number</label>
              <div className="relative group">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400 group-focus-within:text-[#cd1927] transition-colors" />
                <input
                  type="tel"
                  required
                  className="w-full bg-neutral-50 border border-neutral-100 rounded-2xl py-4 pl-12 pr-4 text-sm font-bold placeholder:text-neutral-300 focus:outline-none focus:ring-2 focus:ring-[#cd1927]/5 focus:border-[#cd1927]/30 transition-all"
                  placeholder="+91 90000 00000"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-[0.15em] text-neutral-400 ml-1">Email Address</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400 group-focus-within:text-[#cd1927] transition-colors" />
                <input
                  type="email"
                  required
                  className="w-full bg-neutral-50 border border-neutral-100 rounded-2xl py-4 pl-12 pr-4 text-sm font-bold placeholder:text-neutral-300 focus:outline-none focus:ring-2 focus:ring-[#cd1927]/5 focus:border-[#cd1927]/30 transition-all"
                  placeholder="name@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-[0.15em] text-neutral-400 ml-1">Password</label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400 group-focus-within:text-[#cd1927] transition-colors" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  className="w-full bg-neutral-50 border border-neutral-100 rounded-2xl py-4 pl-12 pr-12 text-sm font-bold placeholder:text-neutral-300 focus:outline-none focus:ring-2 focus:ring-[#cd1927]/5 focus:border-[#cd1927]/30 transition-all"
                  placeholder="Minimum 8 chars"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-[#cd1927] transition-colors outline-none"
                  tabIndex={-1}
                >
                  {showPassword ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-start space-x-3 group cursor-pointer select-none">
            <div className="w-5 h-5 rounded-md border-2 border-neutral-200 mt-0.5 flex items-center justify-center group-hover:border-[#cd1927] transition-colors">
              <div className="w-2.5 h-2.5 rounded-sm bg-[#cd1927] opacity-0 group-hover:opacity-10" />
            </div>
            <p className="text-[10px] font-bold text-neutral-400 leading-normal">
              By registering, you agree to our <Link href="#" className="underline hover:text-[#cd1927]">Terms of Service</Link> and <Link href="#" className="underline hover:text-[#cd1927]">Privacy Policy</Link>.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-6 bg-neutral-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-2xl hover:bg-[#cd1927] transition-all flex items-center justify-center space-x-3 active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed group"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <span>Create Secure Account</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </form>

        {/* Footer */}
        <div className="mt-14 pt-10 border-t border-neutral-100 text-center">
          <div className="flex flex-col md:flex-row items-center justify-center md:space-x-4 space-y-4 md:space-y-0 text-xs">
            <span className="font-bold text-neutral-500">Already a member?</span>
            <Link
              href="/login"
              className="inline-flex items-center text-[#cd1927] font-black uppercase tracking-widest hover:opacity-80 transition-all space-x-2"
            >
              <span>Sign In to MMP Portal</span>
              <CheckCircle className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default RegisterPage;
