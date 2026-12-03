import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { ProductColor, ProductFit, ProductSize } from '../types';
import { COLOR_META } from '../constants/colors';
import { resolveAssetUrl } from '../constants/assets';
import { TeeMockup } from './TeeMockup';
import { ThicknessMeter } from './ThicknessMeter';

export const QuickViewModal: React.FC = () => {
  const { quickViewProduct, setQuickViewProduct, addToCart, navigate } = useStore();
  const [color, setColor] = useState<ProductColor>('Beige');
  const [size, setSize] = useState<ProductSize>('L');
  const [fit, setFit] = useState<ProductFit>('Oversized');
  const [customName, setCustomName] = useState('');

  useEffect(() => {
    if (quickViewProduct) {
      setColor(quickViewProduct.colors[0] || 'Black');
      setCustomName('');
    }
  }, [quickViewProduct?.id]);

  return (
    <AnimatePresence>
      {quickViewProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-[#1F0E06]/55 backdrop-blur-xs"
            onClick={() => setQuickViewProduct(null)}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-3xl bg-[#FFFFFF] border border-[#1F0E06]/15 shadow-2xl grid grid-cols-1 md:grid-cols-2 overflow-hidden max-h-[90vh] overflow-y-auto"
          >
        <button
          type="button"
          onClick={() => setQuickViewProduct(null)}
          aria-label="Close quick view"
          className="absolute top-3 right-3 z-10 w-10 h-10 bg-[#FFFFFF] border border-[#1F0E06]/15 flex items-center justify-center text-[#1F0E06] hover:bg-[#E8DCCB]"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="aspect-square md:aspect-auto bg-[#F3EFE8] min-h-[320px] overflow-hidden">
          {!customName.trim() && color === (quickViewProduct.colors[0] || 'Black') ? (
            <img
              src={resolveAssetUrl(quickViewProduct.photoUrl)}
              alt={`${quickViewProduct.name} (${quickViewProduct.malayalamScript})`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
          ) : (
            <TeeMockup
              color={color}
              malayalamScript={quickViewProduct.malayalamScript}
              artworkStyle={quickViewProduct.artworkStyle}
              customName={customName}
              fit={fit}
              gsm={quickViewProduct.gsm}
            />
          )}
        </div>

        <div className="p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="text-xs text-[#1F0E06]/60">
              {quickViewProduct.collectionName} · {quickViewProduct.gsm} GSM Cotton
            </div>
            <div>
              <h2 className="font-display text-2xl font-extrabold text-[#1F0E06]">
                {quickViewProduct.name}
              </h2>
              <p className="font-malayalam text-sm text-[#1F0E06]/75 mt-1">
                {quickViewProduct.malayalamScript}
              </p>
            </div>

            <div className="flex items-baseline gap-3">
              <span className="font-mono-num text-xl font-bold text-[#1F0E06]">
                ₹{quickViewProduct.price.toLocaleString('en-IN')}
              </span>
              {quickViewProduct.compareAtPrice && (
                <span className="font-mono-num text-sm text-[#1F0E06]/45 line-through">
                  ₹{quickViewProduct.compareAtPrice.toLocaleString('en-IN')}
                </span>
              )}
            </div>

            <p className="text-sm text-[#1F0E06]/75 leading-relaxed">{quickViewProduct.description}</p>

            <ThicknessMeter gsm={quickViewProduct.gsm} variant="inline" />

            {/* Color */}
            <div>
              <span className="block text-xs font-bold text-[#1F0E06] mb-2">
                Color:{' '}
                <span className="font-malayalam font-semibold">
                  {COLOR_META[color]?.ml} ({color})
                </span>
              </span>
              <div className="flex flex-wrap gap-2">
                {quickViewProduct.colors.map((c) => {
                  const meta = COLOR_META[c];
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setColor(c)}
                      className={`px-3 py-1.5 text-xs font-semibold border transition-colors inline-flex items-center gap-1.5 ${
                        color === c
                          ? 'bg-[#1F0E06] text-[#C6E385] border-[#1F0E06]'
                          : 'bg-[#FFFFFF] text-[#1F0E06] border-[#1F0E06]/20 hover:border-[#1F0E06]'
                      }`}
                    >
                      <span
                        className="w-3 h-3 border border-[#1F0E06]/25 shrink-0"
                        style={{ backgroundColor: meta.hex }}
                      />
                      <span className="font-malayalam">{meta.ml}</span>
                      <span className="opacity-75">({c})</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Fit */}
            <div>
              <span className="block text-xs font-bold text-[#1F0E06] mb-2">Fit</span>
              <div className="flex gap-2">
                {quickViewProduct.fits.map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFit(f)}
                    className={`px-3 py-1.5 text-xs font-semibold border transition-colors ${
                      fit === f
                        ? 'bg-[#1F0E06] text-[#FFFFFF] border-[#1F0E06]'
                        : 'bg-[#FFFFFF] text-[#1F0E06] border-[#1F0E06]/20 hover:border-[#1F0E06]'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            {/* Size */}
            <div>
              <span className="block text-xs font-bold text-[#1F0E06] mb-2">Size</span>
              <div className="flex flex-wrap gap-2">
                {quickViewProduct.sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSize(s)}
                    className={`w-10 h-9 text-xs font-mono-num font-bold border transition-colors ${
                      size === s
                        ? 'bg-[#1F0E06] text-[#C6E385] border-[#1F0E06]'
                        : 'bg-[#FFFFFF] text-[#1F0E06] border-[#1F0E06]/20 hover:border-[#1F0E06]'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {quickViewProduct.customizable && (
              <div>
                <label className="block text-xs font-bold text-[#1F0E06] mb-1.5">
                  Custom Malayalam Name
                </label>
                <input
                  type="text"
                  maxLength={24}
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="ഉദാ: ആദിത്യൻ / നേഹ"
                  className="w-full border border-[#1F0E06]/25 px-3 py-2 text-sm font-malayalam focus:outline-none focus:border-[#1F0E06]"
                />
              </div>
            )}
          </div>

          <div className="space-y-2.5 pt-2">
            <button
              type="button"
              onClick={() => {
                addToCart({
                  productId: quickViewProduct.id,
                  slug: quickViewProduct.slug,
                  name: quickViewProduct.name,
                  malayalamScript: quickViewProduct.malayalamScript,
                  price: quickViewProduct.price,
                  compareAtPrice: quickViewProduct.compareAtPrice,
                  color,
                  size,
                  fit,
                  quantity: 1,
                  customName: customName.trim() || undefined,
                  photoUrl: quickViewProduct.photoUrl,
                  artworkStyle: quickViewProduct.artworkStyle,
                  gsm: quickViewProduct.gsm,
                });
                setQuickViewProduct(null);
              }}
              className="w-full py-3.5 px-5 bg-[#1F0E06] text-[#C6E385] text-xs font-bold tracking-wide hover:bg-[#331B0E] transition-colors"
            >
              Add to Bag · ₹{quickViewProduct.price.toLocaleString('en-IN')}
            </button>
            <button
              type="button"
              onClick={() => {
                const slug = quickViewProduct.slug;
                setQuickViewProduct(null);
                navigate(`/product/${slug}`);
              }}
              className="w-full py-2.5 px-4 border border-[#1F0E06]/20 text-[#1F0E06] text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-[#E8DCCB]/40"
            >
              View Full Details <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
