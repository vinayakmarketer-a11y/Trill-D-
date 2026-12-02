import React, { useEffect, useState } from 'react';
import { LogOut, MapPin, Package, ShieldCheck, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import type { Address, OrderRecord, StudentVerification } from '../types';

export const AccountPage: React.FC = () => {
  const { user, setSession, logout, apiFetch, products, wishlist, navigate, notify } = useStore();
  const initialTab = new URLSearchParams(window.location.search).get('tab') || 'orders';

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<'orders' | 'addresses' | 'wishlist' | 'student'>(
    initialTab === 'wishlist' ? 'wishlist' : 'orders'
  );
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [studentVerification, setStudentVerification] = useState<StudentVerification | null>(null);

  // New Address Form
  const [addrName, setAddrName] = useState('');
  const [addrPhone, setAddrPhone] = useState('');
  const [addrLine1, setAddrLine1] = useState('');
  const [addrCity, setAddrCity] = useState('Kochi');
  const [addrState, setAddrState] = useState('Kerala');
  const [addrPincode, setAddrPincode] = useState('');

  const loadAccountData = () => {
    if (!user) return;
    apiFetch('/api/auth/me')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) {
          setOrders(d.orders || []);
          setAddresses(d.addresses || []);
          setStudentVerification(d.studentVerification || null);
        }
      });
  };

  useEffect(() => {
    loadAccountData();
  }, [user]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const body = mode === 'login' ? { email, password } : { name, email, phone, password };
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || 'Authentication failed', 'error');
      } else {
        setSession(data.user, data.token);
        notify(`Welcome${data.user.name ? `, ${data.user.name}` : ''}`, 'success');
      }
    } catch {
      notify('Network error during authentication', 'error');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch('/api/account/addresses', {
      method: 'POST',
      body: JSON.stringify({
        fullName: addrName,
        phone: addrPhone,
        line1: addrLine1,
        city: addrCity,
        state: addrState,
        pincode: addrPincode,
        isDefault: addresses.length === 0,
      }),
    });
    if (res.ok) {
      setAddrName('');
      setAddrPhone('');
      setAddrLine1('');
      setAddrPincode('');
      loadAccountData();
      notify('Address saved', 'success');
    } else {
      const err = await res.json();
      notify(err.error || 'Unable to save address', 'error');
    }
  };

  const handleDeleteAddress = async (id: number) => {
    const res = await apiFetch(`/api/account/addresses/${id}`, { method: 'DELETE' });
    if (res.ok) {
      loadAccountData();
      notify('Address removed', 'info');
    }
  };

  const wishlistedProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 min-h-[75vh]">
      {!user ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 border border-[#1F0E06]/15 p-6 sm:p-8 bg-[#FAF7F2] space-y-6">
            <div className="flex border-b border-[#1F0E06]/15">
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`flex-1 py-2.5 text-xs font-bold border-b-2 ${
                  mode === 'login' ? 'border-[#1F0E06] text-[#1F0E06]' : 'border-transparent text-[#1F0E06]/55'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setMode('register')}
                className={`flex-1 py-2.5 text-xs font-bold border-b-2 ${
                  mode === 'register'
                    ? 'border-[#1F0E06] text-[#1F0E06]'
                    : 'border-transparent text-[#1F0E06]/55'
                }`}
              >
                Create Account
              </button>
            </div>

            <form onSubmit={handleAuth} className="space-y-4">
              {mode === 'register' && (
                <>
                  <div>
                    <label className="block text-xs font-bold mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#FFFFFF] border border-[#1F0E06]/25 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">Phone</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#FFFFFF] border border-[#1F0E06]/25 text-sm font-mono-num"
                    />
                  </div>
                </>
              )}
              <div>
                <label className="block text-xs font-bold mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#FFFFFF] border border-[#1F0E06]/25 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#FFFFFF] border border-[#1F0E06]/25 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3 bg-[#1F0E06] text-[#C6E385] text-xs font-extrabold tracking-wide"
              >
                {authLoading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <h2 className="font-display text-2xl font-extrabold text-[#1F0E06]">
              Your Wishlist ({wishlistedProducts.length})
            </h2>
            {wishlistedProducts.length === 0 ? (
              <div className="p-8 border border-[#1F0E06]/10 bg-[#FFFFFF] text-sm text-[#1F0E06]/70">
                Save your favorite TR1ILD tees using the heart icon while browsing.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {wishlistedProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#1F0E06]/10">
            <div>
              <p className="text-xs font-semibold text-[#1F0E06]/60">{user.email}</p>
              <h1 className="font-display text-3xl font-extrabold text-[#1F0E06]">
                Hey, {user.name}
              </h1>
            </div>
            <div className="flex items-center gap-3">
              {user.role === 'admin' && (
                <button
                  type="button"
                  onClick={() => navigate('/admin')}
                  className="px-4 py-2 bg-[#C6E385] text-[#1F0E06] text-xs font-bold"
                >
                  Open Admin Console
                </button>
              )}
              <button
                type="button"
                onClick={logout}
                className="px-4 py-2 border border-[#1F0E06]/25 text-xs font-bold text-[#1F0E06] inline-flex items-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" /> Sign Out
              </button>
            </div>
          </div>

          {/* Account Tabs */}
          <div className="flex flex-wrap gap-2 border-b border-[#1F0E06]/10 pb-3">
            {(
              [
                { id: 'orders', label: `Orders (${orders.length})` },
                { id: 'addresses', label: `Addresses (${addresses.length})` },
                { id: 'wishlist', label: `Wishlist (${wishlistedProducts.length})` },
                { id: 'student', label: 'Student Verification' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`px-4 py-2 text-xs font-bold transition-colors ${
                  activeTab === t.id
                    ? 'bg-[#1F0E06] text-[#C6E385]'
                    : 'bg-[#FAF7F2] text-[#1F0E06] hover:bg-[#E8DCCB]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {activeTab === 'orders' && (
            <div className="space-y-4">
              {orders.length === 0 ? (
                <p className="text-sm text-[#1F0E06]/65 py-6">No orders placed yet.</p>
              ) : (
                orders.map((order) => (
                  <div key={order.id} className="p-5 border border-[#1F0E06]/15 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Package className="w-4 h-4 text-[#1F0E06]" />
                        <span className="font-mono-num font-bold text-sm">{order.orderNumber}</span>
                        <span className="text-xs text-[#1F0E06]/60">
                          · {new Date(order.createdAt).toLocaleDateString('en-IN')}
                        </span>
                      </div>
                      <span className="px-2.5 py-1 bg-[#E8DCCB] text-[#1F0E06] text-xs font-bold uppercase">
                        {order.orderStatus}
                      </span>
                    </div>
                    <div className="text-xs text-[#1F0E06]/75 space-y-1">
                      {order.items.map((i) => (
                        <p key={i.id}>
                          {i.productName} ({i.color} · {i.size}) × {i.quantity}
                        </p>
                      ))}
                    </div>
                    <div className="flex justify-between text-sm font-bold pt-2 border-t border-[#1F0E06]/10">
                      <span>Tracking: {order.trackingCode}</span>
                      <span className="font-mono-num">
                        ₹{order.totalAmount.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'addresses' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7 space-y-3">
                {addresses.length === 0 ? (
                  <p className="text-sm text-[#1F0E06]/65">No saved addresses yet.</p>
                ) : (
                  addresses.map((a) => (
                    <div
                      key={a.id}
                      className="p-4 border border-[#1F0E06]/15 flex items-start justify-between gap-4"
                    >
                      <div className="space-y-1 text-sm">
                        <p className="font-bold flex items-center gap-1.5">
                          <MapPin className="w-4 h-4" /> {a.fullName}
                        </p>
                        <p className="text-[#1F0E06]/75">
                          {a.line1}, {a.city}, {a.state} - {a.pincode}
                        </p>
                        <p className="font-mono-num text-xs text-[#1F0E06]/60">{a.phone}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteAddress(a.id)}
                        className="p-2 text-[#1F0E06]/50 hover:text-[#1F0E06]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>

              <form
                onSubmit={handleSaveAddress}
                className="lg:col-span-5 p-5 bg-[#FAF7F2] border border-[#1F0E06]/15 space-y-3"
              >
                <h3 className="font-display text-base font-bold">Add New Address</h3>
                <input
                  type="text"
                  required
                  value={addrName}
                  onChange={(e) => setAddrName(e.target.value)}
                  placeholder="Recipient Full Name"
                  className="w-full px-3 py-2 bg-[#FFFFFF] border border-[#1F0E06]/20 text-sm"
                />
                <input
                  type="tel"
                  required
                  value={addrPhone}
                  onChange={(e) => setAddrPhone(e.target.value)}
                  placeholder="Phone Number"
                  className="w-full px-3 py-2 bg-[#FFFFFF] border border-[#1F0E06]/20 text-sm font-mono-num"
                />
                <input
                  type="text"
                  required
                  value={addrLine1}
                  onChange={(e) => setAddrLine1(e.target.value)}
                  placeholder="House / Hostel / Street"
                  className="w-full px-3 py-2 bg-[#FFFFFF] border border-[#1F0E06]/20 text-sm"
                />
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    required
                    value={addrCity}
                    onChange={(e) => setAddrCity(e.target.value)}
                    placeholder="City"
                    className="px-3 py-2 bg-[#FFFFFF] border border-[#1F0E06]/20 text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={addrState}
                    onChange={(e) => setAddrState(e.target.value)}
                    placeholder="State"
                    className="px-3 py-2 bg-[#FFFFFF] border border-[#1F0E06]/20 text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={addrPincode}
                    onChange={(e) => setAddrPincode(e.target.value)}
                    placeholder="PIN"
                    className="px-3 py-2 bg-[#FFFFFF] border border-[#1F0E06]/20 text-sm font-mono-num"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#1F0E06] text-[#C6E385] text-xs font-bold"
                >
                  Save Address
                </button>
              </form>
            </div>
          )}

          {activeTab === 'wishlist' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {wishlistedProducts.length === 0 ? (
                <p className="text-sm text-[#1F0E06]/65">No saved items yet.</p>
              ) : (
                wishlistedProducts.map((p) => <ProductCard key={p.id} product={p} />)
              )}
            </div>
          )}

          {activeTab === 'student' && (
            <div className="p-6 border border-[#1F0E06]/15 bg-[#FAF7F2] space-y-4 max-w-xl">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#1F0E06]" />
                <h3 className="font-display text-lg font-bold">Student Verification Status</h3>
              </div>
              {studentVerification ? (
                <div className="space-y-2 text-sm">
                  <p>
                    Institution: <strong>{studentVerification.institution}</strong>
                  </p>
                  <p>
                    Status:{' '}
                    <span className="px-2 py-0.5 bg-[#C6E385] text-[#1F0E06] font-bold uppercase text-xs">
                      {studentVerification.status}
                    </span>
                  </p>
                  {studentVerification.couponCode && (
                    <p className="font-mono-num font-bold text-base">
                      Approved Code: {studentVerification.couponCode} ({studentVerification.discountPercent}% OFF)
                    </p>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-sm text-[#1F0E06]/75">
                    Students aged 15–22 get 20%–30% off after verifying their school or college ID.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('/student-verification')}
                    className="px-5 py-2.5 bg-[#1F0E06] text-[#C6E385] text-xs font-bold"
                  >
                    Verify Student ID Now
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
