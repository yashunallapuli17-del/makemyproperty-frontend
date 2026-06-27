'use client';

import React from 'react';
import { Home, ShoppingCart, Heart, User } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCart } from './CartContext';

const MobileBottomNav = () => {
  const pathname = usePathname();
  const { cart, wishlist } = useCart() || { cart: [], wishlist: [] };
  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const wishlistCount = wishlist ? wishlist.length : 0;

  const navItems = [
    { label: 'Home', icon: Home, path: '/' },
    { label: 'Cart', icon: ShoppingCart, path: '/cart', badge: cartCount },
    { label: 'Wishlist', icon: Heart, path: '/wishlist', badge: wishlistCount, fillWhenActive: true },
    { label: 'Profile', icon: User, path: '/profile' },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-6 py-4 flex items-center justify-between z-50">
      {navItems.map((item) => {
        const isActive = pathname === item.path;
        const IconComp = item.icon;
        return (
          <Link
            key={item.label}
            href={item.path}
            className="flex flex-col items-center gap-1 group relative"
          >
            <div
              className={`p-2 rounded-full transition-all ${
                isActive ? 'bg-red-50 text-[#cd1927]' : 'text-gray-400 group-hover:bg-red-50/50'
              }`}
            >
              <IconComp
                size={24}
                fill={item.fillWhenActive && (isActive || wishlistCount > 0) ? '#cd1927' : 'none'}
                stroke={isActive || (item.fillWhenActive && wishlistCount > 0) ? '#cd1927' : 'currentColor'}
              />
              {item.badge > 0 && (
                <span className="absolute top-1 right-1 bg-[#cd1927] text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full font-bold shadow-sm">
                  {item.badge}
                </span>
              )}
            </div>
            <span
              className={`text-[10px] font-bold tracking-tight ${
                isActive ? 'text-[#cd1927]' : 'text-gray-400'
              }`}
            >
              {item.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
};

export default MobileBottomNav;


