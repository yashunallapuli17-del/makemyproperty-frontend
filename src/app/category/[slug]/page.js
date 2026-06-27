'use client';
import React, { use, useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { ChevronLeft, TrendingUp, Search, LayoutGrid, List, ChevronRight, X, Star, ShoppingCart, Heart, MapPin, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/components/CartContext';
import { toast } from 'sonner';
import PriceDisplay from '@/components/PriceDisplay';

const ITEMS_PER_PAGE = 8;

export default function CategoryPage({ params }) {
  const router = useRouter();
  const resolvedParams = use(params);
  const { slug } = resolvedParams;
  
  const categoryName = slug.charAt(0).toUpperCase() + slug.slice(1);

  // Cart Context
  const { addToCart, toggleWishlist, wishlist, cart } = useCart();

  // States
  const [viewMode, setViewMode] = useState('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCompareProduct, setSelectedCompareProduct] = useState(null);
  
  const [userLocation, setUserLocation] = useState(null);
  const [detectingLocation, setDetectingLocation] = useState(false);
  const [vendorDeliveryData, setVendorDeliveryData] = useState({});
  
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://103.189.89.112:5001';
        
        // 1. Fetch categories to find the ID
        const catRes = await fetch(`${baseUrl}/api/categories/`);
        if (!catRes.ok) throw new Error('Failed to fetch categories');
        const categories = await catRes.json();
        
        const category = categories.find(c => c.name.toLowerCase() === slug.toLowerCase());
        if (!category) {
          setProducts([]);
          setIsLoading(false);
          return;
        }

        // 2. Fetch materials
        const matRes = await fetch(`${baseUrl}/api/materials/?category_id=${category.id}`);
        if (!matRes.ok) throw new Error('Failed to fetch materials');
        const materials = await matRes.json();

        if (materials.length === 0) {
          setProducts([]);
          setIsLoading(false);
          return;
        }

        // 3. Group by sub_brand_id or brand_name + sub_brand_name
        const grouped = {};
        materials.forEach(m => {
          const key = `${m.brand_id}-${m.sub_brand_id}`;
          if (!grouped[key]) {
            grouped[key] = {
              id: key,
              brand: m.brand_name || 'Unknown Brand',
              subbrand: m.sub_brand_name || 'Generic Material',
              vendors: 0,
              startingPrice: m.effective_price || m.price,
              image: m.sub_brand_image_url || m.image_url || 'https://images.unsplash.com/photo-1541888081-3091e6005720?auto=format&fit=crop&q=80&w=1600',
              vendorList: []
            };
          }
          grouped[key].vendors += 1;
          if ((m.effective_price || m.price) < grouped[key].startingPrice) {
            grouped[key].startingPrice = m.effective_price || m.price;
          }
          grouped[key].vendorList.push({
            id: m.vendor_id,
            name: m.vendor_business_name || m.vendor_name || 'Unknown Vendor',
            rating: m.vendor_mmp_rating || 4.5,
            reviews: Math.floor(Math.random() * 200) + 50,
            price: m.effective_price || m.price,
            material_id: m.id,
            unit: m.unit
          });
        });

        setProducts(Object.values(grouped));
      } catch (err) {
        console.error(err);
        setProducts([]); 
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [slug]);

  // Handlers and filtering
  const filteredProducts = useMemo(() => {
    if (!searchQuery.trim()) return products;
    const lowerQuery = searchQuery.toLowerCase();
    return products.filter(p => 
      p.brand.toLowerCase().includes(lowerQuery) || 
      p.subbrand.toLowerCase().includes(lowerQuery)
    );
  }, [products, searchQuery]);

  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE) || 1;
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredProducts.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredProducts, currentPage]);

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1); // Reset to first page on search
  };

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      window.scrollTo({ top: 300, behavior: 'smooth' }); // Scroll near the list
    }
  };

  const handleDetectDelivery = () => {
    setDetectingLocation(true);
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser');
      setDetectingLocation(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setUserLocation({ latitude, longitude });
        toast.success('Location found! Calculating delivery...');
        
        const newDeliveryData = { ...vendorDeliveryData };
        let count = 0;

        for (const vendor of selectedCompareProduct.vendorList || []) {
           try {
             const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://103.189.89.112:5001';
             const res = await fetch(`${baseUrl}/api/orders/calculate-delivery?vendor_id=${vendor.id}&lat=${latitude}&lng=${longitude}`);
             
             if (res.ok) {
                const data = await res.json();
                newDeliveryData[vendor.id] = data;
             }
           } catch (e) {
             console.error('Failed fetching delivery for vendor', vendor.id, e);
           }
           count++;
        }
        
        setVendorDeliveryData(newDeliveryData);
        setDetectingLocation(false);
      },
      (error) => {
        toast.error('Location access denied.');
        setDetectingLocation(false);
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
  };

  useEffect(() => {
    if (selectedCompareProduct) {
       handleDetectDelivery();
    }
  }, [selectedCompareProduct]);

  return (
    <div className="min-h-screen bg-neutral-50 pb-24 font-poppins">
      
      {/* Premium Hero Section */}
      <div className="relative bg-[#111111] py-16 md:py-24 px-4 overflow-hidden shadow-2xl">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute inset-0 bg-gradient-to-r from-[#cd1927]/40 to-transparent mix-blend-overlay"></div>
          <img src="https://images.unsplash.com/photo-1541888081-3091e6005720?auto=format&fit=crop&q=80&w=1600" className="w-full h-full object-cover grayscale" alt="texture" />
        </div>
        <div className="max-w-7xl mx-auto relative flex flex-col md:flex-row items-center justify-between z-10 gap-8">
          <div>
            <button onClick={() => router.back()} className="inline-flex items-center text-white/70 hover:text-white mb-6 uppercase tracking-widest text-xs font-bold transition-colors">
              <ChevronLeft className="w-4 h-4 mr-1" />
              Back to Catalog
            </button>
            <h1 className="text-4xl md:text-6xl font-black text-white tracking-tighter leading-tight mb-4">
              Explore <span className="text-[#cd1927] block md:inline">{categoryName}.</span>
            </h1>
            <p className="text-white/60 text-lg max-w-xl font-medium">
              Compare prices from top verified vendors to find the best deals on premium {categoryName.toLowerCase()} materials.
            </p>
          </div>
          <div className="hidden md:flex flex-col items-end text-white/50 font-bold uppercase tracking-widest text-sm space-y-1">
            {isLoading ? (
              <span className="w-24 h-4 bg-white/20 animate-pulse rounded"></span>
            ) : (
              <span>{products.length} Products Available</span>
            )}
            <div className="h-1 w-12 bg-[#cd1927] rounded mt-2"></div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-20 -mt-8">
        
        {/* Action Bar */}
        {!isLoading && products.length > 0 && (
          <div className="bg-white rounded-2xl shadow-xl border border-neutral-100 p-4 mb-8 flex flex-col sm:flex-row gap-4 items-center justify-between transition-all">
            
            <div className="relative w-full sm:w-96">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-neutral-400" />
              </div>
              <input
                type="text"
                placeholder="Search brands or sub-brands..."
                value={searchQuery}
                onChange={handleSearchChange}
                className="w-full pl-11 pr-4 py-3 bg-neutral-50/50 border border-neutral-200/50 rounded-xl text-neutral-900 font-medium placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#cd1927]/20 focus:border-[#cd1927]/50 transition-all shadow-inner"
              />
            </div>
            
            <div className="flex items-center bg-neutral-50 p-1 rounded-xl border border-neutral-200/50 w-full sm:w-auto justify-center sm:justify-start">
              <button
                onClick={() => setViewMode('grid')}
                className={`flex-1 sm:flex-none p-2.5 px-4 rounded-lg flex items-center justify-center transition-all ${viewMode === 'grid' ? 'bg-white text-[#cd1927] shadow-sm font-bold' : 'text-neutral-500 hover:text-neutral-900 hover:bg-neutral-200/50'}`}
                aria-label="Grid view"
              >
                <LayoutGrid className="w-4 h-4 mr-2" />
                <span className="text-xs uppercase tracking-widest">Grid</span>
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`flex-1 sm:flex-none p-2.5 px-4 rounded-lg flex items-center justify-center transition-all ${viewMode === 'list' ? 'bg-white text-[#cd1927] shadow-sm font-bold' : 'text-neutral-500 hover:text-neutral-900 hover:bg-neutral-200/50'}`}
                aria-label="List view"
              >
                <List className="w-4 h-4 mr-2" />
                <span className="text-xs uppercase tracking-widest">List</span>
              </button>
            </div>
          </div>
        )}

        {/* List Areas */}
        {isLoading ? (
          <div className="text-center py-24 bg-white rounded-[2rem] shadow-xl border border-neutral-100 mt-8">
            <div className="w-16 h-16 border-4 border-neutral-200 border-t-[#cd1927] rounded-full animate-spin mx-auto mb-4"></div>
            <h2 className="text-2xl font-black text-neutral-400">Loading products...</h2>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-24 bg-white rounded-[2rem] shadow-xl border border-neutral-100 mt-8">
            <TrendingUp className="w-16 h-16 text-neutral-200 mx-auto mb-4" />
            <h2 className="text-2xl font-black text-neutral-400">Products arriving soon</h2>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-24 bg-white rounded-[2rem] shadow-xl border border-neutral-100">
            <Search className="w-16 h-16 text-neutral-200 mx-auto mb-4" />
            <h2 className="text-2xl font-black text-neutral-400">No products found</h2>
            <p className="text-neutral-500 mt-2">Try adjusting your search query.</p>
            <button 
              onClick={() => setSearchQuery('')}
              className="mt-6 text-[#cd1927] font-bold hover:underline"
            >
              Clear Search
            </button>
          </div>
        ) : (
          <div className="space-y-12">
            {/* Products Grid/List */}
            <div className={viewMode === 'grid' 
              ? "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6" 
              : "flex flex-col gap-6"
            }>
              {paginatedProducts.map((product) => (
                <div key={product.id} className={`card-mmp group ${viewMode === 'list' ? 'flex flex-col sm:flex-row' : 'flex flex-col'}`}>
                  
                  {/* Image */}
                  <div className={`${viewMode === 'list' ? 'w-full sm:w-64 md:w-80 shrink-0 aspect-[4/3] sm:aspect-auto' : 'aspect-[4/3] w-full'} relative overflow-hidden bg-neutral-100`}>
                    <img src={product.image} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-in-out" alt={product.subbrand} />
                    
                    <div className="badge-mmp">
                      {categoryName}
                    </div>
                    <div className="absolute bottom-4 right-4 bg-[#cd1927]/95 backdrop-blur-sm text-white text-[10px] uppercase font-black tracking-widest px-3 py-1.5 rounded-lg shadow-lg flex items-center">
                      <span className="w-1.5 h-1.5 rounded-full bg-white mr-2 animate-pulse"></span>
                      {product.vendors} Vendors Found
                    </div>
                  </div>

                  {/* Content */}
                  <div className={`flex flex-col flex-grow ${viewMode === 'list' ? 'p-6 sm:p-8 justify-center' : 'p-6 md:p-8'}`}>
                    <h3 className="text-xl md:text-2xl font-black text-neutral-900 tracking-tight mb-2 group-hover:text-[#cd1927] transition-colors">{product.brand}</h3>
                    <p className={`text-neutral-500 font-medium mb-6 ${viewMode === 'grid' ? 'flex-grow' : 'max-w-lg'}`}>{product.subbrand}</p>
                    
                    <div className="w-full h-px bg-neutral-100 mb-6"></div>
                    
                    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                      <div>
                        <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block mb-2">Starting From</span>
                        <PriceDisplay price={product.startingPrice} size="lg" unit="unit" />
                      </div>
                      <button 
                        onClick={() => setSelectedCompareProduct(product)}
                        className={`btn-mmp-primary w-full lg:w-auto ${viewMode === 'list' ? 'sm:max-w-xs' : ''}`}
                      >
                        Compare Prices
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pb-8 mt-12">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="p-3 rounded-xl bg-white border border-neutral-200 text-neutral-500 hover:text-[#cd1927] hover:border-[#cd1927] disabled:opacity-50 disabled:hover:text-neutral-500 disabled:hover:border-neutral-200 disabled:cursor-not-allowed transition-all shadow-sm"
                  aria-label="Previous page"
                >
                  <ChevronLeft className="w-5 h-5 ml-[-2px]" />
                </button>
                
                <div className="flex items-center gap-1.5 sm:gap-2 bg-white p-1.5 sm:p-2 rounded-xl border border-neutral-200 shadow-sm overflow-x-auto max-w-[60vw]">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      onClick={() => handlePageChange(page)}
                      className={`min-w-[40px] h-10 px-2 rounded-lg font-bold text-sm flex items-center justify-center transition-all ${
                        currentPage === page 
                          ? 'bg-[#cd1927] text-white shadow-md' 
                          : 'text-neutral-600 hover:bg-neutral-100'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="p-3 rounded-xl bg-white border border-neutral-200 text-neutral-500 hover:text-[#cd1927] hover:border-[#cd1927] disabled:opacity-50 disabled:hover:text-neutral-500 disabled:hover:border-neutral-200 disabled:cursor-not-allowed transition-all shadow-sm"
                  aria-label="Next page"
                >
                  <ChevronRight className="w-5 h-5 mr-[-2px]" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Compare Modal */}
      {selectedCompareProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-md transition-opacity"
            onClick={() => setSelectedCompareProduct(null)}
          />
          <div className="relative bg-white rounded-[2rem] shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-neutral-100 bg-neutral-50/50">
              <h3 className="text-xl font-black text-neutral-900 tracking-tight">Compare Prices</h3>
              <button 
                onClick={() => setSelectedCompareProduct(null)}
                className="p-2 text-neutral-400 hover:text-[#cd1927] hover:bg-red-50 rounded-full transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            
            {/* Modal Content */}
            <div className="flex flex-col md:flex-row p-6 gap-6 border-b border-neutral-100 items-center md:items-start bg-white">
              <div className="w-32 h-32 shrink-0 rounded-2xl overflow-hidden bg-neutral-100">
                <img src={selectedCompareProduct.image} alt={selectedCompareProduct.brand} className="w-full h-full object-cover" />
              </div>
              <div>
                <div className="text-xs font-bold text-[#cd1927] uppercase tracking-widest mb-1">{categoryName}</div>
                <h4 className="text-2xl font-black text-neutral-900 tracking-tight mb-1">{selectedCompareProduct.brand}</h4>
                <p className="text-neutral-500 font-medium">{selectedCompareProduct.subbrand}</p>
              </div>
            </div>

            {/* Vendor List */}
            <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-neutral-50">
              <div className="flex justify-between items-center mb-4">
                 <h5 className="text-sm font-bold text-neutral-400 uppercase tracking-widest">Available from {selectedCompareProduct.vendors} Vendors</h5>
                 <button 
                    onClick={handleDetectDelivery}
                    disabled={detectingLocation}
                    className="text-[10px] font-black uppercase tracking-widest text-white bg-neutral-900 hover:bg-[#cd1927] px-3 py-1.5 rounded-lg transition-colors flex items-center gap-2"
                 >
                    {detectingLocation ? <Loader2 className="w-3 h-3 animate-spin"/> : <MapPin className="w-3 h-3"/>}
                    {userLocation ? 'Update Delivery' : 'Check Delivery Cost'}
                 </button>
              </div>
              <div className="space-y-4">
                {[...(selectedCompareProduct.vendorList || [])].sort((a, b) => {
                  const distA = vendorDeliveryData[a.id]?.distance_km ?? Infinity;
                  const distB = vendorDeliveryData[b.id]?.distance_km ?? Infinity;
                  return distA - distB;
                }).map((vendor, idx) => {
                  const price = vendor.price;
                  const displayUnit = `/${vendor.unit || 'unit'}`;
                  
                  return (
                    <div key={idx} className="bg-white p-4 rounded-2xl border border-neutral-200/60 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] hover:shadow-[0_8px_30px_-4px_rgba(0,0,0,0.1)] transition-all flex flex-col sm:flex-row items-center justify-between gap-4">
                      <div>
                        <h6 className="font-bold text-neutral-900 mb-1.5 capitalize">{vendor.name}</h6>
                        <div className="flex items-center text-xs text-neutral-500 font-medium">
                          <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400 mr-1" />
                          <span className="text-neutral-700 font-bold mr-1">{Number(vendor.rating).toFixed(1)}</span>
                          ({vendor.reviews} reviews)
                        </div>
                      </div>
                      
                      <div className="flex w-full sm:w-auto items-center justify-between sm:justify-end gap-6">
                        <div className="text-left sm:text-right">
                          <div className="text-[10px] text-neutral-400 uppercase tracking-widest font-bold mb-1">Price</div>
                          <PriceDisplay price={price} size="default" unit={vendor.unit || 'unit'} className="items-start sm:items-end" />
                          
                          {vendorDeliveryData[vendor.id] && (
                             <div className="mt-2 text-[10.5px] font-bold text-neutral-500 bg-neutral-50 border border-neutral-100 px-2.5 py-1.5 rounded-lg inline-flex items-center gap-1.5 text-left shadow-sm">
                                <MapPin className="w-3 h-3 text-[#cd1927]" />
                                <span>{vendorDeliveryData[vendor.id].distance_km} km away</span>
                             </div>
                          )}
                        </div>
                        <div className="flex gap-2 items-start mt-2 sm:mt-0">
                          <button 
                            onClick={() => {
                              const productToWishlist = {
                                ...selectedCompareProduct,
                                id: `${selectedCompareProduct.id}-${vendor.name}`,
                                name: `${selectedCompareProduct.brand} ${selectedCompareProduct.subbrand}`,
                                price,
                                vendor: vendor.name,
                                vendor_id: vendor.id
                              };
                              toggleWishlist(productToWishlist);
                              toast.info('Saved to wishlist');
                            }}
                            className={`p-3.5 rounded-xl border transition-all flex items-center justify-center shrink-0 w-12 h-12 ${
                              wishlist?.some(w => w.id === `${selectedCompareProduct.id}-${vendor.name}`)
                                ? 'bg-[#cd1927]/5 border-[#cd1927]/20 text-[#cd1927]'
                                : 'bg-white border-neutral-200 text-neutral-400 hover:border-[#cd1927]/20 hover:text-[#cd1927]'
                            }`}
                          >
                            <Heart className="w-5 h-5" fill={wishlist?.some(w => w.id === `${selectedCompareProduct.id}-${vendor.name}`) ? 'currentColor' : 'none'} />
                          </button>
                          <button 
                            onClick={() => {
                              addToCart({
                                ...selectedCompareProduct,
                                id: `${selectedCompareProduct.id}-${vendor.name}`,
                                name: `${selectedCompareProduct.brand} ${selectedCompareProduct.subbrand}`,
                                price,
                                vendor: vendor.name,
                                vendor_id: vendor.id
                              });
                            }}
                            className="bg-[#cd1927] hover:bg-[#a3141f] text-white p-3.5 rounded-xl shadow-lg transition-colors w-12 h-12 flex items-center justify-center shrink-0"
                          >
                            <ShoppingCart className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
