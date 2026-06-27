'use client';

import React, { useState, useEffect } from 'react';
import { 
  Plus, MapPin, CheckCircle2, Navigation, 
  Search, Loader2, X, Map as MapIcon, ChevronRight,
  Trash2, Pencil
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import api from '@/utils/api';
import { useAuth } from './AuthContext';
import { toast } from 'sonner';

const AddressManager = ({ onAddressSelect }) => {
  const { user } = useAuth();
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAddrId, setSelectedAddrId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  
  const DEFAULT_COORDS = { lat: 12.9716, lng: 77.5946 };

  // New Address Form State
  const [newAddr, setNewAddr] = useState({
    label: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    latitude: null,
    longitude: null,
  });
  const [detecting, setDetecting] = useState(false);

  useEffect(() => {
    fetchAddresses();
  }, [user]);

  const fetchAddresses = async () => {
    if (!user?.id) {
      setLoading(false);
      return;
    }
    try {
      const res = await api.get(`/buyer/addresses/?buyer_id=${user.id}`);
      // The backend returns an array directly, not an object with a status field
      if (Array.isArray(res.data)) {
        setAddresses(res.data);
      } else if (res.data?.status === 'success') {
        setAddresses(res.data.data || []);
      }
    } catch (err) {
      console.error('Failed to fetch addresses:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDetectLocation = () => {
    setDetecting(true);
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser');
      setDetecting(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        
        try {
          // Reverse Geocoding using Nominatim (OSM)
          const res = await axios.get(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`);
          
          if (res.data) {
            const a = res.data.address;
            
            // Construct a shorter, readable address (Street + Location)
            const streetName = a.road || a.pedestrian || a.suburb || '';
            const location = a.neighbourhood || a.locality || a.suburb || '';
            
            const shortAddress = [streetName, location].filter(Boolean).join(', ');

            const city = a.city || a.town || a.village || 'Bangalore';
            const state = a.state || 'Karnataka';
            const pincode = a.postcode || '';
            
            setNewAddr(prev => ({
              ...prev,
              latitude,
              longitude,
              address: shortAddress || res.data.display_name.split(',').slice(0, 2).join(','),
              city: city,
              state: state,
              pincode: pincode
            }));
            toast.success('Location detected!');
          }
        } catch (err) {
          console.error('Reverse geocoding failed:', err);
          setNewAddr(prev => ({ ...prev, latitude, longitude }));
          toast.success('Coordinates detected, but failed to fetch address details.');
        } finally {
          setDetecting(false);
        }
      },
      (error) => {
        console.error(error);
        toast.error('Location access denied or unavailable.');
        setDetecting(false);
      },
      { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
    );
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    if (!user?.id) {
      toast.error('Please login first');
      return;
    }
    if (!newAddr.label || !newAddr.address) {
      toast.error('Please fill in label and address');
      return;
    }

    let finalLat = newAddr.latitude;
    let finalLng = newAddr.longitude;

    // If coordinates are missing (or fallback), try to safely geocode the string address
    if ((!finalLat || !finalLng || (finalLat === DEFAULT_COORDS.lat && finalLng === DEFAULT_COORDS.lng)) && newAddr.address) {
      try {
        const searchQuery = `${newAddr.address}, ${newAddr.city || ''}`.trim();
        const geocodeRes = await axios.get(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=1`);
        if (geocodeRes.data && geocodeRes.data.length > 0) {
          finalLat = parseFloat(geocodeRes.data[0].lat);
          finalLng = parseFloat(geocodeRes.data[0].lon);
          toast.success('Address coordinates auto-resolved!');
        } else {
          finalLat = finalLat || DEFAULT_COORDS.lat;
          finalLng = finalLng || DEFAULT_COORDS.lng;
        }
      } catch (err) {
        console.log('Silent auto-geocode fallback failed', err);
        finalLat = finalLat || DEFAULT_COORDS.lat;
        finalLng = finalLng || DEFAULT_COORDS.lng;
      }
    }

    try {
      const payload = {
        buyer_id: parseInt(user.id),
        ...newAddr,
        latitude: finalLat,
        longitude: finalLng
      };
      
      let res;
      if (editingId) {
        res = await api.put(`/buyer/addresses/${editingId}/`, payload);
      } else {
        res = await api.post('/buyer/addresses/', payload);
      }

      if (res.data?.id || res.data?.status === 'success' || res.status === 200 || res.status === 204) {
        toast.success(editingId ? 'Address updated!' : 'Address saved successfully!');
        setShowAddForm(false);
        setEditingId(null);
        setNewAddr({ label: '', address: '', city: '', state: '', pincode: '', latitude: null, longitude: null });
        fetchAddresses();
        
        // If we updated the currently selected address, we should refresh the delivery fee
        if (selectedAddrId === editingId) {
          onAddressSelect({ id: editingId, ...payload });
        }
      }
    } catch (err) {
      console.error('Failed to save address:', err.response?.data || err);
      const msg = err.response?.data?.detail || err.response?.data?.message || 'Failed to save address';
      toast.error(msg);
    }
  };

  const handleDeleteAddress = async (e, addrId) => {
    e.stopPropagation(); // Prevent selection when clicking delete
    if (!confirm('Are you sure you want to delete this address?')) return;
    
    try {
      const res = await api.delete(`/buyer/addresses/${addrId}/`);
      if (res.data?.status === 'success' || res.status === 200) {
        toast.success('Address deleted');
        if (selectedAddrId === addrId) {
          setSelectedAddrId(null);
          onAddressSelect(null);
        }
        fetchAddresses();
      }
    } catch (err) {
      console.error('Failed to delete address:', err);
      toast.error('Failed to delete address');
    }
  };

  const handleEditClick = (e, addr) => {
    e.stopPropagation();
    setEditingId(addr.id);
    setNewAddr({
      label: addr.label || addr.title || '',
      address: addr.address || '',
      city: addr.city || '',
      state: addr.state || '',
      pincode: addr.pincode || '',
      latitude: parseFloat(addr.latitude || addr.lat) || null,
      longitude: parseFloat(addr.longitude || addr.lng) || null,
    });
    setShowAddForm(true);
    // Smooth scroll to form
    const container = document.getElementById('address-manager-container');
    if (container) {
      container.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleCancelForm = () => {
    setShowAddForm(false);
    setEditingId(null);
    setNewAddr({ label: '', address: '', city: '', state: '', pincode: '', latitude: null, longitude: null });
  };

  if (loading) return (
    <div className="flex items-center justify-center p-8">
      <Loader2 className="w-6 h-6 animate-spin text-[#cd1927]" />
    </div>
  );

  return (
    <div id="address-manager-container" className="bg-white rounded-[2rem] p-8 shadow-[0_10px_40px_rgba(0,0,0,0.04)] border border-neutral-100">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h3 className="text-[10px] font-black uppercase tracking-widest text-[#cd1927] mb-1">
            {editingId ? 'Edit Address' : 'Delivery Destination'}
          </h3>
          <p className="text-xs font-bold text-neutral-400">
            {editingId ? 'Modify your stored address details' : 'Where should we ship?'}
          </p>
        </div>
        {!showAddForm && (
          <button 
            onClick={() => setShowAddForm(true)}
            className="w-10 h-10 bg-neutral-50 hover:bg-[#cd1927] hover:text-white rounded-xl flex items-center justify-center transition-all text-[#cd1927]"
          >
            <Plus className="w-5 h-5" />
          </button>
        )}
      </div>

      <AnimatePresence mode="wait">
        {showAddForm ? (
          <motion.form 
            key="add-form"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            onSubmit={handleAddAddress}
            className="space-y-4"
          >
            <div className="flex gap-2">
              <input 
                placeholder="Label (e.g. Home, Office)"
                className="flex-1 p-3 bg-neutral-50 border border-neutral-100 rounded-xl text-sm font-bold outline-none focus:border-[#cd1927]"
                value={newAddr.label}
                onChange={e => setNewAddr({...newAddr, label: e.target.value})}
              />
              <button 
                type="button"
                onClick={handleDetectLocation}
                disabled={detecting}
                className="px-4 bg-neutral-900 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-[#cd1927] disabled:opacity-50 transition-all flex items-center gap-2"
              >
                {detecting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Navigation className="w-4 h-4" />}
                Auto
              </button>
            </div>
            
            <textarea 
              placeholder="Street Name & Area"
              rows={2}
              className="w-full p-4 bg-neutral-50 border border-neutral-100 rounded-xl text-sm font-bold outline-none focus:border-[#cd1927] resize-none"
              value={newAddr.address}
              onChange={e => setNewAddr({...newAddr, address: e.target.value})}
            />

            <div className="grid grid-cols-3 gap-2">
              <input 
                placeholder="City"
                className="p-3 bg-neutral-50 border border-neutral-100 rounded-xl text-xs font-bold outline-none focus:border-[#cd1927]"
                value={newAddr.city}
                onChange={e => setNewAddr({...newAddr, city: e.target.value})}
              />
              <input 
                placeholder="State"
                className="p-3 bg-neutral-50 border border-neutral-100 rounded-xl text-xs font-bold outline-none focus:border-[#cd1927]"
                value={newAddr.state}
                onChange={e => setNewAddr({...newAddr, state: e.target.value})}
              />
              <input 
                placeholder="Pincode"
                className="p-3 bg-neutral-50 border border-neutral-100 rounded-xl text-xs font-bold outline-none focus:border-[#cd1927]"
                value={newAddr.pincode}
                onChange={e => setNewAddr({...newAddr, pincode: e.target.value})}
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button 
                type="button"
                onClick={handleCancelForm}
                className="flex-1 p-3 bg-neutral-50 text-neutral-400 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-neutral-100 transition-all"
              >
                Cancel
              </button>
              <button 
                type="submit"
                className="flex-2 p-3 bg-[#cd1927] text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-neutral-900 transition-all font-bold"
              >
                {editingId ? 'Update Address' : 'Save Address'}
              </button>
            </div>
          </motion.form>
        ) : (
          <motion.div 
            key="list"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-3"
          >
            {addresses.length === 0 ? (
              <div className="py-8 text-center border-2 border-dashed border-neutral-100 rounded-[1.5rem] bg-neutral-50/50">
                <MapPin className="w-10 h-10 text-neutral-200 mx-auto mb-3" />
                <p className="text-xs font-bold text-neutral-400">No saved addresses found</p>
                <button 
                  onClick={() => setShowAddForm(true)}
                  className="mt-3 text-[10px] font-black text-[#cd1927] uppercase tracking-widest hover:underline"
                >
                  Add Your first address
                </button>
              </div>
            ) : (
              addresses.map((addr) => (
                <div
                  key={addr.id}
                  onClick={() => {
                    setSelectedAddrId(addr.id);
                    onAddressSelect(addr);
                  }}
                  className={`cursor-pointer w-full p-4 rounded-2xl text-left transition-all border group relative ${
                    selectedAddrId === addr.id 
                    ? 'bg-neutral-900 border-neutral-900 shadow-lg shadow-neutral-900/10' 
                    : 'bg-neutral-50 border-neutral-100 hover:border-[#cd1927]/30'
                  }`}
                >
                  <div className="flex items-center gap-3 mb-1">
                    <span className={`text-[9px] font-black uppercase tracking-[0.2em] px-2 py-0.5 rounded ${
                      selectedAddrId === addr.id ? 'bg-[#cd1927] text-white' : 'bg-white text-[#cd1927] border border-[#cd1927]/10'
                    }`}>
                      {addr.label || addr.title || 'Other'}
                    </span>
                    {selectedAddrId === addr.id && (
                      <CheckCircle2 className="w-3 h-3 text-green-400" />
                    )}
                  </div>
                  <p className={`text-xs font-bold truncate ${selectedAddrId === addr.id ? 'text-white' : 'text-neutral-900'}`}>
                    {addr.address}
                  </p>
                  <div className={`text-[10px] font-medium leading-[1.4] mt-1 ${selectedAddrId === addr.id ? 'text-white/50' : 'text-neutral-400'}`}>
                    <p>{addr.city}</p>
                    <p>{addr.state} - {addr.pincode}</p>
                  </div>
                  
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-1 sm:gap-2">
                    {selectedAddrId !== addr.id ? (
                      <>
                        <button
                          onClick={(e) => handleEditClick(e, addr)}
                          className="p-1.5 sm:p-2 text-neutral-300 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                          title="Edit Address"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => handleDeleteAddress(e, addr.id)}
                          className="p-1.5 sm:p-2 text-neutral-300 hover:text-[#cd1927] hover:bg-[#cd1927]/5 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                          title="Delete Address"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                        <ChevronRight className="w-4 h-4 text-neutral-200 group-hover:text-[#cd1927] group-hover:translate-x-1 transition-all" />
                      </>
                    ) : (
                      <div className="flex gap-1 sm:gap-2">
                        <button
                          onClick={(e) => handleEditClick(e, addr)}
                          className="p-1.5 sm:p-2 text-white/40 hover:text-white hover:bg-white/10 rounded-lg transition-all"
                          title="Edit Address"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => handleDeleteAddress(e, addr.id)}
                          className="p-1.5 sm:p-2 text-white/40 hover:text-white hover:bg-red-500/20 rounded-lg transition-all"
                          title="Delete Address"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AddressManager;
