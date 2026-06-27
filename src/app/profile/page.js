"use client";

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthContext';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, User, Mail, Phone, Shield, 
  MapPin, LogOut, CheckCircle2, ChevronRight,
  Package, Heart, Key, Edit3, X, Save, Loader2, ShoppingCart
} from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import axios from 'axios';
import { AnimatePresence } from 'framer-motion';
import AddressManager from '@/components/AddressManager';

const ProfilePage = () => {
  const router = useRouter();
  const { user, logout, loading } = useAuth();
  const [mounted, setMounted] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: ''
  });

  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showAddressManager, setShowAddressManager] = useState(false);
  const [passwordUpdating, setPasswordUpdating] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: ''
  });

  useEffect(() => {
    setMounted(true);
    if (user) {
      setFormData({
        name: user.name || '',
        phone: user.phone || '',
        email: user.email || ''
      });
    }
  }, [user]);

  const handleSave = async () => {
    try {
      setSaving(true);
      const res = await axios.patch('/api/auth/me', {
        name: formData.name,
        phone: formData.phone,
        email: formData.email
      });

      if (res.data.success) {
        toast.success('Profile updated successfully');
        setIsEditing(false);
        // Page will refresh or user context will update via AuthContext if implemented to listen to cookie changes
        // For now, let's force a window reload to ensure everything is fresh
        window.location.reload();
      }
    } catch (error) {
      console.error('Update error:', error);
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (!passwordForm.currentPassword || !passwordForm.newPassword) {
      toast.error('Please enter both current and new password');
      return;
    }
    
    try {
      setPasswordUpdating(true);
      const res = await axios.patch('/api/auth/password', {
        current_password: passwordForm.currentPassword,
        new_password: passwordForm.newPassword
      });

      if (res.data.success) {
        toast.success('Password updated successfully');
        setShowPasswordModal(false);
        setPasswordForm({ currentPassword: '', newPassword: '' });
      }
    } catch (error) {
      console.error('Password update error:', error);
      toast.error(error.response?.data?.message || 'Failed to update password');
    } finally {
      setPasswordUpdating(false);
    }
  };

  if (!mounted || loading) {
    return (
      <div className="min-h-screen bg-[#FDFDFD] flex justify-center items-center">
         <div className="w-12 h-12 rounded-full border-4 border-[#cd1927] border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!user) {
    // If somehow not logged in, but middleware should catch this
    router.push('/login');
    return null;
  }

  return (
    <div className="min-h-screen bg-[#FDFDFD] pb-24">
      {/* Header */}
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
                My <span className="opacity-70">Profile.</span>
              </h1>
              <p className="text-white/70 text-[10px] font-black uppercase tracking-widest mt-1">
                Manage your account settings and details
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid md:grid-cols-3 gap-8">
          
          {/* Left Column: Avatar & Quick Actions */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="md:col-span-1 space-y-6"
          >
            <div className="card-mmp p-8 text-center relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-24 bg-[#cd1927]/5" />
              <div className="w-24 h-24 bg-white border-4 border-white shadow-xl shadow-[#cd1927]/10 rounded-full flex items-center justify-center mx-auto mb-4 relative z-10">
                <div className="w-full h-full bg-neutral-100 rounded-full flex items-center justify-center text-[#cd1927]">
                  <User className="w-10 h-10" />
                </div>
                <button 
                  onClick={() => {
                    setIsEditing(true);
                    document.getElementById('personal-info-section')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="absolute bottom-0 right-0 w-8 h-8 bg-neutral-900 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-[#cd1927] transition-colors border-2 border-white"
                >
                   <Edit3 className="w-3.5 h-3.5" />
                </button>
              </div>
              <h2 className="text-xl font-black text-neutral-900 tracking-tight">{user.name}</h2>
              <div className="flex items-center justify-center space-x-1 mt-1">
                <Shield className="w-3.5 h-3.5 text-[#cd1927]" />
                <p className="text-[10px] font-black tracking-widest uppercase text-neutral-500">
                  {user.role} Account
                </p>
              </div>
              
              <div className="mt-8 border-t border-neutral-100 pt-6">
                <button
                  onClick={() => {
                    logout();
                    router.push('/login');
                  }}
                  className="w-full flex items-center justify-center space-x-2 py-3 bg-red-50 text-red-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-red-100 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Log Out</span>
                </button>
              </div>
            </div>

            <div className="card-mmp p-2">
              <Link href="/orders" className="flex items-center justify-between p-4 hover:bg-neutral-50 rounded-xl transition-colors group">
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-neutral-100 text-neutral-500 rounded-lg flex items-center justify-center group-hover:bg-[#cd1927] group-hover:text-white transition-colors">
                    <Package className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-neutral-900">My Orders</p>
                    <p className="text-[10px] font-bold text-neutral-400">Track & manage</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-neutral-300 group-hover:text-neutral-500" />
              </Link>
              <div className="h-px bg-neutral-100 mx-4" />
              <Link href="/wishlist" className="flex items-center justify-between p-4 hover:bg-neutral-50 rounded-xl transition-colors group">
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-neutral-100 text-neutral-500 rounded-lg flex items-center justify-center group-hover:bg-[#cd1927] group-hover:text-white transition-colors">
                    <Heart className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-neutral-900">Wishlist</p>
                    <p className="text-[10px] font-bold text-neutral-400">Saved items</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-neutral-300 group-hover:text-neutral-500" />
              </Link>
              <div className="h-px bg-neutral-100 mx-4" />
              <Link href="/cart" className="flex items-center justify-between p-4 hover:bg-neutral-50 rounded-xl transition-colors group">
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-neutral-100 text-neutral-500 rounded-lg flex items-center justify-center group-hover:bg-[#cd1927] group-hover:text-white transition-colors">
                    <ShoppingCart className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-neutral-900">Cart</p>
                    <p className="text-[10px] font-bold text-neutral-400">Ready to checkout</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-neutral-300 group-hover:text-neutral-500" />
              </Link>
            </div>
          </motion.div>

          {/* Right Column: User Details */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="md:col-span-2 space-y-6"
            id="personal-info-section"
          >
            <div className="card-mmp p-8">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-[10px] font-black uppercase tracking-widest text-[#cd1927]">Personal Information</h3>
                {!isEditing ? (
                  <button 
                    onClick={() => setIsEditing(true)}
                    className="w-8 h-8 rounded-full bg-neutral-50 flex items-center justify-center text-neutral-400 hover:text-[#cd1927] hover:bg-red-50 transition-all border border-neutral-100"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                ) : (
                  <button 
                    onClick={() => setIsEditing(false)}
                    className="w-8 h-8 rounded-full bg-neutral-50 flex items-center justify-center text-neutral-400 hover:text-neutral-900 transition-all border border-neutral-100"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="space-y-6">
                {/* Field: Full Name */}
                <div className="flex items-center p-4 bg-neutral-50 rounded-2xl border border-neutral-100/50 group focus-within:border-[#cd1927]/30 transition-all">
                  <div className="w-12 h-12 bg-white rounded-xl shadow-sm border border-neutral-100 flex items-center justify-center text-[#cd1927] flex-shrink-0 group-focus-within:bg-[#cd1927] group-focus-within:text-white transition-all">
                    <User className="w-5 h-5" />
                  </div>
                  <div className="ml-4 flex-1">
                    <p className="text-[10px] font-black uppercase tracking-widest text-neutral-400 mb-0.5">Full Name</p>
                    {isEditing ? (
                      <input 
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        className="w-full bg-transparent border-none outline-none text-base font-bold text-neutral-900 p-0 focus:ring-0"
                        placeholder="Enter your name"
                      />
                    ) : (
                      <p className="text-base font-bold text-neutral-900">{user.name}</p>
                    )}
                  </div>
                  {!isEditing && (
                    <div className="ml-auto text-green-500 bg-green-50 p-1.5 rounded-lg">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                  )}
                </div>

                {/* Field: Email Address */}
                <div className="flex items-center p-4 bg-neutral-50 rounded-2xl border border-neutral-100/50 group focus-within:border-[#cd1927]/30 transition-all">
                  <div className="w-12 h-12 bg-white rounded-xl shadow-sm border border-neutral-100 flex items-center justify-center text-[#cd1927] flex-shrink-0 group-focus-within:bg-[#cd1927] group-focus-within:text-white transition-all">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div className="ml-4 min-w-0 flex-1">
                    <p className="text-[10px] font-black uppercase tracking-widest text-neutral-400 mb-0.5">Email Address</p>
                    {isEditing ? (
                      <input 
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        className="w-full bg-transparent border-none outline-none text-base font-bold text-neutral-900 p-0 focus:ring-0"
                        placeholder="Enter your email"
                      />
                    ) : (
                      <p className="text-base font-bold text-neutral-900 truncate">{user.email || 'No email provided'}</p>
                    )}
                  </div>
                  {!isEditing && user.email && (
                    <div className="ml-auto text-green-500 bg-green-50 p-1.5 rounded-lg flex-shrink-0">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                  )}
                </div>

                {/* Field: Phone Number */}
                <div className="flex items-center p-4 bg-neutral-50 rounded-2xl border border-neutral-100/50 group focus-within:border-[#cd1927]/30 transition-all">
                  <div className="w-12 h-12 bg-white rounded-xl shadow-sm border border-neutral-100 flex items-center justify-center text-[#cd1927] flex-shrink-0 group-focus-within:bg-[#cd1927] group-focus-within:text-white transition-all">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div className="ml-4 flex-1">
                    <p className="text-[10px] font-black uppercase tracking-widest text-neutral-400 mb-0.5">Phone Number</p>
                    {isEditing ? (
                      <input 
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({...formData, phone: e.target.value})}
                        className="w-full bg-transparent border-none outline-none text-base font-bold text-neutral-900 p-0 focus:ring-0"
                        placeholder="Enter your phone number"
                      />
                    ) : (
                      <p className="text-base font-bold text-neutral-900">{user.phone || 'No phone number'}</p>
                    )}
                  </div>
                  {!isEditing && user.phone && (
                    <div className="ml-auto text-green-500 bg-green-50 p-1.5 rounded-lg">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                {isEditing && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-3 pt-4"
                  >
                    <button
                      onClick={handleSave}
                      disabled={saving}
                      className="flex-1 bg-[#cd1927] text-white py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-[#a3141f] transition-all disabled:opacity-70 disabled:cursor-not-allowed shadow-xl shadow-red-900/10"
                    >
                      {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                      <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                    </button>
                    <button
                      onClick={() => setIsEditing(false)}
                      disabled={saving}
                      className="px-8 py-4 bg-neutral-100 text-neutral-600 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-neutral-200 transition-all"
                    >
                      Cancel
                    </button>
                  </motion.div>
                )}
              </div>
            </div>

            {/* Account Settings */}
            <div className="card-mmp p-8">
               <h3 className="text-[10px] font-black uppercase tracking-widest text-[#cd1927] mb-6">Security & Preferences</h3>
               
               <div className="space-y-4">
                 <button 
                    onClick={() => setShowPasswordModal(true)}
                    className="w-full flex items-center p-4 hover:bg-neutral-50 rounded-2xl transition-colors border border-transparent hover:border-neutral-100 group"
                 >
                    <div className="w-10 h-10 bg-neutral-50 rounded-xl flex items-center justify-center group-hover:bg-white group-hover:shadow-sm text-neutral-600 transition-all">
                      <Key className="w-4 h-4" />
                    </div>
                    <div className="ml-4 text-left">
                       <p className="text-sm font-bold text-neutral-900">Change Password</p>
                       <p className="text-[10px] text-neutral-400">Update your account credentials</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-neutral-300 ml-auto" />
                 </button>
                 
                 <button 
                    onClick={() => setShowAddressManager(true)}
                    className="w-full flex items-center p-4 hover:bg-neutral-50 rounded-2xl transition-colors border border-transparent hover:border-neutral-100 group"
                 >
                    <div className="w-10 h-10 bg-neutral-50 rounded-xl flex items-center justify-center group-hover:bg-white group-hover:shadow-sm text-neutral-600 transition-all">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div className="ml-4 text-left">
                       <p className="text-sm font-bold text-neutral-900">Delivery Addresses</p>
                       <p className="text-[10px] text-neutral-400">Manage saved locations</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-neutral-300 ml-auto" />
                 </button>
               </div>
            </div>

          </motion.div>
        
        </div>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {showPasswordModal && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl max-w-md w-full p-8 relative"
            >
              <button 
                onClick={() => setShowPasswordModal(false)}
                className="absolute top-6 right-6 w-8 h-8 bg-neutral-100 hover:bg-neutral-200 rounded-full flex items-center justify-center text-neutral-500 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
              <h3 className="text-xl font-black text-neutral-900 mb-6">Change Password</h3>
              <form onSubmit={handlePasswordChange} className="space-y-4">
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-neutral-400 mb-1 block">Current Password</label>
                  <input 
                    type="password" 
                    required
                    value={passwordForm.currentPassword}
                    onChange={e => setPasswordForm({...passwordForm, currentPassword: e.target.value})}
                    className="w-full p-4 bg-neutral-50 border border-neutral-100 rounded-xl text-sm font-bold outline-none focus:border-[#cd1927]"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-neutral-400 mb-1 block">New Password</label>
                  <input 
                    type="password" 
                    required
                    value={passwordForm.newPassword}
                    onChange={e => setPasswordForm({...passwordForm, newPassword: e.target.value})}
                    className="w-full p-4 bg-neutral-50 border border-neutral-100 rounded-xl text-sm font-bold outline-none focus:border-[#cd1927]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={passwordUpdating}
                  className="w-full bg-[#cd1927] text-white py-4 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-[#a3141f] transition-all disabled:opacity-70 mt-6 flex justify-center items-center gap-2"
                >
                  {passwordUpdating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  <span>{passwordUpdating ? 'Updating...' : 'Update Password'}</span>
                </button>
              </form>
            </motion.div>
          </div>
        )}

        {showAddressManager && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-[2rem] max-w-2xl w-full max-h-[90vh] overflow-y-auto relative shadow-2xl"
            >
              <button 
                onClick={() => setShowAddressManager(false)}
                className="absolute top-6 right-6 w-8 h-8 bg-neutral-100 hover:bg-neutral-200 rounded-full flex items-center justify-center text-neutral-500 transition-colors z-[60]"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="p-0 sm:p-2 sm:pt-4">
                <AddressManager onAddressSelect={() => {}} />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ProfilePage;
