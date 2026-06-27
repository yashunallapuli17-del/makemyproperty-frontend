"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft, Package, CheckCircle2, Truck, Clock,
  ChevronDown, ChevronUp, ShoppingBag, ArrowRight,
  Receipt, ShieldCheck, Calendar, X, MapPin, MessageSquare, AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import PriceDisplay from '@/components/PriceDisplay';

const statusConfig = {
  Confirmed:  { color: 'text-blue-600',   bg: 'bg-blue-50',   border: 'border-blue-200',   icon: CheckCircle2, step: 1 },
  Processing: { color: 'text-amber-600',  bg: 'bg-amber-50',  border: 'border-amber-200',  icon: Clock,        step: 2 },
  Shipped:    { color: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-200', icon: Truck,        step: 3 },
  Delivered:  { color: 'text-green-600',  bg: 'bg-green-50',  border: 'border-green-200',  icon: Package,      step: 4 },
};

const steps = ['Confirmed', 'Processing', 'Shipped', 'Delivered'];

const OrderCard = ({ order }) => {
  const [expanded, setExpanded] = useState(false);
  const [showTrackModal, setShowTrackModal] = useState(false);
  const [showIssueModal, setShowIssueModal] = useState(false);
  const config = statusConfig[order.status] || statusConfig.Confirmed;
  const StatusIcon = config.icon;
  const placedDate = new Date(order.placedAt).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
  });

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card-mmp overflow-hidden"
    >
      {/* Order Header */}
      <div className="p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-start space-x-5">
          <div className="w-14 h-14 bg-[#cd1927] rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg shadow-[#cd1927]/20">
            <Receipt className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-neutral-400 mb-1">Order ID</p>
            <h3 className="text-lg font-black text-neutral-900 tracking-tight">{order.id}</h3>
            <div className="flex flex-wrap items-center gap-3 mt-2">
              <div className={`flex items-center space-x-1.5 px-3 py-1 rounded-xl border text-xs font-black uppercase tracking-widest ${config.color} ${config.bg} ${config.border}`}>
                <StatusIcon className="w-3 h-3" />
                <span>{order.status}</span>
              </div>
              <div className="flex items-center text-xs font-bold text-neutral-400 space-x-1">
                <Calendar className="w-3 h-3" />
                <span>{placedDate}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="text-right">
            <p className="text-[10px] font-black uppercase tracking-widest text-neutral-400 mb-1">Order Total</p>
            <PriceDisplay price={order.total} size="default" className="items-end" />
            <p className="text-[10px] font-bold text-neutral-400 mt-1">
              {order.items.reduce((a, i) => a + i.quantity, 0)} items
            </p>
          </div>
          <button
            onClick={() => setExpanded(!expanded)}
            className="w-10 h-10 rounded-xl border border-neutral-100 flex items-center justify-center hover:border-[#cd1927]/30 hover:bg-[#cd1927]/5 hover:text-[#cd1927] transition-all text-neutral-400"
          >
            {expanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Progress Tracker */}
      <div className="px-6 md:px-8 pb-8">
        <div className="relative flex items-center justify-between">
          <div className="absolute left-0 right-0 top-4 h-0.5 bg-neutral-100 z-0" />
          <div
            className="absolute left-0 top-4 h-0.5 bg-[#cd1927] z-0 transition-all duration-700"
            style={{ width: `${((config.step - 1) / (steps.length - 1)) * 100}%` }}
          />
          {steps.map((step, i) => {
            const isDone = config.step > i;
            const isCurrent = config.step === i + 1;
            return (
              <div key={step} className="relative z-10 flex flex-col items-center">
                <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all ${
                  isDone    ? 'bg-[#cd1927] border-[#cd1927]' :
                  isCurrent ? 'bg-white border-[#cd1927]'     :
                              'bg-white border-neutral-200'
                }`}>
                  {isDone
                    ? <CheckCircle2 className="w-4 h-4 text-white" />
                    : <div className={`w-2 h-2 rounded-full ${isCurrent ? 'bg-[#cd1927]' : 'bg-neutral-300'}`} />
                  }
                </div>
                <span className={`mt-2 text-[8px] font-black uppercase tracking-widest hidden sm:block ${
                  isDone || isCurrent ? 'text-[#cd1927]' : 'text-neutral-400'
                }`}>{step}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Expanded Detail */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="border-t border-neutral-100 bg-neutral-50/50"
          >
            <div className="p-6 md:p-8">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-[#cd1927] mb-6">Order Items</h4>

              <div className="space-y-3 mb-8">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex items-center space-x-4 bg-white rounded-2xl p-4 border border-neutral-100">
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-neutral-100 flex-shrink-0">
                      {item.image
                        ? <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                        : <div className="w-full h-full flex items-center justify-center"><Package className="w-6 h-6 text-neutral-300" /></div>
                      }
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-black text-neutral-900 text-sm truncate">{item.name}</p>
                      <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest mt-0.5">
                        Qty: {item.quantity}
                      </p>
                    </div>
                    <p className="font-black text-neutral-900 flex-shrink-0">
                      <PriceDisplay price={item.price * item.quantity} size="sm" />
                    </p>
                  </div>
                ))}
              </div>

              {/* Price Breakdown */}
              <div className="bg-white rounded-2xl p-6 border border-neutral-100 space-y-3 mb-6">
                <div className="flex justify-between text-sm font-bold text-neutral-600">
                  <span>Subtotal</span>
                  <span>₹{order.subtotal.toLocaleString()}</span>
                </div>
                {order.discount > 0 && (
                  <div className="flex justify-between text-sm font-bold text-green-600">
                    <span>Discount</span>
                    <span>−₹{order.discount.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-bold text-neutral-600">
                  <span>Delivery</span>
                  <span className={order.deliveryFee === 0 ? 'text-green-600' : ''}>
                    {order.deliveryFee === 0 ? 'FREE' : `₹${order.deliveryFee}`}
                  </span>
                </div>
                <div className="border-t border-neutral-100 pt-3 flex justify-between font-black text-neutral-900">
                  <span className="text-sm uppercase tracking-widest">Total Paid</span>
                  <PriceDisplay price={order.total} size="sm" />
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-3 mt-4">
                <button 
                  onClick={() => setShowTrackModal(true)}
                  className="flex-1 py-4 bg-[#cd1927] text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-[#a3141f] transition-all shadow-[0_8px_30px_rgba(205,25,39,0.25)] hover:shadow-[0_8px_30px_rgba(205,25,39,0.35)] hover:-translate-y-0.5 flex items-center justify-center space-x-2"
                >
                  <Truck className="w-4 h-4" />
                  <span>Track Shipment</span>
                </button>
                <button 
                  onClick={() => setShowIssueModal(true)}
                  className="flex-1 py-4 bg-white text-neutral-700 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-neutral-50 transition-all hover:-translate-y-0.5 flex items-center justify-center space-x-2 border border-neutral-200 shadow-sm"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Raise Issue</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Advanced Tracking Modal */}
      <AnimatePresence>
        {showTrackModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
               initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
               className="absolute inset-0 bg-neutral-900/60 backdrop-blur-sm"
               onClick={() => setShowTrackModal(false)}
            />
            <motion.div 
               initial={{ opacity: 0, scale: 0.95, y: 20 }} 
               animate={{ opacity: 1, scale: 1, y: 0 }} 
               exit={{ opacity: 0, scale: 0.95, y: 20 }}
               className="relative w-full max-w-md bg-white rounded-[2rem] shadow-2xl overflow-hidden z-10"
            >
              <div className="p-6 md:p-8 bg-white border-b border-neutral-100 flex justify-between items-center relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#cd1927]/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                <div className="relative z-10">
                  <h3 className="text-xl font-black tracking-tight text-neutral-900 flex items-center gap-2"><MapPin className="w-5 h-5 text-[#cd1927]" /> Live Tracking</h3>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 mt-1">Order #{order.id}</p>
                </div>
                <button onClick={() => setShowTrackModal(false)} className="relative z-10 w-10 h-10 rounded-full bg-neutral-50 flex items-center justify-center hover:bg-neutral-100 transition-colors">
                  <X className="w-5 h-5 text-neutral-500" />
                </button>
              </div>
              <div className="p-6 md:p-8 bg-neutral-50/50">
                <div className="relative pl-6 space-y-8 before:absolute before:inset-y-2 before:left-[11px] before:w-[2px] before:bg-neutral-200">
                  <div className="relative z-10">
                    <div className="absolute -left-6 w-6 h-6 bg-[#cd1927] rounded-full border-4 border-white shadow-sm flex items-center justify-center">
                       <CheckCircle2 className="w-3 h-3 text-white" />
                    </div>
                    <h4 className="text-sm font-black text-neutral-900">Order Confirmed</h4>
                    <p className="text-[11px] font-bold text-neutral-400 mt-1">Today {placedDate} • 10:00 AM</p>
                  </div>
                  <div className="relative z-10">
                    <div className="absolute -left-6 w-6 h-6 bg-[#cd1927] rounded-full border-4 border-white shadow-sm flex items-center justify-center">
                       <CheckCircle2 className="w-3 h-3 text-white" />
                    </div>
                    <h4 className="text-sm font-black text-neutral-900">Items Packed</h4>
                    <p className="text-[11px] font-bold text-neutral-400 mt-1">Central Warehouse Facility</p>
                  </div>
                  <div className="relative z-10">
                    <div className="absolute -left-6 w-6 h-6 bg-amber-500 rounded-full border-4 border-white shadow-md shadow-amber-500/20 flex items-center justify-center ring-4 ring-amber-50">
                       <Truck className="w-3 h-3 text-white" />
                    </div>
                    <h4 className="text-sm font-black text-neutral-900">Out for Delivery</h4>
                    <p className="text-[11px] font-bold text-amber-600 mt-1">Estimated Arrival: Today, 6:00 PM</p>
                  </div>
                  <div className="relative z-10 opacity-30">
                    <div className="absolute -left-6 w-6 h-6 bg-neutral-200 rounded-full border-4 border-white shadow-sm flex items-center justify-center" />
                    <h4 className="text-sm font-black text-neutral-900">Delivered</h4>
                    <p className="text-[11px] font-bold text-neutral-400 mt-1">Awaiting delivery scan</p>
                  </div>
                </div>
                <div className="mt-8 p-4 bg-white rounded-2xl flex items-center justify-between border border-neutral-100 shadow-sm">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-neutral-100 rounded-full flex-shrink-0 flex items-center justify-center overflow-hidden">
                      <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150" alt="Agent" className="w-full h-full object-cover" />
                    </div>
                    <div>
                       <p className="text-xs font-black text-neutral-900">Rajesh Kumar</p>
                       <p className="text-[10px] font-bold uppercase tracking-widest text-[#cd1927] mt-0.5">Delivery Executive</p>
                    </div>
                  </div>
                  <button className="w-8 h-8 rounded-full bg-green-50 flex items-center justify-center hover:bg-green-100 transition-colors">
                     <MessageSquare className="w-4 h-4 text-green-600" />
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Advanced Raise Issue Modal */}
      <AnimatePresence>
        {showIssueModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
               initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
               className="absolute inset-0 bg-neutral-900/60 backdrop-blur-sm"
               onClick={() => setShowIssueModal(false)}
            />
            <motion.div 
               initial={{ opacity: 0, scale: 0.95, y: 20 }} 
               animate={{ opacity: 1, scale: 1, y: 0 }} 
               exit={{ opacity: 0, scale: 0.95, y: 20 }}
               className="relative w-full max-w-md bg-white rounded-[2rem] shadow-2xl overflow-hidden z-10"
            >
              <div className="p-6 md:p-8 bg-white border-b border-neutral-100 flex justify-between items-center relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                <div className="relative z-10 flex items-center gap-3">
                  <div className="w-10 h-10 bg-red-50 rounded-full flex items-center justify-center flex-shrink-0">
                    <AlertCircle className="w-5 h-5 text-[#cd1927]" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black tracking-tight text-neutral-900">Raise Issue</h3>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-500 mt-1">Order #{order.id}</p>
                  </div>
                </div>
                <button onClick={() => setShowIssueModal(false)} className="relative z-10 w-10 h-10 rounded-full bg-neutral-50 flex items-center justify-center hover:bg-neutral-100 transition-colors">
                  <X className="w-5 h-5 text-neutral-500" />
                </button>
              </div>
              <form onSubmit={(e) => { 
                  e.preventDefault(); 
                  setShowIssueModal(false); 
                  toast.success(`Ticket raised successfully for Order #${order.id}. Our verified support team will contact you shortly via WhatsApp.`); 
              }} className="p-6 md:p-8 bg-neutral-50/50">
                
                <div className="space-y-6">
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-widest text-neutral-600 mb-2">Primary Issue Category</label>
                    <div className="relative">
                      <select required className="w-full bg-white border border-neutral-200 rounded-xl px-4 py-3.5 text-sm font-bold text-neutral-900 outline-none focus:border-[#cd1927] focus:ring-1 focus:ring-[#cd1927] transition-all appearance-none cursor-pointer">
                        <option value="">Select an issue type...</option>
                        <option value="missing">Items are missing from package</option>
                        <option value="damaged">Items arrived damaged</option>
                        <option value="delay">Order is badly delayed</option>
                        <option value="quality">Quality is not as expected</option>
                        <option value="other">Other issue with vendor</option>
                      </select>
                      <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400 pointer-events-none" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-widest text-neutral-600 mb-2">
                       Detailed Description
                    </label>
                    <textarea required rows="4" placeholder="Please describe what went wrong in detail..." className="w-full bg-white border border-neutral-200 rounded-xl px-4 py-3.5 text-sm font-medium text-neutral-900 outline-none focus:border-[#cd1927] focus:ring-1 focus:ring-[#cd1927] transition-all resize-none"></textarea>
                  </div>
                </div>

                <div className="mt-8">
                  <button type="submit" className="w-full py-4 bg-[#cd1927] text-white rounded-xl text-[11px] font-black uppercase tracking-[0.2em] hover:bg-[#a3141f] transition-all shadow-[0_8px_20px_rgba(205,25,39,0.2)] hover:-translate-y-0.5 flex justify-center">
                    Submit Support Ticket
                  </button>
                  <p className="text-center text-[9px] font-bold text-neutral-400 mt-4 uppercase tracking-widest">Typical response time: Under 2 hours</p>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

const OrdersPage = () => {
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('mmp_orders') || '[]');
      setOrders(stored);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#FDFDFD]">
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
                My <span className="opacity-70">Orders.</span>
              </h1>
              <p className="text-white/70 text-[10px] font-black uppercase tracking-widest mt-1">
                {orders.length} order{orders.length !== 1 ? 's' : ''} in your history
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {loading ? (
          <div className="py-32 flex justify-center">
            <div className="w-12 h-12 rounded-full border-4 border-[#cd1927] border-t-transparent animate-spin" />
          </div>
        ) : orders.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-32"
          >
            <div className="w-32 h-32 bg-neutral-50 rounded-full flex items-center justify-center mx-auto mb-10 border-2 border-dashed border-neutral-200">
              <ShoppingBag className="w-14 h-14 text-neutral-300" />
            </div>
            <h2 className="text-4xl font-black text-neutral-900 tracking-tighter mb-4">
              No orders <span className="text-[#cd1927]">yet.</span>
            </h2>
            <p className="text-neutral-500 font-medium mb-10 max-w-sm mx-auto leading-relaxed">
              Your order history will appear here once you place your first order from our catalog.
            </p>
            <Link href="/" className="btn-mmp-primary inline-flex items-center space-x-3">
              <span>Start Shopping</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <OrderCard key={order.id} order={order} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default OrdersPage;
