import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { COLOR_META } from '../constants/colors';
import { resolveAssetUrl } from '../constants/assets';
import { TeeMockup } from './TeeMockup';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    cartCount,
    cartSubtotal,
    cartDrawerOpen,
    setCartDrawerOpen,
    updateCartQty,
    removeFromCart,
    navigate,
    paymentConfig,
    products,
  } = useStore();

  const threshold = paymentConfig.freeShippingThreshold || 799;
  const remaining = Math.max(0, threshold - cartSubtotal);

  return (
    <AnimatePresence>
      {cartDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-[#1F0E06]/50 backdrop-blur-xs"
            onClick={() => setCartDrawerOpen(false)}
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            aria-label="Shopping Bag"
            className="relative w-full max-w-md bg-[#FFFFFF] h-full flex flex-col shadow-2xl border-l border-[#1F0E06]/10"
          >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#1F0E06]/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#1F0E06]" />
            <h2 className="font-display text-lg font-bold text-[#1F0E06]">
              Your Bag <span className="font-mono-num text-sm text-[#1F0E06]/60">({cartCount})</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCartDrawerOpen(false)}
            aria-label="Close bag"
            className="p-2 text-[#1F0E06] hover:bg-[#E8DCCB]/40 min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Progress */}
        <div className="px-6 py-3 bg-[#E8DCCB]/35 border-b border-[#1F0E06]/10 text-xs text-[#1F0E06]">
          {remaining === 0 ? (
            <p className="font-semibold">Unlocked: Free express shipping across India.</p>
          ) : (
            <p>
              Add <span className="font-mono-num font-bold">₹{remaining}</span> more for free shipping across India.
            </p>
          )}
          <div className="mt-2 h-1.5 w-full bg-[#1F0E06]/10 overflow-hidden">
            <div
              className="h-full bg-[#1F0E06] transition-all duration-300"
              style={{ width: `${Math.min(100, Math.round((cartSubtotal / threshold) * 100))}%` }}
            />
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-5">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
              <div className="w-16 h-16 bg-[#E8DCCB]/40 flex items-center justify-center">
                <ShoppingBag className="w-7 h-7 text-[#1F0E06]/50" />
              </div>
              <div className="space-y-1">
                <p className="font-display text-lg font-bold text-[#1F0E06]">Your bag is empty</p>
                <p className="text-sm text-[#1F0E06]/65 max-w-xs">
                  Explore our 220 GSM Minimal Malayalam, Mood Series, and Retro Kerala drops.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCartDrawerOpen(false);
                  navigate('/shop');
                }}
                className="px-6 py-3 bg-[#1F0E06] text-[#FFFFFF] text-xs font-bold tracking-wide hover:bg-[#331B0E]"
              >
                Explore Shop
              </button>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.key}
                className="flex gap-4 pb-5 border-b border-[#1F0E06]/10 last:border-b-0"
              >
                <div className="w-20 h-24 shrink-0 border border-[#1F0E06]/10 overflow-hidden bg-[#F3EFE8]">
                  {!item.customName &&
                  item.color ===
                    (products.find((p) => p.id === item.productId)?.colors[0] || item.color) ? (
                    <img
                      src={resolveAssetUrl(item.photoUrl)}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center"
                    />
                  ) : (
                    <TeeMockup
                      color={item.color}
                      malayalamScript={item.malayalamScript}
                      artworkStyle={item.artworkStyle}
                      customName={item.customName}
                      fit={item.fit}
                      gsm={item.gsm}
                    />
                  )}
                </div>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <a
                        href={`/product/${item.slug}`}
                        onClick={(e) => {
                          e.preventDefault();
                          setCartDrawerOpen(false);
                          navigate(`/product/${item.slug}`);
                        }}
                        className="font-display text-sm font-bold text-[#1F0E06] hover:underline truncate"
                      >
                        {item.name}
                      </a>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.key)}
                        aria-label={`Remove ${item.name}`}
                        className="text-[#1F0E06]/45 hover:text-[#1F0E06] p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-[#1F0E06]/65 mt-0.5">
                      <span className="font-malayalam">{COLOR_META[item.color]?.ml}</span> ({item.color}) · Size {item.size} · {item.fit}
                    </p>
                    {item.customName && (
                      <p className="text-xs text-[#1F0E06] font-malayalam mt-1 font-semibold">
                        Custom Name: {item.customName}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center border border-[#1F0E06]/20">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.key, item.quantity - 1)}
                        aria-label="Decrease quantity"
                        className="w-7 h-7 flex items-center justify-center text-[#1F0E06] hover:bg-[#E8DCCB]/40"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-8 text-center text-xs font-mono-num font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.key, item.quantity + 1)}
                        aria-label="Increase quantity"
                        className="w-7 h-7 flex items-center justify-center text-[#1F0E06] hover:bg-[#E8DCCB]/40"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="font-mono-num text-sm font-bold text-[#1F0E06]">
                      ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="p-6 border-t border-[#1F0E06]/10 bg-[#FAF7F2] space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#1F0E06]/70">Subtotal</span>
              <span className="font-mono-num text-lg font-bold text-[#1F0E06]">
                ₹{cartSubtotal.toLocaleString('en-IN')}
              </span>
            </div>
            <p className="text-xs text-[#1F0E06]/60">
              Student discount & promo codes can be applied at checkout.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setCartDrawerOpen(false);
                  navigate('/cart');
                }}
                className="py-3 px-4 border border-[#1F0E06] text-[#1F0E06] text-xs font-bold tracking-wide hover:bg-[#E8DCCB]/40 transition-colors"
              >
                View Bag
              </button>
              <button
                type="button"
                onClick={() => {
                  setCartDrawerOpen(false);
                  navigate('/checkout');
                }}
                className="py-3 px-4 bg-[#1F0E06] text-[#C6E385] text-xs font-bold tracking-wide hover:bg-[#331B0E] transition-colors"
              >
                Checkout
              </button>
            </div>
          </div>
        )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
