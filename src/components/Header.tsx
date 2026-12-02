import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { INSTAGRAM_URL, InstagramIcon, WHATSAPP_URL, WhatsAppIcon } from './BrandIcons';

const NAV_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'Shop', path: '/shop' },
  { label: 'Collections', path: '/collections' },
  { label: 'New Arrivals', path: '/new-arrivals' },
  { label: 'Student Offers', path: '/student-offers' },
  { label: 'About Us', path: '/about' },
  { label: 'Contact', path: '/contact' },
];

export const Header: React.FC = () => {
  const {
    currentPath,
    navigate,
    cartCount,
    setCartDrawerOpen,
    wishlist,
    setSearchOpen,
    user,
  } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (path: string) => {
    navigate(path);
    setMobileOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-[#FFFFFF]/95 backdrop-blur-md border-b border-[#1F0E06]/10">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-6">
          {/* Brand Wordmark */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 text-[#1F0E06] hover:bg-[#E8DCCB]/40 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
            >
              <Menu className="w-5 h-5" />
            </button>
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                handleNav('/');
              }}
              className="flex items-baseline gap-2 whitespace-nowrap shrink-0"
            >
              <span className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-[#1F0E06]">
                TR1ILD
              </span>
              <span className="text-[11px] sm:text-xs font-bold tracking-wide text-[#1F0E06]/70 border-l border-[#1F0E06]/25 pl-2">
                Trill D
              </span>
            </a>
          </div>

          {/* Primary Single-Line Navigation */}
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-5 xl:gap-6">
            {NAV_LINKS.map((item) => {
              const active =
                item.path === '/'
                  ? currentPath === '/'
                  : currentPath.startsWith(item.path);
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav(item.path);
                  }}
                  className={`relative text-sm font-medium whitespace-nowrap shrink-0 py-1 transition-colors duration-150 ${
                    active ? 'text-[#1F0E06]' : 'text-[#1F0E06]/70 hover:text-[#1F0E06]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <motion.span
                      layoutId="header-nav-underline"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-x-0 bottom-0 h-0.5 bg-[#1F0E06]"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Right Functional Actions */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp Trill D on 9995213481"
              title="WhatsApp +91 99952 13481"
              className="p-2.5 text-[#1F0E06] hover:bg-[#E8DCCB]/50 transition-colors min-h-[42px] min-w-[42px] flex items-center justify-center"
            >
              <WhatsAppIcon className="w-[18px] h-[18px] text-[#1F0E06]" />
            </a>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search products"
              className="p-2.5 text-[#1F0E06] hover:bg-[#E8DCCB]/50 transition-colors min-h-[42px] min-w-[42px] flex items-center justify-center"
            >
              <Search className="w-[18px] h-[18px]" />
            </button>

            <a
              href="/account"
              onClick={(e) => {
                e.preventDefault();
                handleNav('/account');
              }}
              aria-label={user ? `Account: ${user.name}` : 'Account'}
              className="p-2.5 text-[#1F0E06] hover:bg-[#E8DCCB]/50 transition-colors min-h-[42px] min-w-[42px] flex items-center justify-center gap-1.5"
            >
              <User className="w-[18px] h-[18px]" />
              {user && (
                <span className="hidden xl:inline text-xs font-semibold whitespace-nowrap max-w-[90px] truncate">
                  {user.name.split(' ')[0]}
                </span>
              )}
            </a>

            <a
              href="/account?tab=wishlist"
              onClick={(e) => {
                e.preventDefault();
                handleNav('/account?tab=wishlist');
              }}
              aria-label={`Wishlist (${wishlist.length})`}
              className="relative p-2.5 text-[#1F0E06] hover:bg-[#E8DCCB]/50 transition-colors min-h-[42px] min-w-[42px] flex items-center justify-center"
            >
              <Heart className="w-[18px] h-[18px]" />
              {wishlist.length > 0 && (
                <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-[#1F0E06] text-[#C6E385] text-[10px] font-mono-num font-bold flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </a>

            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              aria-label={`Shopping bag (${cartCount})`}
              className="ml-1 px-3 py-2 bg-[#1F0E06] text-[#FFFFFF] hover:bg-[#331B0E] transition-colors flex items-center gap-2 text-xs font-semibold whitespace-nowrap shrink-0 min-h-[40px]"
            >
              <ShoppingBag className="w-4 h-4 text-[#C6E385]" />
              <span className="hidden sm:inline">Bag</span>
              <span className="font-mono-num text-[#C6E385]">{cartCount}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="fixed inset-0 bg-[#1F0E06]/50 backdrop-blur-xs"
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              className="relative w-80 max-w-[85vw] bg-[#FFFFFF] h-full flex flex-col justify-between p-6 shadow-2xl border-r border-[#1F0E06]/10 overflow-y-auto"
            >
            <div>
              <div className="flex items-center justify-between pb-5 border-b border-[#1F0E06]/10">
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-2xl font-extrabold tracking-tight text-[#1F0E06]">
                    TR1ILD
                  </span>
                  <span className="text-xs font-bold text-[#1F0E06]/65">Trill D</span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-2 text-[#1F0E06] min-h-[44px] min-w-[44px] flex items-center justify-center"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="mt-6 flex flex-col gap-1">
                {NAV_LINKS.map((item) => (
                  <a
                    key={item.path}
                    href={item.path}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNav(item.path);
                    }}
                    className={`py-3 px-2 text-base font-semibold border-b border-[#1F0E06]/5 transition-colors ${
                      currentPath === item.path ? 'text-[#1F0E06] bg-[#E8DCCB]/40' : 'text-[#1F0E06]/80'
                    }`}
                  >
                    {item.label}
                  </a>
                ))}
                <a
                  href="/track-order"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav('/track-order');
                  }}
                  className="py-3 px-2 text-base font-semibold text-[#1F0E06]/80 border-b border-[#1F0E06]/5"
                >
                  Track Order
                </a>
                <a
                  href="/admin"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav('/admin');
                  }}
                  className="py-3 px-2 text-sm font-medium text-[#1F0E06]/60"
                >
                  Admin Console
                </a>
              </nav>
            </div>

            <div className="pt-4 border-t border-[#1F0E06]/10 space-y-3">
              <div className="flex items-center justify-between gap-2 text-xs text-[#1F0E06]/80">
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold hover:underline"
                >
                  <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
                  <span>9995213481</span>
                </a>
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold hover:underline"
                >
                  <InstagramIcon className="w-4 h-4" />
                  <span>@tr1ld.shop.online</span>
                </a>
              </div>
              <button
                type="button"
                onClick={() => handleNav('/student-verification')}
                className="w-full py-3 px-4 bg-[#C6E385] text-[#1F0E06] text-xs font-bold tracking-wide text-center"
              >
                Verify Student ID · Up to 30% Off
              </button>
              <p className="text-xs text-[#1F0E06]/60 text-center">
                Malayalam Culture Meets Modern Streetwear
              </p>
            </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
