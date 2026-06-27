import React from 'react';
import Link from 'next/link';
import { MapPin, Phone, Mail, Facebook, Twitter, Instagram, Linkedin, Building2, ArrowUpRight } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-neutral-900 text-white pt-16 pb-12 overflow-hidden relative font-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-[#E2E8F0]">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Brand Identity */}
          <div className="space-y-6">
            <Link href="/" className="flex items-center group w-fit">
              <div className="transition-transform group-hover:scale-110">
                <img
                  src="/mmp_logo.png"
                  alt="MMP"
                  className="h-20 w-auto object-contain brightness-110"
                />
              </div>
            </Link>
            <p className="font-medium leading-relaxed text-lg opacity-80 max-w-xs">
              Crafting seamless property experiences for enthusiasts and investors across India. Where dream meets destiny.
            </p>
            <div className="flex items-center gap-4">
              {[
                { Icon: Facebook, url: 'https://www.facebook.com/MakeMyPropertyz' },
                { Icon: Twitter, url: 'https://twitter.com/MakeMyPropertyz' },
                { Icon: Instagram, url: 'https://www.instagram.com/makemypropertyz' },
                { Icon: Linkedin, url: 'https://www.linkedin.com/company/makemypropertyz/' }
              ].map(({ Icon, url }, i) => (
                <a key={i} href={url} target="_blank" rel="noopener noreferrer" className="w-11 h-11 rounded-lg bg-white/5 flex items-center justify-center text-neutral-400 hover:bg-primary hover:text-white transition-all duration-300">
                  <Icon className="w-5.5 h-5.5" />
                </a>
              ))}
            </div>
          </div>

          {/* Core Categories */}
          <div>
            <h3 className="text-sm font-black uppercase tracking-[0.3em] mb-8 text-primary/80">Estates</h3>
            <ul className="space-y-4">
              {[
                { name: 'Residential', path: '/properties?type=residential' },
                { name: 'Commercial', path: '/properties?type=commercial' },
                { name: 'Apartments', path: '/properties?subtype=apartment' },
                { name: 'Luxury Villas', path: '/properties?subtype=villa' },
                { name: 'Prime Plots', path: '/properties?subtype=plot' },
              ].map((item) => (
                <li key={item.name}>
                  <Link href={item.path} className="opacity-70 hover:opacity-100 hover:text-white transition-all text-base font-bold flex items-center group">
                    <span>{item.name}</span>
                    <ArrowUpRight className="w-4 h-4 ml-2 opacity-0 group-hover:opacity-100 transition-all group-hover:translate-x-0.5" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Hub */}
          <div>
            <h3 className="text-sm font-black uppercase tracking-[0.3em] mb-8 text-primary/80">Discover</h3>
            <ul className="space-y-4">
              {[
                { name: 'Company About', path: '/about' },
                { name: 'Help & Support', path: '/contact' },
                { name: 'Our Portfolios', path: '/properties' },
                { name: 'Investments', path: '/properties?featured=true' },
                { name: 'Expert Blogs', path: '/blogs' },
                { name: 'Privacy Policy', path: '#' },
              ].map((item) => (
                <li key={item.name}>
                  <Link href={item.path} className="opacity-70 hover:opacity-100 hover:text-white transition-all text-base font-bold flex items-center group">
                    <span>{item.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Presence */}
          <div>
            <h3 className="text-sm font-black uppercase tracking-[0.3em] mb-8 text-primary/80">Presence</h3>
            <ul className="space-y-5 text-base opacity-80">
              <li className="flex items-start space-x-3">
                <MapPin className="w-5 h-5 text-primary/80 mt-1 flex-shrink-0" />
                <div className="flex flex-col space-y-2">
                  <span className="font-bold text-xs opacity-70 uppercase tracking-wider">Corporate Office:</span>
                  <span className="font-bold">2nd floor, No 702, Nagarabhavi 2nd Stage, 11th Block, Marilingappa Extension, Naagarabhaavi, Bengaluru, Karnataka 560072</span>
                  <span className="font-bold text-xs opacity-70 uppercase tracking-wider pt-2">Branch Office:</span>
                  <span className="font-bold">7, Jnanabharathi BDA Layout, Jnana Ganga Nagar, Bengaluru, Karnataka 560056</span>
                </div>
              </li>
              <li className="flex items-center space-x-3">
                <Phone className="w-5 h-5 text-primary/80 flex-shrink-0" />
                <span className="font-bold">8551 07 8551</span>
              </li>
              <li className="flex items-center space-x-3">
                <Mail className="w-5 h-5 text-primary/80 flex-shrink-0" />
                <span className="font-bold">contact@makemypropertyz.com</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Branding Footer Bar */}
        <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4 opacity-40">
          <p className="text-[9px] font-bold uppercase tracking-[0.25em]">
            © {new Date().getFullYear()} Make My Propertyz · Excellence in Real Estate
          </p>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]"></div>
            <span className="text-[9px] font-bold uppercase tracking-widest">Formonex Solutions Pvt Limited</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

