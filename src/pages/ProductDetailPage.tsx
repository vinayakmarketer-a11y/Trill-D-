import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Heart, Minus, Plus, Ruler, Star, ZoomIn } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { TeeMockup } from '../components/TeeMockup';
import { ThicknessMeter } from '../components/ThicknessMeter';
import { StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import { COLOR_META } from '../constants/colors';
import { resolveAssetUrl } from '../constants/assets';
import {
  buildFallbackInventory,
  FALLBACK_PRODUCTS,
  FALLBACK_REVIEWS,
} from '../constants/catalogFallback';
import type { InventoryItem, Product, ProductColor, ProductFit, ProductSize, Review } from '../types';

interface ProductDetailPageProps {
  slug: string;
}

const MALAYALAM_PRESETS = [
  { label: 'ആദിത്യൻ', eng: 'Adithyan' },
  { label: 'നേഹ', eng: 'Neha' },
  { label: 'അർജുൻ', eng: 'Arjun' },
  { label: 'മീര', eng: 'Meera' },
  { label: 'റോഹൻ', eng: 'Rohan' },
  { label: 'ഫാത്തിമ', eng: 'Fathima' },
  { label: 'കണ്ണൻ', eng: 'Kannan' },
  { label: 'ദേവിക', eng: 'Devika' },
];

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({ slug }) => {
  const { navigate, addToCart, toggleWishlist, isWishlisted, notify, user } = useStore();
  const [product, setProduct] = useState<Product | null>(null);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const [color, setColor] = useState<ProductColor>('Beige');
  const [size, setSize] = useState<ProductSize>('L');
  const [fit, setFit] = useState<ProductFit>('Oversized');
  const [qty, setQty] = useState(1);
  const [customName, setCustomName] = useState('');
  const [activeSlide, setActiveSlide] = useState<'front' | 'back' | 'photo' | 'fabric'>('photo');
  const [zoomed, setZoomed] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  // Review Form
  const [revName, setRevName] = useState(user?.name || '');
  const [revCity, setRevCity] = useState('Kochi');
  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState('');
  const [revComment, setRevComment] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    const applyFallbackProduct = () => {
      const found = FALLBACK_PRODUCTS.find((p) => p.slug === slug) || null;
      if (found) {
        setProduct(found);
        setInventory(buildFallbackInventory(found));
        setReviews(FALLBACK_REVIEWS.filter((r) => r.productId === found.id));
        setRelated(
          FALLBACK_PRODUCTS.filter((p) => p.id !== found.id)
            .sort((a, b) => Number(b.collectionSlug === found.collectionSlug) - Number(a.collectionSlug === found.collectionSlug))
            .slice(0, 4)
        );
        setColor(found.colors[0] || 'Black');
        setSize(found.sizes.includes('L') ? 'L' : found.sizes[0] || 'M');
        setFit(found.fits[0] || 'Oversized');
        setActiveSlide('photo');
      } else {
        setProduct(null);
      }
    };

    fetch(`/api/products/${slug}`)
      .then(async (res) => {
        const isJson = res.headers.get('content-type')?.includes('application/json');
        if (res.ok && isJson) return res.json();
        return null;
      })
      .then((data) => {
        if (!active) return;
        if (data?.product) {
          const normalizedProduct: Product = {
            ...data.product,
            photoUrl: resolveAssetUrl(data.product.photoUrl),
          };
          const normalizedRelated: Product[] = (data.related || []).map((p: Product) => ({
            ...p,
            photoUrl: resolveAssetUrl(p.photoUrl),
          }));
          setProduct(normalizedProduct);
          setInventory(data.inventory || []);
          setReviews(data.reviews || []);
          setRelated(normalizedRelated);
          setColor(normalizedProduct.colors[0] || 'Black');
          setSize(normalizedProduct.sizes.includes('L') ? 'L' : normalizedProduct.sizes[0] || 'M');
          setFit(normalizedProduct.fits[0] || 'Oversized');
          setActiveSlide('photo');
        } else {
          applyFallbackProduct();
        }
      })
      .catch(() => {
        if (active) applyFallbackProduct();
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 animate-pulse">
          <div className="aspect-[4/3] bg-[#E8DCCB]/40" />
          <div className="space-y-4">
            <div className="h-6 bg-[#E8DCCB]/40 w-1/3" />
            <div className="h-10 bg-[#E8DCCB]/40 w-3/4" />
            <div className="h-24 bg-[#E8DCCB]/40 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-[900px] mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="font-display text-3xl font-extrabold text-[#1F0E06]">Product Not Found</h1>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="px-6 py-3 bg-[#1F0E06] text-[#C6E385] text-xs font-bold"
        >
          Back to Shop
        </button>
      </div>
    );
  }

  const variantStock =
    inventory.find((i) => i.color === color && i.size === size)?.stock ?? 10;
  const wishlisted = isWishlisted(product.id);

  const handleAddToCart = (buyNow = false) => {
    if (product.customizable && !customName.trim()) {
      notify('Enter your custom Malayalam name (or pick a preset) first', 'info');
      return;
    }
    if (variantStock < qty) {
      notify(`Only ${variantStock} left in ${color} · ${size}`, 'error');
      return;
    }
    addToCart({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      malayalamScript: product.malayalamScript,
      price: product.price,
      compareAtPrice: product.compareAtPrice,
      color,
      size,
      fit,
      quantity: qty,
      customName: customName.trim() || undefined,
      photoUrl: product.photoUrl,
      artworkStyle: product.artworkStyle,
      gsm: product.gsm,
    });
    if (buyNow) {
      navigate('/checkout');
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/products/${product.slug}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorName: revName,
          authorCity: revCity,
          rating: revRating,
          title: revTitle,
          comment: revComment,
        }),
      });
      const data = await res.json();
      if (res.ok && data.review) {
        setReviews((prev) => [data.review, ...prev]);
        setRevTitle('');
        setRevComment('');
        notify('Thank you! Your review has been published.', 'success');
      } else {
        notify(data.error || 'Could not post review', 'error');
      }
    } catch {
      notify('Network error posting review', 'error');
    }
  };

  return (
    <div className="bg-[#FFFFFF]">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Breadcrumb */}
        <nav className="text-xs text-[#1F0E06]/60 flex items-center gap-2 mb-8">
          <button type="button" onClick={() => navigate('/')} className="hover:underline">
            Home
          </button>
          <span>/</span>
          <button
            type="button"
            onClick={() => navigate(`/collections/${product.collectionSlug}`)}
            className="hover:underline"
          >
            {product.collectionName}
          </button>
          <span>/</span>
          <span className="text-[#1F0E06] font-medium truncate">{product.name}</span>
        </nav>

        {/* Contiguous PDP Module */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left: Multi-angle Gallery with Zoom */}
          <div className="lg:col-span-7 space-y-4 lg:sticky lg:top-24">
            <div
              onClick={() => setZoomed((z) => !z)}
              className="relative aspect-[4/3] w-full bg-[#F3EFE8] border border-[#1F0E06]/10 overflow-hidden cursor-zoom-in"
            >
              <motion.div
                key={`${activeSlide}-${color}`}
                initial={{ opacity: 0.78 }}
                animate={{ opacity: 1, scale: zoomed ? 1.5 : 1 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className={`w-full h-full ${zoomed ? 'cursor-zoom-out' : ''}`}
              >
                {activeSlide === 'front' && (
                  <TeeMockup
                    color={color}
                    malayalamScript={product.malayalamScript}
                    artworkStyle={product.artworkStyle}
                    customName={customName}
                    fit={fit}
                    view="front"
                    gsm={product.gsm}
                  />
                )}
                {activeSlide === 'back' && (
                  <TeeMockup
                    color={color}
                    malayalamScript={product.malayalamScript}
                    artworkStyle={product.artworkStyle}
                    customName={customName}
                    fit={fit}
                    view="back"
                    gsm={product.gsm}
                  />
                )}
                {activeSlide === 'photo' && (
                  <img
                    src={resolveAssetUrl(product.photoUrl)}
                    alt={`${product.name} editorial look`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                )}
                {activeSlide === 'fabric' && (
                  <img
                    src={resolveAssetUrl('/src/assets/images/campaign_atelier_craft_1795894620065.jpg')}
                    alt={`${product.gsm} GSM Combed Cotton Detail`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                )}
              </motion.div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setZoomed((z) => !z);
                }}
                aria-label="Toggle image zoom"
                className="absolute bottom-3 right-3 px-3 py-1.5 bg-[#FFFFFF]/95 border border-[#1F0E06]/15 text-xs font-semibold text-[#1F0E06] inline-flex items-center gap-1.5"
              >
                <ZoomIn className="w-3.5 h-3.5" />
                {zoomed ? 'Reset Zoom' : 'Zoom'}
              </button>
            </div>

            {/* Thumbnail Strip */}
            <div className="grid grid-cols-4 gap-3">
              {(
                [
                  { id: 'photo', label: 'Studio Photo' },
                  { id: 'front', label: 'Color & Name Preview' },
                  { id: 'back', label: 'Back View' },
                  { id: 'fabric', label: `${product.gsm} GSM Fabric` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveSlide(tab.id);
                    setZoomed(false);
                  }}
                  className={`py-2.5 px-2 border text-xs font-semibold transition-colors ${
                    activeSlide === tab.id
                      ? 'bg-[#1F0E06] text-[#C6E385] border-[#1F0E06]'
                      : 'bg-[#FAF7F2] text-[#1F0E06] border-[#1F0E06]/15 hover:border-[#1F0E06]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* All 4 Colors Live Malayalam Print Strip */}
            <div className="pt-2 space-y-2">
              <p className="text-xs font-bold text-[#1F0E06]/75 font-malayalam">
                എല്ലാ നിറങ്ങളിലും മലയാളം പ്രിന്റ് · All Colors Malayalam Preview
              </p>
              <div className="grid grid-cols-4 gap-2.5">
                {product.colors.map((c) => {
                  const meta = COLOR_META[c];
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => {
                        setColor(c);
                        setActiveSlide('front');
                        setZoomed(false);
                      }}
                      className={`text-left border overflow-hidden transition-all ${
                        color === c
                          ? 'border-[#1F0E06] ring-1 ring-[#1F0E06]'
                          : 'border-[#1F0E06]/15 hover:border-[#1F0E06]'
                      }`}
                    >
                      <div className="aspect-square bg-[#F3EFE8]">
                        <TeeMockup
                          color={c}
                          malayalamScript={product.malayalamScript}
                          artworkStyle={product.artworkStyle}
                          customName={customName}
                          fit={fit}
                          view="front"
                          gsm={product.gsm}
                        />
                      </div>
                      <div className="px-2 py-1.5 bg-[#FFFFFF] border-t border-[#1F0E06]/10">
                        <p className="font-malayalam text-[11px] font-bold text-[#1F0E06] truncate">
                          {meta.ml}
                        </p>
                        <p className="text-[10px] text-[#1F0E06]/60 truncate">{c}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Purchase Configuration */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-2 border-b border-[#1F0E06]/10 pb-5">
              <div className="flex items-center justify-between text-xs text-[#1F0E06]/65">
                <span>
                  {product.collectionName} · SKU {product.sku}
                </span>
                <span className="inline-flex items-center gap-1 font-mono-num font-bold text-[#1F0E06]">
                  <Star className="w-3.5 h-3.5 fill-[#1F0E06]" />
                  {product.rating} ({reviews.length || product.reviewCount} reviews)
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1F0E06]">
                {product.name}
              </h1>
              <p className="font-malayalam text-lg font-bold text-[#1F0E06]/75">
                {customName.trim() || product.malayalamScript}
              </p>

              <div className="pt-2 flex items-baseline gap-3">
                <span className="font-mono-num text-2xl font-extrabold text-[#1F0E06]">
                  ₹{product.price.toLocaleString('en-IN')}
                </span>
                {product.compareAtPrice && (
                  <span className="font-mono-num text-base text-[#1F0E06]/45 line-through">
                    ₹{product.compareAtPrice.toLocaleString('en-IN')}
                  </span>
                )}
                <span className="text-xs text-[#1F0E06]/60">Inclusive of GST</span>
              </div>
            </div>

            <p className="text-sm text-[#1F0E06]/80 leading-relaxed">{product.description}</p>

            <ThicknessMeter gsm={product.gsm} variant="detail" />

            {/* Custom Malayalam Name Input + Live Preview */}
            {product.customizable && (
              <div className="p-4 bg-[#FAF7F2] border border-[#1F0E06]/15 space-y-3">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="custom-malayalam-name"
                    className="text-xs font-bold text-[#1F0E06]"
                  >
                    Personalize Your Malayalam Name (Updates Live on Tee)
                  </label>
                  <span className="font-mono-num text-[11px] text-[#1F0E06]/60">
                    {customName.length}/24
                  </span>
                </div>
                <input
                  id="custom-malayalam-name"
                  type="text"
                  maxLength={24}
                  value={customName}
                  onChange={(e) => {
                    setCustomName(e.target.value);
                    setActiveSlide('front');
                  }}
                  placeholder="Type Malayalam script e.g. ആദിത്യൻ"
                  className="w-full px-3.5 py-2.5 bg-[#FFFFFF] border border-[#1F0E06]/25 text-base font-malayalam text-[#1F0E06] focus:outline-none focus:border-[#1F0E06]"
                />
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold text-[#1F0E06]/65">
                    Quick Malayalam Name Presets:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {MALAYALAM_PRESETS.map((preset) => (
                      <button
                        key={preset.eng}
                        type="button"
                        onClick={() => {
                          setCustomName(preset.label);
                          setActiveSlide('front');
                        }}
                        className="px-2.5 py-1 bg-[#FFFFFF] border border-[#1F0E06]/15 hover:border-[#1F0E06] text-xs font-malayalam text-[#1F0E06]"
                      >
                        {preset.label}{' '}
                        <span className="font-sans text-[10px] text-[#1F0E06]/55">
                          ({preset.eng})
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Color Selection */}
            <div>
              <span className="block text-xs font-bold text-[#1F0E06] mb-2">
                Color:{' '}
                <span className="font-malayalam font-semibold">
                  {COLOR_META[color]?.ml} ({color})
                </span>
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {product.colors.map((c) => {
                  const meta = COLOR_META[c];
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => {
                        setColor(c);
                        setActiveSlide('front');
                      }}
                      className={`py-2 px-2.5 text-left border transition-colors flex items-center gap-2 ${
                        color === c
                          ? 'bg-[#1F0E06] text-[#C6E385] border-[#1F0E06]'
                          : 'bg-[#FFFFFF] text-[#1F0E06] border-[#1F0E06]/20 hover:border-[#1F0E06]'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 border border-[#1F0E06]/25 shrink-0"
                        style={{ backgroundColor: meta.hex }}
                      />
                      <span className="min-w-0 leading-tight">
                        <span className="block font-malayalam text-[11px] font-bold truncate">
                          {meta.ml}
                        </span>
                        <span className="block text-[10px] opacity-80 truncate">{c}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Fit Selection */}
            <div>
              <span className="block text-xs font-bold text-[#1F0E06] mb-2">Fit Option</span>
              <div className="grid grid-cols-2 gap-2">
                {product.fits.map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFit(f)}
                    className={`py-2.5 px-3 text-xs font-bold border transition-colors ${
                      fit === f
                        ? 'bg-[#1F0E06] text-[#FFFFFF] border-[#1F0E06]'
                        : 'bg-[#FFFFFF] text-[#1F0E06] border-[#1F0E06]/20 hover:border-[#1F0E06]'
                    }`}
                  >
                    {f} Fit
                  </button>
                ))}
              </div>
            </div>

            {/* Size Selection + Size Guide Trigger */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-[#1F0E06]">
                  Size: <span className="font-mono-num">{size}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#1F0E06] underline"
                >
                  <Ruler className="w-3.5 h-3.5" /> Size Guide
                </button>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSize(s)}
                    className={`py-2.5 text-xs font-mono-num font-bold border transition-colors ${
                      size === s
                        ? 'bg-[#1F0E06] text-[#C6E385] border-[#1F0E06]'
                        : 'bg-[#FFFFFF] text-[#1F0E06] border-[#1F0E06]/20 hover:border-[#1F0E06]'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-xs text-[#1F0E06]/65 font-mono-num">
                {variantStock > 0
                  ? `${variantStock} units ready in ${color} · ${size}`
                  : 'Currently out of stock in this size'}
              </p>
            </div>

            {/* Quantity & CTAs */}
            <div className="space-y-3 pt-2">
              <div className="flex items-stretch gap-3">
                <div className="inline-flex items-center border border-[#1F0E06]/25">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-11 h-12 flex items-center justify-center text-[#1F0E06] hover:bg-[#E8DCCB]/40"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center font-mono-num text-sm font-bold">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(10, q + 1))}
                    aria-label="Increase quantity"
                    className="w-11 h-12 flex items-center justify-center text-[#1F0E06] hover:bg-[#E8DCCB]/40"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={variantStock <= 0}
                  onClick={() => handleAddToCart(false)}
                  className="flex-1 py-3 px-6 bg-[#1F0E06] text-[#C6E385] text-xs sm:text-sm font-extrabold tracking-wide hover:bg-[#331B0E] disabled:opacity-40 transition-colors"
                >
                  Add to Cart
                </button>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  aria-label="Save to wishlist"
                  className={`w-12 flex items-center justify-center border ${
                    wishlisted
                      ? 'bg-[#1F0E06] text-[#C6E385] border-[#1F0E06]'
                      : 'border-[#1F0E06]/25 text-[#1F0E06] hover:bg-[#E8DCCB]/40'
                  }`}
                >
                  <Heart className={`w-5 h-5 ${wishlisted ? 'fill-current' : ''}`} />
                </button>
              </div>

              <button
                type="button"
                disabled={variantStock <= 0}
                onClick={() => handleAddToCart(true)}
                className="w-full py-3.5 px-6 bg-[#C6E385] text-[#1F0E06] text-xs sm:text-sm font-extrabold tracking-wide hover:bg-[#d7ee9f] disabled:opacity-40 transition-colors"
              >
                Buy Now · Express Checkout
              </button>
            </div>

            {/* Fabric & Student Specs */}
            <div className="border-t border-[#1F0E06]/10 pt-5 space-y-2.5 text-xs text-[#1F0E06]/75">
              <div className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#1F0E06] shrink-0 mt-0.5" />
                <span>{product.fabricDetails}</span>
              </div>
              <div className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#1F0E06] shrink-0 mt-0.5" />
                <span>Free India shipping on orders above ₹799 · Cash on Delivery available</span>
              </div>
              <div className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#1F0E06] shrink-0 mt-0.5" />
                <span>
                  Students aged 15–22 save 20%–30% with{' '}
                  <button
                    type="button"
                    onClick={() => navigate('/student-verification')}
                    className="underline font-bold text-[#1F0E06]"
                  >
                    ID Verification
                  </button>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <section className="mt-20 pt-14 border-t border-[#1F0E06]/10 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-5">
            <div>
              <p className="text-xs font-semibold text-[#1F0E06]/60">Verified Customer Feedback</p>
              <h2 className="font-display text-2xl font-extrabold text-[#1F0E06] mt-1">
                Reviews ({reviews.length})
              </h2>
            </div>

            <form
              onSubmit={handleSubmitReview}
              className="p-6 bg-[#FAF7F2] border border-[#1F0E06]/10 space-y-4"
            >
              <h3 className="font-display text-base font-bold text-[#1F0E06]">Write a Review</h3>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={revName}
                  onChange={(e) => setRevName(e.target.value)}
                  placeholder="Your Name"
                  className="px-3 py-2 bg-[#FFFFFF] border border-[#1F0E06]/20 text-sm"
                />
                <input
                  type="text"
                  value={revCity}
                  onChange={(e) => setRevCity(e.target.value)}
                  placeholder="College / City"
                  className="px-3 py-2 bg-[#FFFFFF] border border-[#1F0E06]/20 text-sm"
                />
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold">
                <span>Rating:</span>
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRevRating(n)}
                    className="p-1"
                    aria-label={`Rate ${n} stars`}
                  >
                    <Star
                      className={`w-4 h-4 ${
                        n <= revRating ? 'fill-[#1F0E06] text-[#1F0E06]' : 'text-[#1F0E06]/25'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <input
                type="text"
                required
                value={revTitle}
                onChange={(e) => setRevTitle(e.target.value)}
                placeholder="Review headline"
                className="w-full px-3 py-2 bg-[#FFFFFF] border border-[#1F0E06]/20 text-sm"
              />
              <textarea
                required
                rows={3}
                value={revComment}
                onChange={(e) => setRevComment(e.target.value)}
                placeholder={`Share how the fit, ${product.gsm} GSM fabric, and print feel...`}
                className="w-full px-3 py-2 bg-[#FFFFFF] border border-[#1F0E06]/20 text-sm"
              />
              <button
                type="submit"
                className="px-5 py-2.5 bg-[#1F0E06] text-[#C6E385] text-xs font-bold"
              >
                Post Review
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-4">
            {reviews.length === 0 ? (
              <p className="text-sm text-[#1F0E06]/65 py-6">
                Be the first to review {product.name}.
              </p>
            ) : (
              reviews.map((r) => (
                <div key={r.id} className="p-5 border border-[#1F0E06]/10 bg-[#FFFFFF] space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: r.rating }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-[#1F0E06] text-[#1F0E06]" />
                      ))}
                    </div>
                    <span className="text-xs text-[#1F0E06]/55 font-mono-num">
                      {new Date(r.createdAt).toLocaleDateString('en-IN')}
                    </span>
                  </div>
                  <h4 className="font-display text-base font-bold text-[#1F0E06]">{r.title}</h4>
                  <p className="text-sm text-[#1F0E06]/75 leading-relaxed">{r.comment}</p>
                  <p className="text-xs text-[#1F0E06]/60 pt-1">
                    <span className="font-bold text-[#1F0E06]">{r.authorName}</span> · {r.authorCity}
                  </p>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="mt-20 pt-14 border-t border-[#1F0E06]/10">
            <h2 className="font-display text-2xl font-extrabold text-[#1F0E06] mb-8">
              Pair It With
            </h2>
            <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {related.map((p) => (
                <StaggerItem key={p.id}>
                  <ProductCard product={p} />
                </StaggerItem>
              ))}
            </StaggerGrid>
          </section>
        )}
      </div>

      {/* Size Guide Modal */}
      <AnimatePresence>
        {sizeGuideOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-[#1F0E06]/55"
              onClick={() => setSizeGuideOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="relative bg-[#FFFFFF] border border-[#1F0E06]/15 max-w-2xl w-full p-6 sm:p-8 space-y-6 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#1F0E06]/10 pb-3">
                <h3 className="font-display text-xl font-extrabold text-[#1F0E06]">
                  TR1ILD Unisex Size Guide (Inches)
                </h3>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(false)}
                  className="text-xs font-bold px-3 py-1.5 border border-[#1F0E06]/20"
                >
                  Close
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#1F0E06]/15 text-xs text-[#1F0E06]/65">
                      <th className="py-2 pr-4">Size</th>
                      <th className="py-2 px-4">Oversized Chest</th>
                      <th className="py-2 px-4">Oversized Length</th>
                      <th className="py-2 px-4">Regular Chest</th>
                      <th className="py-2 pl-4">Regular Length</th>
                    </tr>
                  </thead>
                  <tbody className="font-mono-num">
                    {[
                      ['S', '42"', '27.5"', '38"', '26.5"'],
                      ['M', '44"', '28.5"', '40"', '27.5"'],
                      ['L', '46"', '29.5"', '42"', '28.5"'],
                      ['XL', '48"', '30.5"', '44"', '29.5"'],
                      ['XXL', '50"', '31.5"', '46"', '30.5"'],
                    ].map((row) => (
                      <tr key={row[0]} className="border-b border-[#1F0E06]/10">
                        <td className="py-2.5 pr-4 font-bold">{row[0]}</td>
                        <td className="py-2.5 px-4">{row[1]}</td>
                        <td className="py-2.5 px-4">{row[2]}</td>
                        <td className="py-2.5 px-4">{row[3]}</td>
                        <td className="py-2.5 pl-4">{row[4]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-[#1F0E06]/70">
                Tip: Oversized Fit features a dropped shoulder (+2" sleeve room). For a true-to-size
                daily tee, pick Regular Fit.
              </p>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
