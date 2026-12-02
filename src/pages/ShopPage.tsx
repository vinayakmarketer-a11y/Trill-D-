import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { SlidersHorizontal, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import { COLOR_META } from '../constants/colors';
import { TRENDING_THICKNESS_TIERS } from '../constants/fabric';
import type { CollectionSlug, ProductColor, ProductFit, ProductSize } from '../types';

interface ShopPageProps {
  mode?: 'all' | 'new' | 'best' | 'collection';
  collectionSlug?: CollectionSlug;
}

export const ShopPage: React.FC<ShopPageProps> = ({ mode = 'all', collectionSlug }) => {
  const { products, collections, navigate, currentPath } = useStore();
  const initialParams = new URLSearchParams(window.location.search);
  const initialQuery = initialParams.get('search') || '';
  const initialGsm = initialParams.get('gsm') || 'all';

  const [selectedCollection, setSelectedCollection] = useState<string>(collectionSlug || 'all');
  const [selectedColor, setSelectedColor] = useState<string>('all');
  const [selectedSize, setSelectedSize] = useState<string>('all');
  const [selectedFit, setSelectedFit] = useState<string>('all');
  const [selectedGsm, setSelectedGsm] = useState<string>(initialGsm);
  const [maxPrice, setMaxPrice] = useState<number>(499);
  const [sortBy, setSortBy] = useState<'popular' | 'newest' | 'price-asc' | 'price-desc'>('popular');
  const [searchQuery, setSearchQuery] = useState<string>(initialQuery);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    const queryStr = currentPath.includes('?') ? currentPath.split('?')[1] : window.location.search.slice(1);
    const params = new URLSearchParams(queryStr);
    const gsmParam = params.get('gsm');
    const searchParam = params.get('search');
    setSelectedGsm(gsmParam || 'all');
    if (searchParam !== null) setSearchQuery(searchParam);
  }, [currentPath]);

  const activeCollection =
    collectionSlug && mode === 'collection'
      ? collections.find((c) => c.slug === collectionSlug)
      : collections.find((c) => c.slug === selectedCollection);

  const filtered = useMemo(() => {
    let list = [...products];
    if (mode === 'new') list = list.filter((p) => p.isNewArrival);
    if (mode === 'best') list = list.filter((p) => p.isBestSeller);
    const activeCol = mode === 'collection' && collectionSlug ? collectionSlug : selectedCollection;
    if (activeCol && activeCol !== 'all') {
      list = list.filter((p) => p.collectionSlug === activeCol);
    }
    if (selectedColor !== 'all') {
      list = list.filter((p) => p.colors.includes(selectedColor as ProductColor));
    }
    if (selectedSize !== 'all') {
      list = list.filter((p) => p.sizes.includes(selectedSize as ProductSize));
    }
    if (selectedFit !== 'all') {
      list = list.filter((p) => p.fits.includes(selectedFit as ProductFit));
    }
    if (selectedGsm !== 'all') {
      list = list.filter((p) => p.gsm === Number(selectedGsm));
    }
    list = list.filter((p) => p.price <= maxPrice);
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.malayalamScript.toLowerCase().includes(q) ||
          p.collectionName.toLowerCase().includes(q) ||
          p.subtitle.toLowerCase().includes(q) ||
          `${p.gsm} gsm`.includes(q)
      );
    }

    if (sortBy === 'price-asc') list.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price-desc') list.sort((a, b) => b.price - a.price);
    else if (sortBy === 'newest')
      list.sort((a, b) => Number(b.isNewArrival) - Number(a.isNewArrival) || b.id - a.id);
    else list.sort((a, b) => Number(b.isBestSeller) - Number(a.isBestSeller) || b.rating - a.rating);

    return list;
  }, [
    products,
    mode,
    collectionSlug,
    selectedCollection,
    selectedColor,
    selectedSize,
    selectedFit,
    selectedGsm,
    maxPrice,
    searchQuery,
    sortBy,
  ]);

  const clearFilters = () => {
    setSelectedCollection(collectionSlug || 'all');
    setSelectedColor('all');
    setSelectedSize('all');
    setSelectedFit('all');
    setSelectedGsm('all');
    setMaxPrice(499);
    setSearchQuery('');
  };

  const pageTitle =
    mode === 'new'
      ? 'New Arrivals'
      : mode === 'best'
      ? 'Best Sellers'
      : activeCollection
      ? activeCollection.name
      : 'Shop All Streetwear';

  const pageSubtitle =
    activeCollection?.description ||
    'Heavyweight 180–240 GSM Malayalam streetwear silhouettes crafted in small batches.';

  const FilterPanel = (
    <div className="space-y-6">
      {mode !== 'collection' && (
        <div>
          <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[#1F0E06]/60 mb-3">
            Collection
          </h3>
          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedCollection('all')}
              className={`text-left px-3 py-2 text-sm font-medium transition-colors ${
                selectedCollection === 'all'
                  ? 'bg-[#1F0E06] text-[#C6E385]'
                  : 'text-[#1F0E06]/80 hover:bg-[#E8DCCB]/40'
              }`}
            >
              All Collections
            </button>
            {collections.map((c) => (
              <button
                key={c.slug}
                type="button"
                onClick={() => setSelectedCollection(c.slug)}
                className={`text-left px-3 py-2 text-sm font-medium transition-colors ${
                  selectedCollection === c.slug
                    ? 'bg-[#1F0E06] text-[#C6E385]'
                    : 'text-[#1F0E06]/80 hover:bg-[#E8DCCB]/40'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[#1F0E06]/60 mb-3">
          Size
        </h3>
        <div className="flex flex-wrap gap-2">
          {(['all', 'S', 'M', 'L', 'XL', 'XXL'] as const).map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => setSelectedSize(sz)}
              className={`px-3 py-1.5 text-xs font-mono-num font-bold border transition-colors ${
                selectedSize === sz
                  ? 'bg-[#1F0E06] text-[#C6E385] border-[#1F0E06]'
                  : 'bg-[#FFFFFF] text-[#1F0E06] border-[#1F0E06]/20 hover:border-[#1F0E06]'
              }`}
            >
              {sz === 'all' ? 'All' : sz}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[#1F0E06]/60 mb-3">
          Color · നിറം
        </h3>
        <div className="flex flex-wrap gap-2">
          {(['all', 'Black', 'White', 'Beige', 'Sage Green'] as const).map((c) => {
            const meta = c === 'all' ? null : COLOR_META[c];
            return (
              <button
                key={c}
                type="button"
                onClick={() => setSelectedColor(c)}
                className={`px-3 py-1.5 text-xs font-semibold border transition-colors inline-flex items-center gap-1.5 ${
                  selectedColor === c
                    ? 'bg-[#1F0E06] text-[#C6E385] border-[#1F0E06]'
                    : 'bg-[#FFFFFF] text-[#1F0E06] border-[#1F0E06]/20 hover:border-[#1F0E06]'
                }`}
              >
                {meta && (
                  <span
                    className="w-3 h-3 border border-[#1F0E06]/25 shrink-0"
                    style={{ backgroundColor: meta.hex }}
                  />
                )}
                {meta ? (
                  <span>
                    <span className="font-malayalam">{meta.ml}</span> · {c}
                  </span>
                ) : (
                  'All Colors'
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[#1F0E06]/60 mb-3">
          Fit
        </h3>
        <div className="flex flex-wrap gap-2">
          {(['all', 'Oversized', 'Regular'] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setSelectedFit(f)}
              className={`px-3 py-1.5 text-xs font-semibold border transition-colors ${
                selectedFit === f
                  ? 'bg-[#1F0E06] text-[#C6E385] border-[#1F0E06]'
                  : 'bg-[#FFFFFF] text-[#1F0E06] border-[#1F0E06]/20 hover:border-[#1F0E06]'
              }`}
            >
              {f === 'all' ? 'All Fits' : f}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[#1F0E06]/60 mb-3">
          Cloth Thickness · <span className="font-malayalam normal-case">തുണിയുടെ കട്ടി</span>
        </h3>
        <div className="flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedGsm('all')}
            className={`text-left px-3 py-2 text-xs font-bold border transition-colors ${
              selectedGsm === 'all'
                ? 'bg-[#1F0E06] text-[#C6E385] border-[#1F0E06]'
                : 'bg-[#FFFFFF] text-[#1F0E06] border-[#1F0E06]/20 hover:border-[#1F0E06]'
            }`}
          >
            All GSM Weights (180–240 GSM)
          </button>
          {TRENDING_THICKNESS_TIERS.map((tier) => {
            const active = selectedGsm === String(tier.gsm);
            return (
              <button
                key={tier.gsm}
                type="button"
                onClick={() => setSelectedGsm(String(tier.gsm))}
                className={`text-left px-3 py-2 text-xs border transition-colors flex items-center justify-between gap-2 ${
                  active
                    ? 'bg-[#1F0E06] text-[#C6E385] border-[#1F0E06]'
                    : 'bg-[#FFFFFF] text-[#1F0E06] border-[#1F0E06]/20 hover:border-[#1F0E06]'
                }`}
              >
                <span className="min-w-0">
                  <span className="font-mono-num font-bold">{tier.gsm} GSM</span>
                  <span className="block text-[11px] opacity-80 truncate">
                    {tier.tierLabel.replace(/^\d+\s*GSM\s*·\s*/, '')}
                  </span>
                </span>
                <span className="inline-flex items-end gap-0.5 shrink-0">
                  {[1, 2, 3, 4].map((bar) => (
                    <span
                      key={bar}
                      className={`w-1 ${
                        bar === 1 ? 'h-1.5' : bar === 2 ? 'h-2' : bar === 3 ? 'h-2.5' : 'h-3'
                      } ${
                        bar <= tier.level
                          ? active
                            ? 'bg-[#C6E385]'
                            : 'bg-[#1F0E06]'
                          : active
                          ? 'bg-[#C6E385]/25'
                          : 'bg-[#1F0E06]/20'
                      }`}
                    />
                  ))}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[#1F0E06]/60">
            Price Tier
          </h3>
          <span className="font-mono-num text-xs font-bold text-[#1F0E06]">
            Up to ₹{maxPrice.toLocaleString('en-IN')}
          </span>
        </div>
        <div className="flex gap-2 mb-3">
          {[399, 499].map((tier) => (
            <button
              key={tier}
              type="button"
              onClick={() => setMaxPrice(tier)}
              className={`flex-1 py-1.5 text-xs font-mono-num font-bold border transition-colors ${
                maxPrice === tier
                  ? 'bg-[#1F0E06] text-[#C6E385] border-[#1F0E06]'
                  : 'bg-[#FFFFFF] text-[#1F0E06] border-[#1F0E06]/20 hover:border-[#1F0E06]'
              }`}
            >
              {tier === 399 ? '₹399 Only' : '₹399 & ₹499'}
            </button>
          ))}
        </div>
        <input
          type="range"
          min={399}
          max={499}
          step={100}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-[#1F0E06]"
        />
      </div>

      <button
        type="button"
        onClick={clearFilters}
        className="w-full py-2.5 border border-[#1F0E06]/20 text-xs font-bold text-[#1F0E06] hover:bg-[#E8DCCB]/40"
      >
        Reset Filters
      </button>
    </div>
  );

  return (
    <div className="bg-[#FFFFFF] min-h-[75vh]">
      {/* Header Banner */}
      <div className="bg-[#FAF7F2] border-b border-[#1F0E06]/10">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="text-xs text-[#1F0E06]/60 flex items-center gap-2">
              <button type="button" onClick={() => navigate('/')} className="hover:underline">
                Home
              </button>
              <span>/</span>
              <span>{pageTitle}</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1F0E06]">
              {pageTitle}
            </h1>
            <p className="text-sm sm:text-base text-[#1F0E06]/75">{pageSubtitle}</p>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by keyword or Malayalam..."
              className="px-3.5 py-2.5 bg-[#FFFFFF] border border-[#1F0E06]/20 text-sm text-[#1F0E06] min-w-[220px] focus:outline-none focus:border-[#1F0E06]"
            />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-[#1F0E06]/10">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden inline-flex items-center gap-2 px-4 py-2 border border-[#1F0E06]/25 text-xs font-bold text-[#1F0E06]"
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filters
            </button>
            <p className="text-sm text-[#1F0E06]/70">
              Showing <span className="font-mono-num font-bold text-[#1F0E06]">{filtered.length}</span>{' '}
              styles
            </p>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="sort-select" className="text-xs font-semibold text-[#1F0E06]/65">
              Sort by:
            </label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="border border-[#1F0E06]/20 bg-[#FFFFFF] px-3 py-2 text-xs font-bold text-[#1F0E06] focus:outline-none focus:border-[#1F0E06]"
            >
              <option value="popular">Popularity</option>
              <option value="newest">Newest Drops</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Desktop Sidebar Filters */}
          <aside className="hidden lg:block lg:col-span-3">{FilterPanel}</aside>

          {/* Product Grid */}
          <div className="lg:col-span-9">
            {filtered.length === 0 ? (
              <div className="border border-[#1F0E06]/15 bg-[#FAF7F2] p-12 text-center space-y-4">
                <p className="font-display text-xl font-bold text-[#1F0E06]">
                  No products match these filters
                </p>
                <p className="text-sm text-[#1F0E06]/65">
                  Try widening your price range or resetting color and size filters.
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="px-6 py-3 bg-[#1F0E06] text-[#C6E385] text-xs font-bold"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <StaggerGrid
                key={`${selectedCollection}-${selectedColor}-${selectedSize}-${selectedFit}-${selectedGsm}-${maxPrice}-${sortBy}`}
                className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6"
              >
                {filtered.map((product) => (
                  <StaggerItem key={product.id}>
                    <ProductCard product={product} />
                  </StaggerItem>
                ))}
              </StaggerGrid>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-[#1F0E06]/50"
              onClick={() => setMobileFiltersOpen(false)}
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              className="relative w-80 max-w-[88vw] bg-[#FFFFFF] h-full p-6 overflow-y-auto shadow-2xl"
            >
              <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#1F0E06]/10">
                <h2 className="font-display text-lg font-bold text-[#1F0E06]">Filter Styles</h2>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="p-2 text-[#1F0E06]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {FilterPanel}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
