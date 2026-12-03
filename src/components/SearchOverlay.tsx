import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Search, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { resolveAssetUrl } from '../constants/assets';

export const SearchOverlay: React.FC = () => {
  const { searchOpen, setSearchOpen, products, navigate } = useStore();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => inputRef.current?.focus(), 60);
    } else {
      setQuery('');
    }
  }, [searchOpen]);

  const trimmed = query.trim().toLowerCase();
  const matches = trimmed
    ? products.filter(
        (p) =>
          p.name.toLowerCase().includes(trimmed) ||
          p.malayalamScript.toLowerCase().includes(trimmed) ||
          p.collectionName.toLowerCase().includes(trimmed) ||
          p.subtitle.toLowerCase().includes(trimmed) ||
          `${p.gsm} gsm`.includes(trimmed)
      )
    : products.slice(0, 4);

  return (
    <AnimatePresence>
      {searchOpen && (
        <div className="fixed inset-0 z-50 flex flex-col">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-[#1F0E06]/55 backdrop-blur-xs"
            onClick={() => setSearchOpen(false)}
          />
          <motion.div
            initial={{ y: -24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -24, opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="relative bg-[#FFFFFF] border-b border-[#1F0E06]/15 shadow-xl w-full"
          >
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-3 border-b-2 border-[#1F0E06] pb-3">
            <Search className="w-5 h-5 text-[#1F0E06]/60 shrink-0" />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tees, Malayalam phrases (വൈബ്, സീൻ ഇല്ല, ചായ കട)..."
              className="flex-1 text-base sm:text-lg text-[#1F0E06] placeholder:text-[#1F0E06]/40 focus:outline-none bg-transparent"
            />
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label="Close search"
              className="p-2 text-[#1F0E06] hover:bg-[#E8DCCB]/40"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Quick Suggestions */}
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[#1F0E06]/70">
            <span className="font-semibold text-[#1F0E06]">Popular:</span>
            {['Scene Illa', 'Chaya Kada', 'Name Tee', 'Njan / Nee', '240 GSM'].map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => setQuery(term)}
                className="px-2.5 py-1 border border-[#1F0E06]/15 hover:border-[#1F0E06] hover:bg-[#E8DCCB]/30 transition-colors"
              >
                {term}
              </button>
            ))}
          </div>

          {/* Results */}
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-h-[55vh] overflow-y-auto pb-2">
            {matches.length === 0 ? (
              <p className="col-span-full py-8 text-center text-sm text-[#1F0E06]/60">
                No pieces found for "{query}". Try searching "Mood", "Retro", or "Name".
              </p>
            ) : (
              matches.slice(0, 8).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setSearchOpen(false);
                    navigate(`/product/${p.slug}`);
                  }}
                  className="text-left flex items-center gap-3 p-2.5 border border-[#1F0E06]/10 hover:border-[#1F0E06] transition-colors bg-[#FAF7F2]"
                >
                  <div className="w-16 h-16 shrink-0 border border-[#1F0E06]/10 overflow-hidden bg-[#F3EFE8]">
                    <img
                      src={resolveAssetUrl(p.photoUrl)}
                      alt={p.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-sm font-bold text-[#1F0E06] truncate">{p.name}</p>
                    <p className="font-malayalam text-xs text-[#1F0E06]/65 truncate">
                      {p.malayalamScript}
                    </p>
                    <p className="font-mono-num text-xs font-bold text-[#1F0E06] mt-1">
                      ₹{p.price.toLocaleString('en-IN')}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-[#1F0E06]/10 flex justify-end">
            <button
              type="button"
              onClick={() => {
                setSearchOpen(false);
                navigate(query.trim() ? `/shop?search=${encodeURIComponent(query.trim())}` : '/shop');
              }}
              className="text-xs font-bold text-[#1F0E06] inline-flex items-center gap-1.5 hover:underline"
            >
              Browse All Products <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
