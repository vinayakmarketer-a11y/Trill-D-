import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, CreditCard, Minus, Package, Plus, Trash2, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { TeeMockup } from '../components/TeeMockup';
import { COLOR_META } from '../constants/colors';
import { resolveAssetUrl } from '../constants/assets';
import type { Address, OrderRecord } from '../types';

declare global {
  interface Window {
    Razorpay?: any;
  }
}

export const CartPage: React.FC = () => {
  const {
    cart,
    cartSubtotal,
    updateCartQty,
    removeFromCart,
    navigate,
    paymentConfig,
    products,
  } = useStore();

  const threshold = paymentConfig.freeShippingThreshold || 799;
  const shippingFee = cartSubtotal >= threshold || cartSubtotal === 0 ? 0 : paymentConfig.standardShippingFee;

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 min-h-[70vh]">
      <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1F0E06] mb-8">
        Shopping Bag
      </h1>

      {cart.length === 0 ? (
        <div className="border border-[#1F0E06]/15 bg-[#FAF7F2] p-12 text-center space-y-4">
          <p className="font-display text-xl font-bold text-[#1F0E06]">Your bag is empty</p>
          <p className="text-sm text-[#1F0E06]/70">
            Explore our 220 GSM Malayalam streetwear drops or customize your Malayalam Name Tee.
          </p>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="px-6 py-3 bg-[#1F0E06] text-[#C6E385] text-xs font-bold"
          >
            Shop All Drops
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-8 space-y-4">
            {cart.map((item) => (
              <div
                key={item.key}
                className="flex flex-col sm:flex-row gap-5 p-5 border border-[#1F0E06]/12 bg-[#FFFFFF]"
              >
                <div className="w-24 h-28 shrink-0 border border-[#1F0E06]/10 overflow-hidden bg-[#F3EFE8]">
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
                <div className="flex-1 flex flex-col justify-between gap-3">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <a
                        href={`/product/${item.slug}`}
                        onClick={(e) => {
                          e.preventDefault();
                          navigate(`/product/${item.slug}`);
                        }}
                        className="font-display text-lg font-bold text-[#1F0E06] hover:underline"
                      >
                        {item.name}
                      </a>
                      <p className="text-xs text-[#1F0E06]/65 mt-1">
                        <span className="font-malayalam">{COLOR_META[item.color]?.ml}</span> ({item.color}) · Size {item.size} · {item.fit} Fit · {item.gsm} GSM
                      </p>
                      {item.customName && (
                        <p className="text-xs font-malayalam font-bold text-[#1F0E06] mt-1">
                          Custom Name: {item.customName}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.key)}
                      aria-label="Remove item"
                      className="p-2 text-[#1F0E06]/50 hover:text-[#1F0E06]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#1F0E06]/10">
                    <div className="inline-flex items-center border border-[#1F0E06]/25">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.key, item.quantity - 1)}
                        className="w-8 h-8 flex items-center justify-center hover:bg-[#E8DCCB]/40"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-9 text-center font-mono-num text-xs font-bold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.key, item.quantity + 1)}
                        className="w-8 h-8 flex items-center justify-center hover:bg-[#E8DCCB]/40"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="font-mono-num text-base font-bold text-[#1F0E06]">
                      ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-4 p-6 bg-[#FAF7F2] border border-[#1F0E06]/15 space-y-5">
            <h2 className="font-display text-lg font-extrabold text-[#1F0E06]">Order Summary</h2>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-[#1F0E06]/70">Subtotal</span>
                <span className="font-mono-num font-bold">
                  ₹{cartSubtotal.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#1F0E06]/70">Shipping</span>
                <span className="font-mono-num font-bold">
                  {shippingFee === 0 ? 'FREE' : `₹${shippingFee}`}
                </span>
              </div>
              <div className="pt-3 border-t border-[#1F0E06]/15 flex justify-between text-base font-extrabold">
                <span>Estimated Total</span>
                <span className="font-mono-num">
                  ₹{(cartSubtotal + shippingFee).toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="w-full py-3.5 px-6 bg-[#1F0E06] text-[#C6E385] text-xs font-extrabold tracking-wide hover:bg-[#331B0E]"
            >
              Proceed to Checkout
            </button>
            <p className="text-xs text-[#1F0E06]/65 text-center">
              Have a student coupon or TRILL10? Apply it on the next step.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export const CheckoutPage: React.FC = () => {
  const {
    cart,
    cartSubtotal,
    clearCart,
    user,
    apiFetch,
    paymentConfig,
    notify,
    navigate,
  } = useStore();

  const [savedAddresses, setSavedAddresses] = useState<Address[]>([]);
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '');
  const [line1, setLine1] = useState('');
  const [line2, setLine2] = useState('');
  const [city, setCity] = useState('Kochi');
  const [state, setState] = useState('Kerala');
  const [pincode, setPincode] = useState('');

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountAmount: number;
  } | null>(null);
  const [couponError, setCouponError] = useState('');

  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'razorpay'>(
    paymentConfig.razorpayConfigured ? 'razorpay' : 'cod'
  );
  const [placing, setPlacing] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    if (user) {
      apiFetch('/api/auth/me')
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.addresses?.length) {
            setSavedAddresses(d.addresses);
            const def = d.addresses.find((a: Address) => a.isDefault) || d.addresses[0];
            if (def) {
              setCustomerName(def.fullName);
              setCustomerPhone(def.phone);
              setLine1(def.line1);
              setLine2(def.line2 || '');
              setCity(def.city);
              setState(def.state);
              setPincode(def.pincode);
            }
          }
        });
    }
  }, [user, apiFetch]);

  const applyCoupon = async () => {
    setCouponError('');
    if (!couponInput.trim()) return;
    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: couponInput.trim(), subtotal: cartSubtotal }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCouponError(data.error || 'Invalid coupon');
        setAppliedCoupon(null);
      } else {
        setAppliedCoupon({ code: data.code, discountAmount: data.discountAmount });
        notify(`Coupon ${data.code} applied (-₹${data.discountAmount})`, 'success');
      }
    } catch {
      setCouponError('Unable to validate coupon');
    }
  };

  const discount = appliedCoupon?.discountAmount || 0;
  const afterDiscount = Math.max(0, cartSubtotal - discount);
  const shippingFee =
    afterDiscount >= (paymentConfig.freeShippingThreshold || 799)
      ? 0
      : paymentConfig.standardShippingFee || 79;
  const finalTotal = afterDiscount + shippingFee;

  const loadRazorpayScript = () =>
    new Promise<boolean>((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    setPlacing(true);
    try {
      const res = await apiFetch('/api/checkout/create-order', {
        method: 'POST',
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          shippingAddress: { line1, line2, city, state, pincode },
          items: cart.map((c) => ({
            productId: c.productId,
            color: c.color,
            size: c.size,
            fit: c.fit,
            quantity: c.quantity,
            customName: c.customName,
          })),
          couponCode: appliedCoupon?.code || null,
          paymentMethod,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || 'Checkout failed', 'error');
        setPlacing(false);
        return;
      }

      if (paymentMethod === 'cod') {
        setConfirmedOrder(data.order);
        clearCart();
        notify(`Order ${data.order.orderNumber} confirmed!`, 'success');
        setPlacing(false);
        return;
      }

      // Live Razorpay Modal Flow
      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        notify('Unable to load Razorpay Checkout SDK. Please verify network access.', 'error');
        setPlacing(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: data.razorpay.keyId,
        amount: data.razorpay.amount,
        currency: 'INR',
        name: 'TR1ILD (Trill D) Streetwear',
        description: `Order ${data.order.orderNumber}`,
        order_id: data.razorpay.orderId,
        prefill: {
          name: customerName,
          email: customerEmail,
          contact: customerPhone,
        },
        theme: { color: '#1F0E06' },
        handler: async (response: any) => {
          const verifyRes = await apiFetch('/api/checkout/verify-razorpay', {
            method: 'POST',
            body: JSON.stringify({
              orderNumber: data.order.orderNumber,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            }),
          });
          const verifyData = await verifyRes.json();
          if (verifyRes.ok && verifyData.verified) {
            setConfirmedOrder(verifyData.order);
            clearCart();
            notify('Payment verified & order confirmed!', 'success');
          } else {
            notify(verifyData.error || 'Payment signature verification failed', 'error');
          }
          setPlacing(false);
        },
        modal: {
          ondismiss: () => {
            setPlacing(false);
            notify('Payment window closed before completion.', 'info');
          },
        },
      });
      rzp.open();
    } catch {
      notify('Network error placing order', 'error');
      setPlacing(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="max-w-[780px] mx-auto px-4 sm:px-6 py-16">
        <div className="border border-[#1F0E06]/15 bg-[#FAF7F2] p-8 sm:p-10 space-y-6">
          <div className="flex items-center gap-3 text-[#1F0E06]">
            <CheckCircle2 className="w-8 h-8 text-[#1F0E06]" />
            <div>
              <p className="text-xs font-bold text-[#1F0E06]/65">Order Confirmed</p>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold">
                Order #{confirmedOrder.orderNumber}
              </h1>
            </div>
          </div>

          <p className="text-sm text-[#1F0E06]/80">
            Thank you, <strong>{confirmedOrder.customerName}</strong>! Your TR1ILD order is{' '}
            <strong>{confirmedOrder.orderStatus}</strong>. Tracking reference:{' '}
            <span className="font-mono-num font-bold">{confirmedOrder.trackingCode}</span>.
          </p>

          <div className="bg-[#FFFFFF] border border-[#1F0E06]/10 p-5 space-y-3">
            <h2 className="font-display text-sm font-bold text-[#1F0E06]">Items Ordered</h2>
            {confirmedOrder.items.map((item) => (
              <div key={item.id} className="flex justify-between text-sm">
                <span>
                  {item.productName} ({item.color} · {item.size} · {item.fit}) × {item.quantity}
                  {item.customName ? ` · "${item.customName}"` : ''}
                </span>
                <span className="font-mono-num font-bold">
                  ₹{(item.unitPrice * item.quantity).toLocaleString('en-IN')}
                </span>
              </div>
            ))}
            <div className="pt-3 border-t border-[#1F0E06]/10 flex justify-between font-bold">
              <span>Total Paid / Due ({confirmedOrder.paymentMethod.toUpperCase()})</span>
              <span className="font-mono-num">
                ₹{confirmedOrder.totalAmount.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate('/track-order')}
              className="px-6 py-3 bg-[#1F0E06] text-[#C6E385] text-xs font-bold"
            >
              Track Order
            </button>
            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="px-6 py-3 border border-[#1F0E06]/25 text-xs font-bold text-[#1F0E06]"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-[780px] mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl font-extrabold text-[#1F0E06]">Your Bag is Empty</h1>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="px-6 py-3 bg-[#1F0E06] text-[#C6E385] text-xs font-bold"
        >
          Browse Drops
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-8">
        <div>
          <p className="text-xs font-semibold text-[#1F0E06]/60">
            {user ? `Signed in as ${user.email}` : 'Guest Checkout Enabled'}
          </p>
          <h1 className="font-display text-3xl font-extrabold text-[#1F0E06]">Checkout</h1>
        </div>
        {!user && (
          <button
            type="button"
            onClick={() => navigate('/account')}
            className="text-xs font-bold underline text-[#1F0E06] self-start"
          >
            Sign in for saved addresses
          </button>
        )}
      </div>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7 space-y-8">
          {/* Saved Address Quick Pick */}
          {savedAddresses.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-bold text-[#1F0E06]">Saved Addresses</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {savedAddresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => {
                      setCustomerName(addr.fullName);
                      setCustomerPhone(addr.phone);
                      setLine1(addr.line1);
                      setLine2(addr.line2 || '');
                      setCity(addr.city);
                      setState(addr.state);
                      setPincode(addr.pincode);
                    }}
                    className="p-3 border border-[#1F0E06]/20 text-left text-xs hover:border-[#1F0E06] bg-[#FAF7F2]"
                  >
                    <p className="font-bold text-[#1F0E06]">{addr.fullName}</p>
                    <p className="text-[#1F0E06]/70">
                      {addr.line1}, {addr.city} - {addr.pincode}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Contact & Shipping */}
          <div className="p-6 border border-[#1F0E06]/15 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#1F0E06]">
              1. Contact & Shipping Details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#1F0E06]/25 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Phone Number *</label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#1F0E06]/25 text-sm font-mono-num"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Email (for order updates) *</label>
              <input
                type="email"
                required
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-[#1F0E06]/25 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Street Address / Hostel / House *</label>
              <input
                type="text"
                required
                value={line1}
                onChange={(e) => setLine1(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-[#1F0E06]/25 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Landmark / Apartment (Optional)</label>
              <input
                type="text"
                value={line2}
                onChange={(e) => setLine2(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-[#1F0E06]/25 text-sm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold mb-1">City *</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#1F0E06]/25 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">State *</label>
                <input
                  type="text"
                  required
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#1F0E06]/25 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">PIN Code *</label>
                <input
                  type="text"
                  required
                  pattern="[0-9]{6}"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="682001"
                  className="w-full px-3.5 py-2.5 border border-[#1F0E06]/25 text-sm font-mono-num"
                />
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="p-6 border border-[#1F0E06]/15 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#1F0E06]">2. Payment Method</h2>

            <div className="space-y-3">
              <label
                className={`flex items-start gap-3 p-4 border cursor-pointer transition-colors ${
                  paymentMethod === 'cod'
                    ? 'border-[#1F0E06] bg-[#FAF7F2]'
                    : 'border-[#1F0E06]/20'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'cod'}
                  onChange={() => setPaymentMethod('cod')}
                  className="mt-1 accent-[#1F0E06]"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-sm font-bold text-[#1F0E06]">
                      Cash on Delivery (COD)
                    </span>
                    <Truck className="w-4 h-4 text-[#1F0E06]" />
                  </div>
                  <p className="text-xs text-[#1F0E06]/70 mt-1">
                    Pay in cash or UPI upon delivery anywhere in Kerala & India. Free delivery on
                    orders ₹1,499+.
                  </p>
                </div>
              </label>

              <label
                className={`flex items-start gap-3 p-4 border cursor-pointer transition-colors ${
                  paymentMethod === 'razorpay'
                    ? 'border-[#1F0E06] bg-[#FAF7F2]'
                    : 'border-[#1F0E06]/20'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'razorpay'}
                  onChange={() => setPaymentMethod('razorpay')}
                  className="mt-1 accent-[#1F0E06]"
                />
                <div className="flex-1 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-sm font-bold text-[#1F0E06]">
                      Razorpay (UPI, Cards, Netbanking)
                    </span>
                    <CreditCard className="w-4 h-4 text-[#1F0E06]" />
                  </div>
                  {paymentConfig.razorpayConfigured ? (
                    <p className="text-xs text-[#1F0E06]/75">
                      Live Razorpay gateway enabled with server-side HMAC signature verification.
                    </p>
                  ) : (
                    <div className="p-2.5 bg-[#E8DCCB]/60 border border-[#1F0E06]/15 text-xs text-[#1F0E06] flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>
                        Requires <code className="font-mono-num font-bold">RAZORPAY_KEY_ID</code> and{' '}
                        <code className="font-mono-num font-bold">RAZORPAY_KEY_SECRET</code> in
                        Environment Secrets to process live online payments.
                      </span>
                    </div>
                  )}
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Right: Summary & Coupon */}
        <div className="lg:col-span-5 p-6 bg-[#FAF7F2] border border-[#1F0E06]/15 space-y-5 lg:sticky lg:top-24">
          <h2 className="font-display text-lg font-extrabold text-[#1F0E06]">Order Summary</h2>
          <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
            {cart.map((item) => (
              <div key={item.key} className="flex justify-between text-xs gap-3">
                <div className="min-w-0">
                  <p className="font-bold text-[#1F0E06] truncate">
                    {item.name} × {item.quantity}
                  </p>
                  <p className="text-[#1F0E06]/65">
                    {item.color} · {item.size} · {item.fit}
                    {item.customName ? ` · "${item.customName}"` : ''}
                  </p>
                </div>
                <span className="font-mono-num font-bold shrink-0">
                  ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                </span>
              </div>
            ))}
          </div>

          {/* Coupon Input */}
          <div className="pt-4 border-t border-[#1F0E06]/10 space-y-2">
            <label className="block text-xs font-bold text-[#1F0E06]">
              Coupon / Student Discount Code
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="e.g. TRILL10 or TR1STU-..."
                className="flex-1 px-3 py-2 bg-[#FFFFFF] border border-[#1F0E06]/25 text-xs font-mono-num uppercase"
              />
              <button
                type="button"
                onClick={applyCoupon}
                className="px-4 py-2 bg-[#1F0E06] text-[#C6E385] text-xs font-bold"
              >
                Apply
              </button>
            </div>
            {couponError && <p className="text-xs text-[#9B2C2C] font-medium">{couponError}</p>}
            {appliedCoupon && (
              <p className="text-xs font-semibold text-[#1F0E06]">
                Applied {appliedCoupon.code}: -₹{appliedCoupon.discountAmount}
              </p>
            )}
          </div>

          <div className="pt-4 border-t border-[#1F0E06]/10 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-[#1F0E06]/70">Subtotal</span>
              <span className="font-mono-num font-bold">₹{cartSubtotal.toLocaleString('en-IN')}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-[#1F0E06]">
                <span>Discount ({appliedCoupon?.code})</span>
                <span className="font-mono-num font-bold">-₹{discount.toLocaleString('en-IN')}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#1F0E06]/70">Shipping</span>
              <span className="font-mono-num font-bold">
                {shippingFee === 0 ? 'FREE' : `₹${shippingFee}`}
              </span>
            </div>
            <div className="pt-3 border-t border-[#1F0E06]/15 flex justify-between text-base font-extrabold">
              <span>Total</span>
              <span className="font-mono-num">₹{finalTotal.toLocaleString('en-IN')}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={placing}
            className="w-full py-3.5 px-6 bg-[#1F0E06] text-[#C6E385] text-xs sm:text-sm font-extrabold tracking-wide hover:bg-[#331B0E] disabled:opacity-50"
          >
            {placing
              ? 'Processing...'
              : paymentMethod === 'razorpay'
              ? `Pay ₹${finalTotal.toLocaleString('en-IN')} with Razorpay`
              : `Place COD Order · ₹${finalTotal.toLocaleString('en-IN')}`}
          </button>
        </div>
      </form>
    </div>
  );
};

export const TrackOrderPage: React.FC = () => {
  const [orderNumber, setOrderNumber] = useState('');
  const [email, setEmail] = useState('');
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setOrder(null);
    setLoading(true);
    try {
      const res = await fetch(
        `/api/orders/track?orderNumber=${encodeURIComponent(orderNumber.trim())}&email=${encodeURIComponent(email.trim())}`
      );
      const data = await res.json();
      if (!res.ok) setError(data.error || 'Order not found');
      else setOrder(data.order);
    } catch {
      setError('Unable to reach order tracking server');
    } finally {
      setLoading(false);
    }
  };

  const steps = ['placed', 'confirmed', 'packed', 'shipped', 'delivered'];
  const currentStepIdx = order ? steps.indexOf(order.orderStatus) : -1;

  return (
    <div className="max-w-[820px] mx-auto px-4 sm:px-6 py-14 min-h-[70vh] space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-semibold text-[#1F0E06]/60">Dispatch & Delivery</p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1F0E06]">
          Track Your Order
        </h1>
        <p className="text-sm text-[#1F0E06]/75">
          Enter your TR1ILD Order Number (e.g. TR1-...) and checkout email address.
        </p>
      </div>

      <form
        onSubmit={handleTrack}
        className="p-6 bg-[#FAF7F2] border border-[#1F0E06]/15 grid grid-cols-1 sm:grid-cols-3 gap-3"
      >
        <input
          type="text"
          required
          value={orderNumber}
          onChange={(e) => setOrderNumber(e.target.value)}
          placeholder="Order Number (TR1-...)"
          className="px-3.5 py-2.5 bg-[#FFFFFF] border border-[#1F0E06]/25 text-sm font-mono-num"
        />
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Checkout Email"
          className="px-3.5 py-2.5 bg-[#FFFFFF] border border-[#1F0E06]/25 text-sm"
        />
        <button
          type="submit"
          disabled={loading}
          className="py-2.5 px-5 bg-[#1F0E06] text-[#C6E385] text-xs font-bold"
        >
          {loading ? 'Searching...' : 'Track Order'}
        </button>
      </form>

      {error && <p className="text-sm font-semibold text-[#9B2C2C]">{error}</p>}

      {order && (
        <div className="border border-[#1F0E06]/15 p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#1F0E06]/10">
            <div>
              <h2 className="font-display text-xl font-extrabold text-[#1F0E06]">
                Order #{order.orderNumber}
              </h2>
              <p className="text-xs text-[#1F0E06]/65 font-mono-num mt-0.5">
                Tracking ID: {order.trackingCode} · Placed{' '}
                {new Date(order.createdAt).toLocaleDateString('en-IN')}
              </p>
            </div>
            <span className="px-3 py-1 bg-[#C6E385] text-[#1F0E06] text-xs font-bold uppercase">
              {order.orderStatus}
            </span>
          </div>

          <div className="grid grid-cols-5 gap-2">
            {steps.map((step, idx) => (
              <div key={step} className="space-y-1.5">
                <div
                  className={`h-2 w-full ${
                    idx <= currentStepIdx ? 'bg-[#1F0E06]' : 'bg-[#1F0E06]/15'
                  }`}
                />
                <p className="text-[11px] font-bold uppercase text-[#1F0E06]/80 flex items-center gap-1">
                  <Package className="w-3 h-3" /> {step}
                </p>
              </div>
            ))}
          </div>

          <div className="space-y-2 pt-2 border-t border-[#1F0E06]/10 text-sm">
            {order.items.map((item) => (
              <div key={item.id} className="flex justify-between">
                <span>
                  {item.productName} ({item.color} · {item.size}) × {item.quantity}
                </span>
                <span className="font-mono-num font-bold">
                  ₹{(item.unitPrice * item.quantity).toLocaleString('en-IN')}
                </span>
              </div>
            ))}
            <div className="flex justify-between font-extrabold pt-2 border-t border-[#1F0E06]/10">
              <span>Total</span>
              <span className="font-mono-num">₹{order.totalAmount.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
