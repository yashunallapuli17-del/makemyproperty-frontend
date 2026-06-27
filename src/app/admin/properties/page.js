"use client";

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { useAuth } from '@/components/AuthContext';
import { ArrowLeft, Plus, Edit2, Trash2, X, Loader2, Search, Building2, Eye, ShieldCheck, Check, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import PriceDisplay from '@/components/PriceDisplay';

const AdminProperties = () => {
  const { isAdmin, loading: authLoading } = useAuth();
  const router = useRouter();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProperty, setEditingProperty] = useState(null);
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    property_type: 'residential',
    property_subtype: 'apartment',
    price: '',
    price_type: 'sale',
    city: '',
    area: '',
    address: '',
    bedrooms: '',
    bathrooms: '',
    area_sqft: '',
    images: [],
    amenities: [],
    floor_plan_url: '',
    virtual_tour_url: '',
    builder_name: '',
    builder_info: '',
    is_featured: false,
    is_active: true
  });

  const [newImage, setNewImage] = useState('');
  const [newAmenity, setNewAmenity] = useState('');

  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/');
    }
  }, [authLoading, isAdmin, router]);

  useEffect(() => {
    fetchProperties();
  }, [isAdmin]);

  const fetchProperties = async () => {
    const API_URL = (process.env.NEXT_PUBLIC_API_URL || '/api').replace(/\/api$/, '');
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const response = await axios.get(`${API_URL}/api/properties`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProperties(response.data);
    } catch (error) {
      console.error('Error fetching properties:', error);
      toast.error('Failed to fetch properties.');
    } finally {
      setLoading(false);
    }
  };

  const openModal = (property = null) => {
    if (property) {
      setEditingProperty(property);
      setFormData({
        ...property,
        bedrooms: property.bedrooms || '',
        bathrooms: property.bathrooms || '',
        area_sqft: property.area_sqft || '',
        images: property.images || [],
        amenities: property.amenities || []
      });
    } else {
      setEditingProperty(null);
      setFormData({
        title: '',
        description: '',
        property_type: 'residential',
        property_subtype: 'apartment',
        price: '',
        price_type: 'sale',
        city: '',
        area: '',
        address: '',
        bedrooms: '',
        bathrooms: '',
        area_sqft: '',
        images: [],
        amenities: [],
        floor_plan_url: '',
        virtual_tour_url: '',
        builder_name: '',
        builder_info: '',
        is_featured: false,
        is_active: true
      });
    }
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const token = localStorage.getItem('token');
    
    const payload = {
      ...formData,
      price: parseFloat(formData.price),
      bedrooms: formData.bedrooms ? parseInt(formData.bedrooms) : null,
      bathrooms: formData.bathrooms ? parseInt(formData.bathrooms) : null,
      area_sqft: formData.area_sqft ? parseFloat(formData.area_sqft) : null
    };

    try {
      if (editingProperty) {
        const API_URL = (process.env.NEXT_PUBLIC_API_URL || '/api').replace(/\/api$/, '');
        await axios.put(`${API_URL}/api/admin/properties/${editingProperty.id}`, payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
        toast.success('Property optimized successfully');
      } else {
        const API_URL = (process.env.NEXT_PUBLIC_API_URL || '/api').replace(/\/api$/, '');
        await axios.post(`${API_URL}/api/admin/properties`, payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
        toast.success('New elite listing created');
      }
      setShowModal(false);
      fetchProperties();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'System error during save');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Archive this property from the public network?')) return;
    const token = localStorage.getItem('token');
    try {
      const API_URL = (process.env.NEXT_PUBLIC_API_URL || '/api').replace(/\/api$/, '');
      await axios.delete(`${API_URL}/api/admin/properties/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Listing permanently removed');
      fetchProperties();
    } catch (error) {
      toast.error('Authorization failed');
    }
  };

  const addImage = () => {
    if (newImage.trim()) {
      setFormData({ ...formData, images: [...formData.images, newImage.trim()] });
      setNewImage('');
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Check file size (5MB limit like backend)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File too large. Maximum size is 5MB');
      return;
    }

    const token = localStorage.getItem('token');
    const formDataObj = new FormData();
    formDataObj.append('file', file);

    setUploading(true);
    const API_URL = (process.env.NEXT_PUBLIC_API_URL || '/api').replace(/\/api$/, '');
    try {
      const response = await axios.post(`${API_URL}/api/upload/image`, formDataObj, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`
        }
      });
      
      const imageUrl = response.data.url;
      const fullImageUrl = imageUrl.startsWith('http') 
        ? imageUrl 
        : `${(process.env.NEXT_PUBLIC_API_URL || '/api').replace(/\/api$/, '')}${imageUrl}`;
        
      setFormData(prev => ({
        ...prev,
        images: [...prev.images, fullImageUrl]
      }));
      toast.success('Image uploaded successfully');
    } catch (error) {
      console.error('Upload error:', error);
      toast.error(error.response?.data?.detail || 'Failed to upload image');
    } finally {
      setUploading(false);
      // Reset input value to allow uploading same file again
      if (e.target) e.target.value = '';
    }
  };

  const addAmenity = () => {
    if (newAmenity.trim()) {
      setFormData({ ...formData, amenities: [...formData.amenities, newAmenity.trim()] });
      setNewAmenity('');
    }
  };

  const filteredProperties = properties.filter(p => 
    p.title.toLowerCase().includes(search.toLowerCase()) ||
    p.city.toLowerCase().includes(search.toLowerCase())
  );

  const formatPrice = (price) => {
    if (price >= 10000000) return `₹${(price / 10000000).toFixed(2)} Cr`;
    if (price >= 100000) return `₹${(price / 100000).toFixed(2)} L`;
    return `₹${price.toLocaleString()}`;
  };

  if (authLoading || (isAdmin && loading)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAdmin) return null;

  return (
    <div className="min-h-screen bg-[#FDFDFD]">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#cd1927] to-[#a3141f] text-white py-16 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2"></div>
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="flex items-center space-x-6">
              <Link href="/admin" className="w-12 h-12 bg-white/20 border border-white/20 hover:bg-white/30 rounded-2xl flex items-center justify-center transition-all group backdrop-blur-md">
                <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
              </Link>
              <div>
                <h1 className="text-4xl font-black tracking-tighter">Elite <span className="opacity-70">Listings.</span></h1>
                <p className="text-white/70 text-[10px] font-black uppercase tracking-widest mt-1">Portfolio Management System</p>
              </div>
            </div>
            <button
              onClick={() => openModal()}
              className="btn-mmp-white !text-xs  flex items-center space-x-3"
            >
              <Plus className="w-5 h-5" />
              <span>Create Listing</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-16">
        {/* Search & Actions */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-8">
          <div className="relative max-w-md w-full group">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400 group-focus-within:text-[#cd1927] transition-colors" />
            <input
              type="text"
              placeholder="Filter assets by name or city..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-16 pr-8 py-5 bg-white border border-neutral-100 rounded-[2rem] shadow-[0_10px_30px_rgba(0,0,0,0.02)] focus:shadow-xl focus:border-[#cd1927]/20 outline-none transition-all font-bold text-sm"
            />
          </div>
          <div className="flex items-center bg-white border border-neutral-100 p-2 rounded-2xl shadow-sm">
             <div className="px-6 py-3 text-[10px] font-black uppercase tracking-widest text-[#cd1927] border-r border-neutral-100">Market View</div>
             <div className="px-6 py-3 font-bold text-sm text-neutral-900">{filteredProperties.length} Assets Online</div>
          </div>
        </div>

        {/* Properties Grid (Custom Card Style for Admin) */}
        <div className="grid gap-6">
          {filteredProperties.map((property) => (
            <div key={property.id} className="card-mmp p-6 flex flex-col lg:flex-row lg:items-center gap-8 group">
              <div className="flex flex-col lg:flex-row lg:items-center gap-8">
                {/* Image Preview */}
                <div className="w-full lg:w-48 h-32 rounded-2xl overflow-hidden bg-neutral-100 relative shadow-inner">
                  {property.images?.[0] ? (
                    <img src={property.images[0]} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Building2 className="w-8 h-8 text-neutral-300" />
                    </div>
                  )}
                  <div className={`absolute top-2 left-2 px-2 py-1 rounded-lg text-[8px] font-black uppercase tracking-widest ${property.is_active ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
                    {property.is_active ? 'Active' : 'Offline'}
                  </div>
                </div>

                {/* Info */}
                <div className="flex-1 space-y-3">
                  <div className="flex items-center space-x-3 mb-1">
                    <span className="badge-mmp !bg-[#cd1927]/5 !px-2 !py-0.5 !rounded-lg">{property.property_subtype}</span>
                    <span className="text-[10px] font-black uppercase tracking-widest text-neutral-400">ID: {property.id?.slice(-6)}</span>
                  </div>
                  <h3 className="text-xl font-black text-neutral-900 tracking-tight">{property.title}</h3>
                  <div className="flex flex-wrap gap-4 text-xs font-bold text-neutral-500 items-center">
                    <span className="flex items-center"><TrendingUp className="w-3 h-3 mr-1 text-[#cd1927]" /> 
                      <PriceDisplay 
                         price={formatPrice(property.price).replace('₹', '')} 
                         size="xs" 
                         unit={property.price_type} 
                      />
                    </span>
                    <span className="flex items-center"><Building2 className="w-3 h-3 mr-1" /> {property.city}, {property.area}</span>
                    <span className="flex items-center"><Eye className="w-3 h-3 mr-1" /> {property.interest_count || 0} Leads Received</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center space-x-3 pt-4 lg:pt-0 border-t lg:border-t-0 border-neutral-50">
                  {property.is_featured && (
                    <div className="bg-amber-50 rounded-xl p-3" title="Featured Asset">
                       <ShieldCheck className="w-5 h-5 text-amber-600" />
                    </div>
                  )}
                  <button
                    onClick={() => openModal(property)}
                    className="btn-mmp-primary flex-1 lg:flex-none !text-xs "
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(property.id)}
                    className="p-3 bg-red-50 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all group/del"
                  >
                    <Trash2 className="w-5 h-5 group-hover/del:scale-110 transition-transform" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredProperties.length === 0 && (
          <div className="text-center py-32 bg-white rounded-[3rem] border border-dashed border-neutral-200">
            <Building2 className="w-16 h-16 text-neutral-200 mx-auto mb-6" />
            <p className="text-neutral-500 font-bold uppercase tracking-widest text-xs">No assets found in global inventory</p>
          </div>
        )}
      </div>

      {/* Property Modal (Full Overlay Style) */}
      <AnimatePresence>
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-neutral-900/80 backdrop-blur-md">
          <div className="bg-white rounded-[3rem] shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="px-8 py-6 border-b border-neutral-100 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-black text-neutral-900 tracking-tight">
                  {editingProperty ? 'Optimize Listing' : 'Declare New Asset'}
                </h2>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400 mt-1">Portfolio Repository Protocol</p>
              </div>
              <button onClick={() => setShowModal(false)} className="w-12 h-12 bg-neutral-50 hover:bg-neutral-100 rounded-2xl flex items-center justify-center transition-colors group">
                <X className="w-6 h-6 text-neutral-400 group-hover:rotate-90 transition-transform" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-10 space-y-12">
              {/* Basic Section */}
              <div className="grid md:grid-cols-2 gap-8">
                 <div className="space-y-6">
                    <h3 className="text-xs font-black uppercase tracking-[0.2em] text-[#cd1927]">Core Parameters</h3>
                    <div className="space-y-4">
                      <input
                        type="text"
                        required
                        placeholder="Asset Title *"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        className="w-full px-6 py-4 bg-neutral-50 border border-neutral-100 rounded-2xl font-bold text-sm focus:bg-white focus:border-[#cd1927]/20 outline-none transition-all"
                      />
                      <textarea
                        rows={5}
                        placeholder="Technical Description"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        className="w-full px-6 py-4 bg-neutral-50 border border-neutral-100 rounded-2xl font-bold text-sm focus:bg-white focus:border-[#cd1927]/20 outline-none transition-all resize-none"
                      />
                    </div>
                 </div>
                 
                 <div className="space-y-6">
                    <h3 className="text-xs font-black uppercase tracking-[0.2em] text-neutral-400">Classification</h3>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-[10px] font-black uppercase tracking-widest text-neutral-400 ml-2">Type</label>
                          <select
                            value={formData.property_type}
                            onChange={(e) => setFormData({ ...formData, property_type: e.target.value })}
                            className="w-full px-4 py-4 bg-neutral-50 rounded-2xl font-bold text-sm outline-none appearance-none cursor-pointer hover:bg-neutral-100 transition-colors"
                          >
                            <option value="residential">Residential</option>
                            <option value="commercial">Commercial</option>
                          </select>
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-black uppercase tracking-widest text-neutral-400 ml-2">Sub-type</label>
                          <select
                            value={formData.property_subtype}
                            onChange={(e) => setFormData({ ...formData, property_subtype: e.target.value })}
                            className="w-full px-4 py-4 bg-neutral-50 rounded-2xl font-bold text-sm outline-none appearance-none cursor-pointer hover:bg-neutral-100 transition-colors"
                          >
                            <option value="apartment">Apartment</option>
                            <option value="villa">Villa</option>
                            <option value="house">House</option>
                            <option value="plot">Plot</option>
                            <option value="office">Office</option>
                            <option value="shop">Shop</option>
                            <option value="warehouse">Warehouse</option>
                          </select>
                        </div>
                    </div>
                    
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase tracking-widest text-neutral-400 ml-2">Valuation (INR) *</label>
                      <input
                        type="number"
                        required
                        value={formData.price}
                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                        className="w-full px-6 py-4 bg-neutral-50 border border-neutral-100 rounded-2xl font-bold text-sm focus:bg-white focus:border-[#cd1927]/20 outline-none transition-all"
                      />
                    </div>
                    
                    <div className="flex items-center space-x-4">
                       <label className="flex-1 flex items-center p-4 bg-neutral-50 rounded-2xl cursor-pointer hover:bg-neutral-100 transition-colors">
                          <input type="radio" checked={formData.price_type === 'sale'} onChange={() => setFormData({...formData, price_type: 'sale'})} className="accent-[#cd1927]" />
                          <span className="ml-3 text-[10px] font-black uppercase tracking-widest">Sale</span>
                       </label>
                       <label className="flex-1 flex items-center p-4 bg-neutral-50 rounded-2xl cursor-pointer hover:bg-neutral-100 transition-colors">
                          <input type="radio" checked={formData.price_type === 'rent'} onChange={() => setFormData({...formData, price_type: 'rent'})} className="accent-[#cd1927]" />
                          <span className="ml-3 text-[10px] font-black uppercase tracking-widest">Rent</span>
                       </label>
                    </div>
                 </div>
              </div>

              {/* Geographic Data */}
              <div className="space-y-6">
                <h3 className="text-xs font-black uppercase tracking-[0.2em] text-[#cd1927]">Geographic Data</h3>
                <div className="grid md:grid-cols-3 gap-4">
                  <input
                    type="text"
                    required
                    placeholder="City *"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="px-6 py-4 bg-neutral-50 border border-neutral-100 rounded-2xl font-bold text-sm outline-none"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Area *"
                    value={formData.area}
                    onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                    className="px-6 py-4 bg-neutral-50 border border-neutral-100 rounded-2xl font-bold text-sm outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Full Address"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="px-6 py-4 bg-neutral-50 border border-neutral-100 rounded-2xl font-bold text-sm outline-none"
                  />
                </div>
              </div>

              {/* Technical Specifications */}
              <div className="space-y-6">
                <h3 className="text-xs font-black uppercase tracking-[0.2em] text-[#cd1927]">Technical Specs</h3>
                <div className="grid grid-cols-3 gap-4">
                  <input type="number" placeholder="Bedrooms" value={formData.bedrooms} onChange={(e) => setFormData({ ...formData, bedrooms: e.target.value })} className="px-6 py-4 bg-neutral-50 rounded-2xl font-bold text-sm" />
                  <input type="number" placeholder="Bathrooms" value={formData.bathrooms} onChange={(e) => setFormData({ ...formData, bathrooms: e.target.value })} className="px-6 py-4 bg-neutral-50 rounded-2xl font-bold text-sm" />
                  <input type="number" placeholder="SqFt Area" value={formData.area_sqft} onChange={(e) => setFormData({ ...formData, area_sqft: e.target.value })} className="px-6 py-4 bg-neutral-50 rounded-2xl font-bold text-sm" />
                </div>
              </div>

              {/* Amenities */}
              <div className="space-y-6">
                <h3 className="text-xs font-black uppercase tracking-[0.2em] text-[#cd1927]">Amenities</h3>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={newAmenity}
                    onChange={(e) => setNewAmenity(e.target.value)}
                    placeholder="Add an amenity (e.g. Swimming Pool, Gym)"
                    className="flex-1 px-6 py-4 bg-neutral-50 border border-neutral-100 rounded-2xl font-bold text-sm focus:bg-white focus:border-[#cd1927]/20 outline-none transition-all"
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addAmenity())}
                  />
                  <button 
                    type="button" 
                    onClick={addAmenity}
                    className="btn-mmp-primary !text-xs !bg-neutral-900 hover:!bg-[#cd1927]"
                  >
                    Add
                  </button>
                </div>
                {formData.amenities.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {formData.amenities.map((amenity, index) => (
                      <div key={index} className="flex items-center space-x-2 bg-neutral-50 border border-neutral-100 px-4 py-2 rounded-xl group hover:border-[#cd1927]/20 transition-all">
                        <span className="text-xs font-bold text-neutral-700">{amenity}</span>
                        <button 
                          type="button" 
                          onClick={() => setFormData({...formData, amenities: formData.amenities.filter((_, i) => i !== index)})}
                          className="text-neutral-400 hover:text-[#cd1927] transition-colors"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Visual Assets and Controls */}
              <div className="grid md:grid-cols-2 gap-8">
                 <div className="space-y-6">
                    <div className="flex flex-col space-y-3">
                      <div className="flex space-x-2">
                        <input
                          type="url"
                          value={newImage}
                          onChange={(e) => setNewImage(e.target.value)}
                          placeholder="Or paste Image URL"
                          className="flex-1 px-4 py-3 bg-neutral-50 rounded-xl font-bold text-xs"
                        />
                        <button type="button" onClick={addImage} className="px-4 py-3 bg-neutral-900 text-white rounded-xl font-black text-[10px] uppercase tracking-widest">Add URL</button>
                      </div>
                      
                      <div className="relative">
                        <input
                          type="file"
                          ref={fileInputRef}
                          onChange={handleImageUpload}
                          accept="image/*"
                          className="hidden"
                        />
                        <button
                          type="button"
                          disabled={uploading}
                          onClick={() => fileInputRef.current?.click()}
                          className="w-full px-6 py-4 bg-[#cd1927]/5 border border-[#cd1927]/20 border-dashed rounded-2xl flex items-center justify-center space-x-3 hover:bg-[#cd1927]/10 transition-all font-black text-xs uppercase tracking-widest text-[#cd1927] disabled:opacity-50"
                        >
                          {uploading ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                          ) : (
                            <>
                              <Plus className="w-4 h-4" />
                              <span>Upload Image File</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                    {formData.images.length > 0 && (
                      <div className="grid grid-cols-4 gap-2">
                        {formData.images.map((img, index) => (
                          <div key={index} className="relative aspect-video group rounded-lg overflow-hidden border border-neutral-100">
                            <img src={img} alt="" className="w-full h-full object-cover" />
                            <button type="button" onClick={() => setFormData({...formData, images: formData.images.filter((_, i) => i !== index)})} className="absolute inset-0 bg-red-500/80 text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"><X className="w-4 h-4" /></button>
                          </div>
                        ))}
                      </div>
                    )}
                 </div>

                 <div className="space-y-8">
                    <h3 className="text-xs font-black uppercase tracking-[0.2em] text-neutral-400">Inventory Status</h3>
                    <div className="space-y-4">
                       <label className="flex items-center justify-between p-6 bg-amber-50 rounded-3xl cursor-pointer group">
                          <div className="flex items-center space-x-4">
                             <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-amber-600 shadow-sm"><TrendingUp className="w-5 h-5" /></div>
                             <span className="text-xs font-black uppercase tracking-widest text-amber-900">Feature in Spotlight</span>
                          </div>
                          <input type="checkbox" checked={formData.is_featured} onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })} className="w-6 h-6 accent-amber-600" />
                       </label>
                       
                       <label className="flex items-center justify-between p-6 bg-neutral-50 rounded-3xl cursor-pointer group">
                          <div className="flex items-center space-x-4">
                             <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-neutral-400 shadow-sm"><ShieldCheck className="w-5 h-5" /></div>
                             <span className="text-xs font-black uppercase tracking-widest text-neutral-900">Active Listing</span>
                          </div>
                          <input type="checkbox" checked={formData.is_active} onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })} className="w-6 h-6 accent-[#cd1927]" />
                       </label>
                    </div>
                 </div>
              </div>

              {/* Submit Final */}
              <div className="flex justify-end pt-10">
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-mmp-primary w-full md:w-auto flex items-center justify-center space-x-4"
                >
                  {saving ? (
                    <Loader2 className="w-6 h-6 animate-spin" />
                  ) : (
                    <>
                      <span>{editingProperty ? 'Sync Configuration' : 'Initialize Asset'}</span>
                      <ShieldCheck className="w-5 h-5" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      </AnimatePresence>
    </div>
  );
};

export default AdminProperties;

