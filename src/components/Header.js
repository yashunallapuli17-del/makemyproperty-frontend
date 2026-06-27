"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from './AuthContext';
import { useCart } from './CartContext';
import { 
  Menu, X, User, LogOut, Settings, Search, MapPin, Building2, 
  Phone, LayoutGrid, ShoppingCart, ChevronRight, Heart, Package
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Header = () => {
  const { user, isAdmin, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const pathname = usePathname();
  const router = useRouter();
  
  const { cart, wishlist } = useCart() || { cart: [], wishlist: [] };
  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const wishlistCount = wishlist ? wishlist.length : 0;

  const [categories, setCategories] = useState([]);
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        // Using internal proxy for consistency
        const response = await fetch('/api/proxy/categories');
        if (response.ok) {
          const data = await response.json();
          const mappedCategories = data.map(cat => ({
            name: cat.name,
            path: `/category/${cat.name.toLowerCase()}`
          }));
          setCategories(mappedCategories);
        }
      } catch (error) {
        console.error('Error fetching categories for header:', error);
      }
    };
    fetchCategories();
  }, []);



  const isActive = (path) => pathname === path;
  const isAuthPage = ['/login', '/register'].includes(pathname);

  useEffect(() => {
    setShowUserMenu(false);
    setIsMenuOpen(false);
  }, [pathname]);

  if (isAuthPage) {
    return null;
  }

  return (
    <>
      <header className="sticky top-0 z-50 font-heading">
        {/* Layer 1: Top Bar (Red & White Theme) */}
        <div className="w-full bg-[#cd1927] text-white relative z-[60]">
          
          <div className="w-full h-[85px] md:h-[110px] flex items-stretch justify-between relative z-10">
            {/* Logo Wrapper */}
            <div className="relative h-full flex-shrink-0 flex items-center pr-4 md:pr-6 pl-2 md:pl-4">
              {/* Slanted white background guaranteed strictly to match header height */}
              <div 
                className="absolute inset-y-0 right-0 w-[100vw] bg-white z-0"
                style={{ clipPath: 'polygon(0 0, 100% 0, calc(100% - 30px) 100%, 0% 100%)' }}
              ></div>
              
              <Link href="/" className="relative z-10 group pl-0 sm:pl-1">
                <div className="transition-transform group-hover:scale-[1.02]">
                    <img
                      src="/mmp_logo.png"
                      alt="Make My Propertyz"
                      className="h-[75px] md:h-[105px] w-auto object-left object-contain py-1"
                    />
                </div>
              </Link>
            </div>

            {!isAuthPage && (
            <>


            {/* Actions */}
            <div className="flex items-center space-x-4 md:space-x-8 pr-4 md:pr-6 text-base font-bold tracking-tight uppercase">
              <Link href="/categories" className="flex flex-col items-center hover:text-white/80 transition-all hover:-translate-y-0.5">
                <LayoutGrid className="h-6 w-6 mb-1" strokeWidth={1.8} />
                <span className="hidden sm:block text-xs opacity-90">Categories</span>
              </Link>
              <Link href="/contact" className="flex flex-col items-center hover:text-white/80 transition-all hover:-translate-y-0.5">
                <Phone className="h-6 w-6 mb-1" strokeWidth={1.8} />
                <span className="hidden sm:block text-xs opacity-90">Contact</span>
              </Link>

              {user && (
                <>
                  <Link href="/wishlist" className="flex flex-col items-center hover:text-white/80 transition-all hover:-translate-y-0.5 relative">
                    <div className="relative">
                      <Heart className="h-6 w-6 mb-1" strokeWidth={1.8} fill={wishlistCount > 0 ? 'white' : 'none'} />
                      {wishlistCount > 0 && (
                        <span className="absolute -top-1 -right-2 bg-neutral-900 border border-[#cd1927] text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full font-bold shadow-sm">
                          {wishlistCount}
                        </span>
                      )}
                    </div>
                    <span className="hidden sm:block text-xs opacity-90">Wishlist</span>
                  </Link>
                  <Link href="/cart" className="flex flex-col items-center hover:text-white/80 transition-all hover:-translate-y-0.5 relative">
                    <div className="relative">
                      <ShoppingCart className="h-6 w-6 mb-1" strokeWidth={1.8} />
                      {cartCount > 0 && (
                        <span className="absolute -top-1 -right-2 bg-neutral-900 border border-[#cd1927] text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full font-bold shadow-sm">
                          {cartCount}
                        </span>
                      )}
                    </div>
                    <span className="hidden sm:block text-xs opacity-90">Cart</span>
                  </Link>
                </>
              )}

              {user ? (
                <div className="relative">
                  <button
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex flex-col items-center hover:text-white/80 transition-opacity"
                  >
                    <User className="h-6 w-6 mb-1" strokeWidth={1.8} />
                    <span className="hidden sm:block truncate max-w-[60px] text-xs opacity-90">{user.name.split(' ')[0]}</span>
                  </button>

                  {showUserMenu && (
                    <div className="absolute right-0 mt-2 w-52 bg-white rounded-2xl shadow-xl border border-neutral-200 py-3 z-[100] text-neutral-800 animate-fadeInUp">
                      <div className="px-4 py-2 border-b border-neutral-100 mb-2">
                        <p className="text-[10px] font-black uppercase tracking-widest text-neutral-400">Account</p>
                        <p className="text-sm font-black truncate">{user.name}</p>
                      </div>
                      
                      <Link
                        href="/profile"
                        className="flex items-center w-full text-left px-4 py-2.5 hover:bg-neutral-50 text-[11px] font-black uppercase tracking-widest transition-colors"
                      >
                        <User className="w-4 h-4 mr-3 text-neutral-400" />
                        MY PROFILE
                      </Link>

                      <Link
                        href="/orders"
                        className="flex items-center w-full text-left px-4 py-2.5 hover:bg-neutral-50 text-[11px] font-black uppercase tracking-widest transition-colors"
                      >
                        <Package className="w-4 h-4 mr-3 text-neutral-400" />
                        MY ORDERS
                      </Link>

                      <Link
                        href="/wishlist"
                        className="flex items-center w-full text-left px-4 py-2.5 hover:bg-neutral-50 text-[11px] font-black uppercase tracking-widest transition-colors"
                      >
                        <Heart className="w-4 h-4 mr-3 text-neutral-400" />
                        MY WISHLIST
                        {wishlistCount > 0 && (
                          <span className="ml-auto bg-[#cd1927] text-white text-[10px] font-black px-1.5 py-0.5 rounded-full">
                            {wishlistCount}
                          </span>
                        )}
                      </Link>

                      <Link
                        href="/cart"
                        className="flex items-center w-full text-left px-4 py-2.5 hover:bg-neutral-50 text-[11px] font-black uppercase tracking-widest transition-colors"
                      >
                        <ShoppingCart className="w-4 h-4 mr-3 text-neutral-400" />
                        MY CART
                      </Link>

                      {isAdmin && (
                        <div className="mt-2 pt-2 border-t border-neutral-100 px-2">
                          <Link
                            href="/admin"
                            className="flex items-center w-full text-left px-3 py-2 bg-neutral-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-[#cd1927] transition-all"
                          >
                            <Settings className="w-3.5 h-3.5 mr-2" />
                            Admin Console
                          </Link>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          logout();
                          setShowUserMenu(false);
                        }}
                        className="flex items-center w-full px-4 py-2.5 mt-2 hover:bg-red-50 text-red-600 text-xs font-bold transition-colors border-t border-neutral-50"
                      >
                        <LogOut className="w-4 h-4 mr-3" />
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link href="/login" className="flex flex-col items-center hover:text-white/80 transition-all hover:-translate-y-0.5">
                  <User className="h-6 w-6 mb-1" strokeWidth={1.8} />
                  <span className="hidden sm:block text-xs opacity-90">Sign In</span>
                </Link>
              )}

              {/* Mobile Menu Trigger */}
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="md:hidden flex flex-col items-center hover:text-white/80"
              >
                {isMenuOpen ? <X className="h-6 w-6" stroke="#FFFFFF" /> : <Menu className="h-6 w-6" stroke="#FFFFFF" />}
                <span className="hidden sm:block text-xs opacity-90">Menu</span>
              </button>
            </div>
            </>
            )}
          </div>
        </div>





        {/* Mobile Menu Overlay */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden bg-white border-t border-neutral-200 shadow-2xl overflow-hidden"
            >
              <div className="px-4 py-6 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  {categories.map((cat) => (
                    <Link
                      key={cat.name}
                      href={cat.path}
                      onClick={() => setIsMenuOpen(false)}
                      className="flex items-center justify-center p-3 bg-neutral-50 rounded-lg text-xs font-bold text-neutral-700 active:bg-neutral-100"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
                <hr className="border-neutral-100" />
                <div className="flex flex-col space-y-2">
                  <Link href="/about" onClick={() => setIsMenuOpen(false)} className="py-2 text-sm font-bold text-neutral-600">Company About</Link>
                  <Link href="/contact" onClick={() => setIsMenuOpen(false)} className="py-2 text-sm font-bold text-neutral-600">Contact Support</Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
};

export default Header;

