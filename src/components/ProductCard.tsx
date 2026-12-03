import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Eye, Heart, Star } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Product, ProductColor } from '../types';
import { COLOR_META } from '../constants/colors';
import { resolveAssetUrl } from '../constants/assets';
import { TeeMockup } from './TeeMockup';
import { ThicknessMeter } from './ThicknessMeter';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { navigate, toggleWishlist, isWishlisted, setQuickViewProduct, addToCart } = useStore();
  const primaryColor = product.colors[0] || 'Black';
  const [selectedColor, setSelectedColor] = useState<ProductColor>(primaryColor);
  const [showStudioGraphic, setShowStudioGraphic] = useState(false);

  const wishlisted = isWishlisted(product.id);
  const discountPct =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : 0;

  // Display authentic 4K DSLR studio flat-lay photograph on primary colorway; switch to live color preview when alternate swatches are clicked
  const renderMockup = showStudioGraphic || selectedColor !== primaryColor;

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="group flex flex-col bg-[#FFFFFF] border border-[#1F0E06]/10 hover:border-[#1F0E06]/25 hover:shadow-lg transition-shadow duration-200"
    >
      {/* Image / Studio Garment Frame */}
      <div
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#F3EFE8] cursor-pointer"
        onClick={() => navigate(`/product/${product.slug}`)}
      >
        {renderMockup ? (
          <TeeMockup
            color={selectedColor}
            malayalamScript={product.malayalamScript}
            artworkStyle={product.artworkStyle}
            fit="Oversized"
            gsm={product.gsm}
          />
        ) : (
          <img
            src={resolveAssetUrl(product.photoUrl)}
            alt={`${product.name} (${product.malayalamScript}) in ${selectedColor}`}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
          />
        )}

        {/* Single Subtle Editorial Text Tag */}
        {(product.isNewArrival || discountPct > 0) && (
          <span className="absolute top-3 left-3 px-2 py-1 bg-[#1F0E06] text-[#C6E385] text-[11px] font-mono-num font-semibold tracking-wide">
            {discountPct > 0 ? `Save ${discountPct}%` : 'New Drop'}
          </span>
        )}

        {/* Action Affordances */}
        <div
          className="absolute top-3 right-3 flex flex-col gap-1.5"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
            className={`w-9 h-9 flex items-center justify-center border transition-colors ${
              wishlisted
                ? 'bg-[#1F0E06] text-[#C6E385] border-[#1F0E06]'
                : 'bg-[#FFFFFF]/95 text-[#1F0E06] border-[#1F0E06]/15 hover:bg-[#E8DCCB]'
            }`}
          >
            <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => setQuickViewProduct(product)}
            aria-label={`Quick view ${product.name}`}
            className="w-9 h-9 flex items-center justify-center bg-[#FFFFFF]/95 text-[#1F0E06] border border-[#1F0E06]/15 hover:bg-[#E8DCCB] transition-colors"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>

        {/* Quick Add Bar */}
        <div
          className="absolute inset-x-0 bottom-0 p-2.5 bg-[#FFFFFF]/95 border-t border-[#1F0E06]/10 translate-y-full group-hover:translate-y-0 transition-transform duration-200 hidden sm:flex items-center justify-between gap-2"
          onClick={(e) => e.stopPropagation()}
        >
          <span className="text-[11px] font-semibold text-[#1F0E06]/70">Quick Add:</span>
          <div className="flex items-center gap-1">
            {(['S', 'M', 'L', 'XL'] as const).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() =>
                  addToCart({
                    productId: product.id,
                    slug: product.slug,
                    name: product.name,
                    malayalamScript: product.malayalamScript,
                    price: product.price,
                    compareAtPrice: product.compareAtPrice,
                    color: selectedColor,
                    size: sz,
                    fit: 'Oversized',
                    quantity: 1,
                    photoUrl: product.photoUrl,
                    artworkStyle: product.artworkStyle,
                    gsm: product.gsm,
                  })
                }
                className="px-2 py-1 text-[11px] font-mono-num font-bold text-[#1F0E06] hover:bg-[#1F0E06] hover:text-[#C6E385] border border-[#1F0E06]/15 transition-colors"
              >
                {sz}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Product Info */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-xs text-[#1F0E06]/60">
            <span className="truncate">
              {product.collectionName} · {product.gsm} GSM
            </span>
            <span className="inline-flex items-center gap-1 font-mono-num shrink-0 text-[#1F0E06]">
              <Star className="w-3 h-3 fill-[#1F0E06] text-[#1F0E06]" />
              {product.rating}
            </span>
          </div>

          <a
            href={`/product/${product.slug}`}
            onClick={(e) => {
              e.preventDefault();
              navigate(`/product/${product.slug}`);
            }}
            className="block font-display text-base font-bold text-[#1F0E06] hover:underline leading-snug"
          >
            {product.name}
          </a>

          <p className="font-malayalam text-xs text-[#1F0E06]/75">
            {product.malayalamScript} · {COLOR_META[selectedColor]?.ml || selectedColor} ({selectedColor})
          </p>

          <ThicknessMeter gsm={product.gsm} variant="card" />
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-[#1F0E06]/10">
          <div className="flex items-baseline gap-2">
            <span className="font-mono-num text-[15px] font-bold text-[#1F0E06]">
              ₹{product.price.toLocaleString('en-IN')}
            </span>
            {product.compareAtPrice && (
              <span className="font-mono-num text-xs text-[#1F0E06]/45 line-through">
                ₹{product.compareAtPrice.toLocaleString('en-IN')}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5" aria-label="Available colors with Malayalam text">
            {product.colors.map((c) => {
              const meta = COLOR_META[c];
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    setSelectedColor(c);
                    setShowStudioGraphic(c !== primaryColor);
                  }}
                  title={`${meta.ml} (${c}) — ${product.malayalamScript}`}
                  aria-label={`Preview ${meta.ml} (${c}) with ${product.malayalamScript}`}
                  className={`w-4 h-4 border transition-transform ${
                    selectedColor === c
                      ? 'border-[#1F0E06] scale-110 ring-1 ring-[#1F0E06]'
                      : 'border-[#1F0E06]/25'
                  }`}
                  style={{ backgroundColor: meta.hex }}
                />
              );
            })}
          </div>
        </div>
      </div>
    </motion.article>
  );
};
