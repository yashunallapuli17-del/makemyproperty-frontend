"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import api from '@/utils/api';
import { useAuth } from '@/components/AuthContext';
import { Building2, Users, MessageSquare, Mail, ArrowRight, Home, Loader2, ShieldCheck, TrendingUp, Clock, BookOpen } from 'lucide-react';

const AdminDashboard = () => {
  const { user, isAdmin, loading: authLoading } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/');
    }
  }, [authLoading, isAdmin, router]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get('/admin/stats');
        setStats(response.data);
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };

    if (isAdmin) {
      fetchStats();
    }
  }, [isAdmin]);

  if (authLoading || (isAdmin && loading)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-900">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="w-12 h-12 animate-spin text-[#cd1927]" />
          <p className="text-white font-black uppercase tracking-widest text-xs">Accessing Command Center...</p>
        </div>
      </div>
    );
  }

  if (!isAdmin) return null;

  const statCards = [
    { title: 'Properties', value: stats?.total_properties || 0, icon: Building2, color: 'from-[#cd1927] to-[#a3141f]', link: '/admin/properties', desc: 'Active Listings' },
    { title: 'Interests', value: stats?.total_interests || 0, icon: MessageSquare, color: 'from-[#cd1927] to-[#a3141f]', link: '/admin/interests', desc: 'Property Leads' },
    { title: 'Messages', value: stats?.total_contacts || 0, icon: Mail, color: 'from-[#cd1927] to-[#a3141f]', link: '/admin/contacts', desc: 'Total Inquiries' },
    { title: 'Pending', value: stats?.unread_contacts || 0, icon: Clock, color: 'from-[#cd1927] to-[#a3141f]', link: '/admin/contacts', desc: 'Unread Messages' },
  ];

  return (
    <div className="min-h-screen bg-[#FDFDFD]">
      {/* Premium Header Section */}
      <div className="bg-gradient-to-br from-[#cd1927] to-[#a3141f] border-b border-white/10 pt-16 pb-32 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2"></div>
        
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="bg-white/20 backdrop-blur-md border border-white/20 w-10 h-10 rounded-xl flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5 text-white" />
                </div>
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/70">System Administrator</span>
              </div>
              <h1 className="text-4xl md:text-6xl font-black text-white tracking-tighter">Command <span className="opacity-70">Center.</span></h1>
              <p className="text-white/80 font-medium max-w-sm text-sm">Welcome back, {user?.name}. Managing Bangalore's most exclusive property network.</p>
            </div>
            
            <div className="flex items-center space-x-4">
               <Link href="/" className="px-8 py-5 bg-white text-[#cd1927] rounded-2xl font-black text-[11px] uppercase tracking-widest shadow-2xl shadow-black/10 transition-all flex items-center space-x-3 hover:bg-neutral-50 active:scale-95">
                 <Home className="w-4 h-4" />
                 <span>View Website</span>
               </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 -mt-16 relative z-20 pb-20">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {statCards.map((stat, index) => (
            <Link key={index} href={stat.link} className="group bg-white rounded-3xl p-8 shadow-[0_20px_50px_rgba(0,0,0,0.04)] hover:shadow-[0_40px_80px_rgba(0,0,0,0.08)] transition-all duration-500 border border-neutral-100 flex flex-col justify-between h-full hover:-translate-y-2">
              <div>
                <div className={`w-14 h-14 bg-gradient-to-br ${stat.color} rounded-2xl flex items-center justify-center mb-6 shadow-xl shadow-[#cd1927]/20`}>
                  <stat.icon className="w-7 h-7 text-white" />
                </div>
                <div className="text-4xl font-black text-neutral-900 tracking-tighter mb-2 group-hover:text-[#cd1927] transition-colors">{stat.value}</div>
                <div className="text-xs font-black uppercase tracking-widest text-neutral-400 mb-1">{stat.title}</div>
                <div className="text-[11px] font-bold text-neutral-500">{stat.desc}</div>
              </div>
              <div className="mt-8 flex items-center justify-between text-neutral-900">
                <span className="text-[10px] font-black uppercase tracking-widest">Manage All</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-2 transition-transform text-[#cd1927]" />
              </div>
            </Link>
          ))}
        </div>

        {/* Analytics & Quick Actions Section */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Recent Performance */}
          <div className="lg:col-span-2 bg-white rounded-[2.5rem] p-12 shadow-[0_30px_60px_rgba(0,0,0,0.03)] border border-neutral-50 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#cd1927]/5 rounded-full blur-[80px]"></div>
            
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-12">
                <div>
                  <h3 className="text-2xl font-black text-neutral-900 tracking-tight mb-1">Network Analytics</h3>
                  <p className="text-neutral-400 text-[10px] font-black uppercase tracking-widest">Real-time performance metrics</p>
                </div>
                <TrendingUp className="w-7 h-7 text-[#cd1927]" />
              </div>

              <div className="grid sm:grid-cols-2 gap-8">
                <div className="bg-neutral-50 border border-neutral-100 rounded-3xl p-8 hover:bg-white hover:shadow-xl transition-all duration-500">
                  <div className="flex justify-between items-end mb-4">
                    <span className="text-xs font-black uppercase tracking-widest text-[#cd1927]">Residential</span>
                    <span className="text-3xl font-black text-neutral-900">{stats?.residential_properties || 0}</span>
                  </div>
                  <div className="w-full bg-neutral-200 rounded-full h-2">
                    <div 
                      className="bg-[#cd1927] h-2 rounded-full" 
                      style={{ width: stats?.total_properties ? String((stats.residential_properties / stats.total_properties) * 100) + '%' : '0%' }}
                    ></div>
                  </div>
                  <p className="mt-4 text-xs font-bold text-neutral-500 uppercase tracking-widest">Market Dominance</p>
                  <p className="text-neutral-400 text-xs font-medium">Residential vs Total Inventory</p>
                </div>

                <div className="bg-neutral-50 border border-neutral-100 rounded-3xl p-8 hover:bg-white hover:shadow-xl transition-all duration-500">
                  <div className="flex justify-between items-end mb-4">
                    <span className="text-xs font-black uppercase tracking-widest text-[#cd1927]">Commercial</span>
                    <span className="text-3xl font-black text-neutral-900">{stats?.commercial_properties || 0}</span>
                  </div>
                  <div className="w-full bg-neutral-200 rounded-full h-2">
                    <div 
                      className="bg-[#cd1927] h-2 rounded-full opacity-60" 
                      style={{ width: stats?.total_properties ? String((stats.commercial_properties / stats.total_properties) * 100) + '%' : '0%' }}
                    ></div>
                  </div>
                  <p className="mt-4 text-xs font-bold text-neutral-500 uppercase tracking-widest">Yield Potential</p>
                  <p className="text-neutral-400 text-xs font-medium">Commercial vs Total Portfolios</p>
                </div>
              </div>

              <div className="mt-12 pt-12 border-t border-neutral-100 flex flex-col sm:flex-row gap-6">
                 <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-4 text-[#cd1927]">
                       <MessageSquare className="w-5 h-5" />
                       <span className="text-sm font-black uppercase tracking-widest">Growth Engines</span>
                    </div>
                    <p className="text-neutral-400 text-sm leading-relaxed font-medium">Your current lead conversion rate is looking healthy. Focus on responding to unread messages to maintain momentum.</p>
                 </div>
              </div>
            </div>
          </div>

          {/* Quick Access Menu */}
          <div className="space-y-6">
            <h3 className="text-lg font-black text-neutral-900 tracking-tighter px-2">Rapid Access</h3>
            <div className="space-y-4">
              {[
                { title: 'Manage Listings', icon: Building2, link: '/admin/properties', color: 'text-blue-500' },
                { title: 'Prospect Leads', icon: MessageSquare, link: '/admin/interests', color: 'text-green-500' },
                { title: 'Inquiry Inbox', icon: Mail, link: '/admin/contacts', color: 'text-purple-500' },
                { title: 'Blog Articles', icon: BookOpen, link: '/admin/blogs', color: 'text-orange-500' },
              ].map((item, i) => (
                <Link key={i} href={item.link} className="flex items-center justify-between p-6 bg-white border border-neutral-100 rounded-3xl hover:border-[#cd1927] transition-all group shadow-sm hover:shadow-xl">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-neutral-50 rounded-xl flex items-center justify-center group-hover:bg-[#cd1927]/5 transition-colors">
                      <item.icon className="w-5 h-5 text-neutral-400 group-hover:text-[#cd1927] transition-colors" />
                    </div>
                    <span className="font-bold text-neutral-900 text-sm">{item.title}</span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-neutral-300 group-hover:text-[#cd1927] group-hover:translate-x-1 transition-all" />
                </Link>
              ))}
            </div>
            
            <div className="p-8 bg-[#cd1927] rounded-[2.5rem] text-white space-y-4 shadow-2xl shadow-[#cd1927]/20 relative overflow-hidden">
               <div className="relative z-10">
                 <h4 className="font-black text-sm uppercase tracking-widest text-white/90">Support Portal</h4>
                 <p className="text-[11px] font-bold text-white/70 leading-relaxed uppercase tracking-widest">Need help with platform management? Reach out to support.</p>
                 <button className="w-full py-4 bg-white text-[#cd1927] rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] shadow-xl hover:bg-neutral-100 transition-colors">Direct Assist</button>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;

