"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthContext';
import { ArrowLeft, Mail, Lock, LogIn, UserPlus, ShieldCheck, Loader2, Phone, Eye, EyeOff } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

const LoginPage = () => {
  const { login, requestOTP, verifyOTP } = useAuth();
  const router = useRouter();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  // OTP States
  const [loginWithOtp, setLoginWithOtp] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otpValue, setOtpValue] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loginWithOtp) {
      if (otpSent) {
        return handleOtpLogin();
      } else {
        return handleRequestOTP();
      }
    }

    setLoading(true);
    // Prepare payload based on identifier type
    const isEmail = identifier.includes('@');
    const payload = {
      [isEmail ? 'email' : 'phone']: identifier,
      password: password
    };

    try {
      await login(payload);
      toast.success('Welcome back! Login successful.');
      router.push('/');
    } catch (error) {
      toast.error(error?.message || 'Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestOTP = async () => {
    const cleanPhone = identifier.replace(/\s+/g, '').replace('+', '');
    if (!cleanPhone || cleanPhone.length < 10) {
      toast.error('Please enter a valid 10-digit phone number.');
      return;
    }
    
    console.log(`[LoginPage] Initiating OTP request for: ${cleanPhone}`);
    setLoading(true);
    try {
      await requestOTP(cleanPhone);
      setOtpSent(true);
      setIdentifier(cleanPhone); // Update to cleaned version
      toast.success('OTP sent successfully!');
    } catch (error) {
      console.error('[LoginPage] OTP error:', error);
      toast.error(error?.message || 'Failed to send OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpLogin = async () => {
    if (!otpValue) {
      toast.error('Please enter the OTP.');
      return;
    }
    setLoading(true);
    try {
      // Backend verify-otp needs name, phone, otp. Since it's login, we pass phone/id.
      await verifyOTP({ 
        phone: identifier, 
        otp: otpValue,
        name: 'User' // Default name for login verification if backend requires it
      });
      toast.success('Login successful!');
      router.push('/');
    } catch (error) {
      toast.error(error?.message || 'Invalid OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    toast.info('Google Login integration coming soon!');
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
        className="max-w-[400px] w-full bg-white rounded-[1.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.2)] px-6 py-7 md:px-8 md:py-8 relative z-10"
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
        <div className="flex justify-center mb-6">
          <Link href="/">
            <img
              src="/mmp_logo.png"
              alt="Make My Propertyz"
              className="h-16 md:h-20 w-auto object-contain transition-transform hover:scale-105"
            />
          </Link>
        </div>

        {/* Header */}
        <div className="mb-5 text-center">
          <h1 className="text-2xl md:text-3xl font-black text-neutral-900 tracking-tighter mb-1">
            Welcome <span className="text-[#cd1927]">Back</span> 👋
          </h1>
          <p className="text-neutral-500 font-medium md:text-base text-sm">
            {loginWithOtp ? 'Sign in with your phone number via OTP.' : 'Please sign in with your email or phone to continue.'}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase tracking-wider text-neutral-500 ml-1">
              {loginWithOtp ? 'Phone Number' : 'Email or Phone'}
            </label>
            <div className="relative group">
              {identifier.includes('@') || !identifier ? (
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400 group-focus-within:text-[#cd1927] transition-colors" />
              ) : (
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400 group-focus-within:text-[#cd1927] transition-colors" />
              )}
              <input
                type={loginWithOtp ? "tel" : "text"}
                required
                disabled={otpSent}
                className="w-full bg-[#FAFAFA] border border-neutral-200/60 rounded-xl py-3.5 pl-11 pr-4 text-sm font-semibold placeholder:text-neutral-300 focus:outline-none focus:ring-1 focus:ring-[#cd1927]/30 transition-all disabled:opacity-70"
                placeholder={loginWithOtp ? "9876543210" : "name@example.com or 9876543210"}
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
              />
            </div>
          </div>

          {!loginWithOtp ? (
            <div className="space-y-1.5">
              <div className="flex justify-between items-center px-1">
                <label className="text-[10px] font-black uppercase tracking-wider text-neutral-500">Password</label>
                <Link href="#" className="text-[10px] font-bold tracking-wide text-[#cd1927] hover:text-red-700">FORGOT?</Link>
              </div>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400 group-focus-within:text-[#cd1927] transition-colors" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  className="w-full bg-[#FAFAFA] border border-neutral-200/60 rounded-xl py-3.5 pl-11 pr-11 text-sm font-semibold placeholder:text-neutral-300 focus:outline-none focus:ring-1 focus:ring-[#cd1927]/30 transition-all"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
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
          ) : otpSent && (
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-wider text-neutral-500 ml-1">Universal OTP (Ex: 123456)</label>
              <div className="relative group">
                <ShieldCheck className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400 group-focus-within:text-[#cd1927] transition-colors" />
                <input
                  type="text"
                  required
                  className="w-full bg-[#FAFAFA] border border-neutral-200/60 rounded-xl py-3.5 pl-11 pr-4 text-sm font-semibold placeholder:text-neutral-300 focus:outline-none focus:ring-1 focus:ring-[#cd1927]/30 transition-all font-mono tracking-[0.5em]"
                  placeholder="••••••"
                  maxLength={6}
                  value={otpValue}
                  onChange={(e) => setOtpValue(e.target.value)}
                />
              </div>
              <button 
                type="button"
                onClick={() => setOtpSent(false)}
                className="text-[10px] font-bold text-[#cd1927] ml-1 hover:underline"
              >
                Edit Phone Number
              </button>
            </div>
          )}

          {/* Remember Me */}
          {!otpSent && (
            <div className="flex items-center space-x-2 px-1 pt-1 pb-2 outline-none cursor-pointer">
              <input 
                type="checkbox" 
                id="remember" 
                className="w-4 h-4 rounded border-gray-300 text-[#cd1927] focus:ring-[#cd1927] accent-[#cd1927] outline-none cursor-pointer"
                defaultChecked
              />
              <label htmlFor="remember" className="text-sm text-neutral-600 font-medium cursor-pointer select-none">
                Remember me
              </label>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-[#cd1927] text-white rounded-xl text-sm font-bold shadow-md hover:bg-red-700 transition-all flex items-center justify-center space-x-2 disabled:opacity-70 disabled:cursor-not-allowed outline-none"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <span>{loginWithOtp ? (otpSent ? 'Login' : 'Send OTP') : 'Login'}</span>
            )}
          </button>
        </form>



        {/* Footer */}
        <div className="text-center">
          <p className="text-sm font-medium text-neutral-500">
            Don't have an account?{' '}
            <Link href="/register" className="text-[#cd1927] font-semibold hover:underline">
              Sign Up
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default LoginPage;
