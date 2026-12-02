import React, { useEffect, useState } from 'react';
import {
  Check,
  Eye,
  LayoutDashboard,
  Package,
  Plus,
  ShieldCheck,
  Tag,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type {
  Banner,
  CollectionInfo,
  Coupon,
  InventoryItem,
  OrderRecord,
  Product,
  Review,
  StudentVerification,
  User,
} from '../types';

type AdminTab =
  | 'overview'
  | 'products'
  | 'inventory'
  | 'orders'
  | 'customers'
  | 'students'
  | 'coupons'
  | 'banners'
  | 'reviews';

export const AdminDashboardPage: React.FC = () => {
  const { user, setSession, apiFetch, notify, refreshStorefront } = useStore();
  const [adminStatus, setAdminStatus] = useState<{
    hasAdmin: boolean;
    passcodeConfigured: boolean;
  } | null>(null);

  // Auth inputs
  const [claimName, setClaimName] = useState('TR1ILD Studio Admin');
  const [claimEmail, setClaimEmail] = useState('');
  const [claimPassword, setClaimPassword] = useState('');
  const [claimPasscode, setClaimPasscode] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // Dashboard data
  const [tab, setTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<{
    stats: {
      totalRevenue: number;
      totalOrders: number;
      totalCustomers: number;
      pendingStudentIds: number;
      lowStockCount: number;
    };
    collectionRevenue: Record<string, number>;
    collections: CollectionInfo[];
    products: Product[];
    inventory: InventoryItem[];
    orders: OrderRecord[];
    customers: User[];
    studentVerifications: StudentVerification[];
    coupons: Coupon[];
    banners: Banner[];
    reviews: Review[];
    messages: any[];
  } | null>(null);

  // New Product Modal/Form
  const [newProdName, setNewProdName] = useState('');
  const [newProdMal, setNewProdMal] = useState('');
  const [newProdCol, setNewProdCol] = useState('minimal-malayalam');
  const [newProdPrice, setNewProdPrice] = useState('499');
  const [newProdGsm, setNewProdGsm] = useState('220');

  // New Coupon Form
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponType, setNewCouponType] = useState<'percent' | 'fixed'>('percent');
  const [newCouponVal, setNewCouponVal] = useState('15');
  const [newCouponMaxUses, setNewCouponMaxUses] = useState('100');

  // Student Review Config Modal
  const [previewDoc, setPreviewDoc] = useState<{ url: string; mime: string } | null>(null);
  const [studentDiscountPct, setStudentDiscountPct] = useState<Record<number, number>>({});
  const [studentExpiryDays, setStudentExpiryDays] = useState<Record<number, number>>({});
  const [studentMaxUses, setStudentMaxUses] = useState<Record<number, number>>({});
  const [studentNotes, setStudentNotes] = useState<Record<number, string>>({});

  useEffect(() => {
    fetch('/api/auth/admin/status')
      .then((r) => r.json())
      .then((d) => setAdminStatus(d))
      .catch(() => {});
  }, []);

  const loadOverview = async () => {
    setLoading(true);
    try {
      const res = await apiFetch('/api/admin/overview');
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'admin') {
      loadOverview();
    }
  }, [user]);

  const handleClaimOrPasscode = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/auth/admin/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: claimName,
          email: claimEmail,
          password: claimPassword,
          passcode: claimPasscode,
        }),
      });
      const resData = await res.json();
      if (!res.ok) {
        notify(resData.error || 'Admin access failed', 'error');
      } else {
        setSession(resData.user, resData.token);
        notify('Admin console unlocked', 'success');
      }
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleAdminSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: claimEmail, password: claimPassword }),
      });
      const resData = await res.json();
      if (!res.ok) {
        notify(resData.error || 'Sign in failed', 'error');
      } else if (resData.user.role !== 'admin') {
        notify('This account does not have administrator permissions.', 'error');
      } else {
        setSession(resData.user, resData.token);
        notify('Signed in to Admin Console', 'success');
      }
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch('/api/admin/products', {
      method: 'POST',
      body: JSON.stringify({
        name: newProdName,
        malayalamScript: newProdMal,
        collectionSlug: newProdCol,
        price: Number(newProdPrice),
        gsm: Number(newProdGsm),
        isNewArrival: true,
      }),
    });
    if (res.ok) {
      setNewProdName('');
      setNewProdMal('');
      await Promise.all([loadOverview(), refreshStorefront()]);
      notify('Product created and added to catalog', 'success');
    } else {
      const err = await res.json();
      notify(err.error || 'Could not create product', 'error');
    }
  };

  const handleDeleteProduct = async (id: number) => {
    const res = await apiFetch(`/api/admin/products/${id}`, { method: 'DELETE' });
    const d = await res.json();
    if (res.ok) {
      await Promise.all([loadOverview(), refreshStorefront()]);
      notify('Product removed', 'info');
    } else {
      notify(d.error || 'Delete failed', 'error');
    }
  };

  const handleUpdateStock = async (invId: number, stock: number) => {
    const res = await apiFetch(`/api/admin/inventory/${invId}`, {
      method: 'PATCH',
      body: JSON.stringify({ stock }),
    });
    if (res.ok) {
      loadOverview();
      refreshStorefront();
      notify('Inventory updated', 'success');
    }
  };

  const handleUpdateOrder = async (orderId: number, orderStatus: string) => {
    const res = await apiFetch(`/api/admin/orders/${orderId}`, {
      method: 'PATCH',
      body: JSON.stringify({ orderStatus }),
    });
    if (res.ok) {
      loadOverview();
      notify(`Order marked ${orderStatus}`, 'success');
    }
  };

  const handleViewStudentDoc = async (id: number) => {
    const res = await apiFetch(`/api/admin/student-verifications/${id}/document`);
    if (!res.ok) {
      notify('Unable to load private ID document', 'error');
      return;
    }
    const blob = await res.blob();
    const objUrl = URL.createObjectURL(blob);
    setPreviewDoc({ url: objUrl, mime: blob.type || 'image/jpeg' });
  };

  const handleReviewStudent = async (id: number, status: 'approved' | 'rejected') => {
    const pct = studentDiscountPct[id] || 25;
    const days = studentExpiryDays[id] || 60;
    const uses = studentMaxUses[id] || 3;
    const customNote = (studentNotes[id] || '').trim();
    const res = await apiFetch(`/api/admin/student-verifications/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({
        status,
        discountPercent: pct,
        expiryDays: days,
        maxUses: uses,
        adminNotes:
          customNote ||
          (status === 'approved'
            ? `Verified student ID · ${pct}% discount valid for ${days} days (${uses} uses).`
            : 'Unable to verify institution validity or age 15–22 requirement.'),
      }),
    });
    if (res.ok) {
      loadOverview();
      notify(`Student verification ${status}`, 'success');
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch('/api/admin/coupons', {
      method: 'POST',
      body: JSON.stringify({
        code: newCouponCode,
        discountType: newCouponType,
        discountValue: Number(newCouponVal),
        maxUses: Number(newCouponMaxUses),
      }),
    });
    if (res.ok) {
      setNewCouponCode('');
      loadOverview();
      notify('Coupon created', 'success');
    }
  };

  const handleToggleCoupon = async (c: Coupon) => {
    await apiFetch(`/api/admin/coupons/${c.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive: !c.isActive }),
    });
    loadOverview();
  };

  const handleSaveBanner = async (b: Banner) => {
    const res = await apiFetch(`/api/admin/banners/${b.id}`, {
      method: 'PATCH',
      body: JSON.stringify(b),
    });
    if (res.ok) {
      refreshStorefront();
      notify(`Updated ${b.slot} banner`, 'success');
    }
  };

  const handleReviewModeration = async (id: number, status: 'approved' | 'hidden') => {
    await apiFetch(`/api/admin/reviews/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    loadOverview();
    refreshStorefront();
  };

  // Auth Gate
  if (user?.role !== 'admin') {
    const showFirstRunClaim = adminStatus && !adminStatus.hasAdmin && !adminStatus.passcodeConfigured;
    const showPasscodeForm = adminStatus?.passcodeConfigured;

    return (
      <div className="max-w-[520px] mx-auto px-4 py-16 min-h-[75vh]">
        <div className="border border-[#1F0E06]/15 bg-[#FAF7F2] p-8 space-y-6">
          <div>
            <p className="text-xs font-bold text-[#1F0E06]/60">Role-Based Access Control</p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1F0E06] mt-1">
              {showFirstRunClaim
                ? 'First-Run Admin Setup'
                : showPasscodeForm
                ? 'Admin Passcode Access'
                : 'TR1ILD Admin Sign In'}
            </h1>
            <p className="text-sm text-[#1F0E06]/75 mt-2">
              {showFirstRunClaim
                ? 'No administrator has been claimed yet. Set your admin email and strong password (8+ chars) to lock and claim console access.'
                : showPasscodeForm
                ? 'Enter the server ADMIN_PASSCODE secret to authenticate as store administrator.'
                : 'Sign in with your claimed TR1ILD administrator credentials.'}
            </p>
          </div>

          <form
            onSubmit={
              showFirstRunClaim || showPasscodeForm ? handleClaimOrPasscode : handleAdminSignIn
            }
            className="space-y-4"
          >
            {showFirstRunClaim && (
              <div>
                <label className="block text-xs font-bold mb-1">Admin Name</label>
                <input
                  type="text"
                  required
                  value={claimName}
                  onChange={(e) => setClaimName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#FFFFFF] border border-[#1F0E06]/25 text-sm"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold mb-1">Admin Email</label>
              <input
                type="email"
                required
                value={claimEmail}
                onChange={(e) => setClaimEmail(e.target.value)}
                placeholder="admin@tr1ild.in"
                className="w-full px-3.5 py-2.5 bg-[#FFFFFF] border border-[#1F0E06]/25 text-sm"
              />
            </div>

            {!showPasscodeForm && (
              <div>
                <label className="block text-xs font-bold mb-1">
                  Password {showFirstRunClaim ? '(8+ characters)' : ''}
                </label>
                <input
                  type="password"
                  required
                  minLength={showFirstRunClaim ? 8 : 6}
                  value={claimPassword}
                  onChange={(e) => setClaimPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#FFFFFF] border border-[#1F0E06]/25 text-sm"
                />
              </div>
            )}

            {showPasscodeForm && (
              <div>
                <label className="block text-xs font-bold mb-1">ADMIN_PASSCODE</label>
                <input
                  type="password"
                  required
                  value={claimPasscode}
                  onChange={(e) => setClaimPasscode(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#FFFFFF] border border-[#1F0E06]/25 text-sm"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={authSubmitting}
              className="w-full py-3 bg-[#1F0E06] text-[#C6E385] text-xs font-extrabold tracking-wide"
            >
              {authSubmitting
                ? 'Verifying...'
                : showFirstRunClaim
                ? 'Claim Admin Console'
                : 'Unlock Admin Console'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FAF7F2] min-h-[85vh]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar */}
        <aside className="lg:col-span-3 xl:col-span-2 bg-[#FFFFFF] border border-[#1F0E06]/12 p-4 space-y-1 self-start">
          <div className="px-3 py-2 border-b border-[#1F0E06]/10 mb-2">
            <p className="font-display text-sm font-extrabold text-[#1F0E06]">TR1ILD Console</p>
            <p className="text-[11px] text-[#1F0E06]/60 truncate">{user.email}</p>
          </div>
          {(
            [
              { id: 'overview', label: 'Sales Overview', icon: LayoutDashboard },
              { id: 'products', label: 'Products & Drops', icon: Package },
              { id: 'inventory', label: 'Inventory Matrix', icon: Package },
              { id: 'orders', label: 'Orders', icon: Package },
              { id: 'students', label: 'Student ID Queue', icon: ShieldCheck },
              { id: 'coupons', label: 'Coupons', icon: Tag },
              { id: 'customers', label: 'Customers', icon: Users },
              { id: 'banners', label: 'Homepage Banners', icon: LayoutDashboard },
              { id: 'reviews', label: 'Reviews & Inbox', icon: Check },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`w-full text-left px-3 py-2.5 text-xs font-bold flex items-center justify-between transition-colors ${
                tab === item.id
                  ? 'bg-[#1F0E06] text-[#C6E385]'
                  : 'text-[#1F0E06]/75 hover:bg-[#E8DCCB]/40'
              }`}
            >
              <span>{item.label}</span>
              {item.id === 'students' && data?.stats.pendingStudentIds ? (
                <span className="font-mono-num px-1.5 py-0.5 bg-[#C6E385] text-[#1F0E06] text-[10px]">
                  {data.stats.pendingStudentIds}
                </span>
              ) : null}
            </button>
          ))}
        </aside>

        {/* Main Workspace */}
        <main className="lg:col-span-9 xl:col-span-10 space-y-6">
          {loading && !data && (
            <div className="p-10 bg-[#FFFFFF] border border-[#1F0E06]/10 text-sm text-[#1F0E06]/60">
              Loading store telemetry...
            </div>
          )}

          {data && tab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="bg-[#FFFFFF] border border-[#1F0E06]/12 p-5">
                  <p className="text-xs text-[#1F0E06]/60 font-semibold">Total Revenue</p>
                  <p className="font-mono-num text-2xl font-extrabold text-[#1F0E06] mt-1">
                    ₹{data.stats.totalRevenue.toLocaleString('en-IN')}
                  </p>
                </div>
                <div className="bg-[#FFFFFF] border border-[#1F0E06]/12 p-5">
                  <p className="text-xs text-[#1F0E06]/60 font-semibold">Total Orders</p>
                  <p className="font-mono-num text-2xl font-extrabold text-[#1F0E06] mt-1">
                    {data.stats.totalOrders}
                  </p>
                </div>
                <div className="bg-[#FFFFFF] border border-[#1F0E06]/12 p-5">
                  <p className="text-xs text-[#1F0E06]/60 font-semibold">Registered Customers</p>
                  <p className="font-mono-num text-2xl font-extrabold text-[#1F0E06] mt-1">
                    {data.stats.totalCustomers}
                  </p>
                </div>
                <div className="bg-[#FFFFFF] border border-[#1F0E06]/12 p-5">
                  <p className="text-xs text-[#1F0E06]/60 font-semibold">Pending Student IDs</p>
                  <p className="font-mono-num text-2xl font-extrabold text-[#1F0E06] mt-1">
                    {data.stats.pendingStudentIds}
                  </p>
                </div>
              </div>

              {/* Revenue by Collection Bar Visualization */}
              <div className="bg-[#FFFFFF] border border-[#1F0E06]/12 p-6 space-y-4">
                <h2 className="font-display text-lg font-extrabold text-[#1F0E06]">
                  Revenue Analytics by Collection
                </h2>
                <div className="space-y-3">
                  {Object.entries(data.collectionRevenue).map(([colName, rev]) => {
                    const maxRev = Math.max(1, ...Object.values(data.collectionRevenue));
                    const pct = Math.round((rev / maxRev) * 100);
                    return (
                      <div key={colName} className="space-y-1">
                        <div className="flex justify-between text-xs font-semibold">
                          <span>{colName}</span>
                          <span className="font-mono-num">₹{rev.toLocaleString('en-IN')}</span>
                        </div>
                        <div className="h-2.5 bg-[#FAF7F2] border border-[#1F0E06]/10 overflow-hidden">
                          <div
                            className="h-full bg-[#1F0E06]"
                            style={{ width: `${Math.max(2, pct)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {data && tab === 'products' && (
            <div className="space-y-6">
              <form
                onSubmit={handleCreateProduct}
                className="bg-[#FFFFFF] border border-[#1F0E06]/12 p-6 space-y-4"
              >
                <h2 className="font-display text-lg font-extrabold text-[#1F0E06] flex items-center gap-2">
                  <Plus className="w-4 h-4" /> Add New Streetwear Product
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  <input
                    type="text"
                    required
                    value={newProdName}
                    onChange={(e) => setNewProdName(e.target.value)}
                    placeholder="Product Name"
                    className="px-3 py-2 border border-[#1F0E06]/25 text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={newProdMal}
                    onChange={(e) => setNewProdMal(e.target.value)}
                    placeholder="Malayalam Script (ഉദാ: പൊളി)"
                    className="px-3 py-2 border border-[#1F0E06]/25 text-sm font-malayalam"
                  />
                  <select
                    value={newProdCol}
                    onChange={(e) => setNewProdCol(e.target.value)}
                    className="px-3 py-2 border border-[#1F0E06]/25 text-sm"
                  >
                    {data.collections.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    required
                    value={newProdPrice}
                    onChange={(e) => setNewProdPrice(e.target.value)}
                    placeholder="Price (INR)"
                    className="px-3 py-2 border border-[#1F0E06]/25 text-sm font-mono-num"
                  />
                  <select
                    value={newProdGsm}
                    onChange={(e) => setNewProdGsm(e.target.value)}
                    className="px-3 py-2 border border-[#1F0E06]/25 text-sm font-mono-num"
                  >
                    <option value="180">180 GSM · Coastal Light</option>
                    <option value="200">200 GSM · Everyday Street</option>
                    <option value="220">220 GSM · Studio Heavy</option>
                    <option value="240">240 GSM · Ultra-Heavy Boxy</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#1F0E06] text-[#C6E385] text-xs font-bold"
                >
                  Publish Product
                </button>
              </form>

              <div className="bg-[#FFFFFF] border border-[#1F0E06]/12 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FAF7F2] border-b border-[#1F0E06]/12">
                    <tr>
                      <th className="p-3">SKU</th>
                      <th className="p-3">Product</th>
                      <th className="p-3">Collection</th>
                      <th className="p-3">Price</th>
                      <th className="p-3">Total Stock</th>
                      <th className="p-3">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.products.map((p) => (
                      <tr key={p.id} className="border-b border-[#1F0E06]/10">
                        <td className="p-3 font-mono-num">{p.sku}</td>
                        <td className="p-3 font-bold">
                          {p.name}{' '}
                          <span className="font-malayalam font-normal text-[#1F0E06]/70">
                            ({p.malayalamScript})
                          </span>
                        </td>
                        <td className="p-3">{p.collectionName}</td>
                        <td className="p-3 font-mono-num">₹{p.price}</td>
                        <td className="p-3 font-mono-num">{p.totalStock}</td>
                        <td className="p-3">
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(p.id)}
                            className="p-1.5 text-[#1F0E06]/60 hover:text-[#1F0E06]"
                            aria-label={`Delete ${p.name}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {data && tab === 'inventory' && (
            <div className="bg-[#FFFFFF] border border-[#1F0E06]/12 p-6 space-y-4">
              <h2 className="font-display text-lg font-extrabold text-[#1F0E06]">
                Variant Inventory Control
              </h2>
              <div className="max-h-[65vh] overflow-y-auto overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FAF7F2] border-b border-[#1F0E06]/12 sticky top-0">
                    <tr>
                      <th className="p-3">Product</th>
                      <th className="p-3">Color</th>
                      <th className="p-3">Size</th>
                      <th className="p-3">Stock</th>
                      <th className="p-3">Update</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.inventory.slice(0, 80).map((inv) => {
                      const prod = data.products.find((p) => p.id === inv.productId);
                      return (
                        <tr key={inv.id} className="border-b border-[#1F0E06]/10">
                          <td className="p-3 font-semibold">{prod?.name || `#${inv.productId}`}</td>
                          <td className="p-3">{inv.color}</td>
                          <td className="p-3 font-mono-num font-bold">{inv.size}</td>
                          <td className="p-3 font-mono-num">{inv.stock}</td>
                          <td className="p-3 flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleUpdateStock(inv.id, inv.stock + 5)}
                              className="px-2 py-1 border border-[#1F0E06]/25 font-mono-num"
                            >
                              +5
                            </button>
                            <button
                              type="button"
                              onClick={() => handleUpdateStock(inv.id, Math.max(0, inv.stock - 1))}
                              className="px-2 py-1 border border-[#1F0E06]/25 font-mono-num"
                            >
                              -1
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {data && tab === 'orders' && (
            <div className="bg-[#FFFFFF] border border-[#1F0E06]/12 p-6 space-y-4">
              <h2 className="font-display text-lg font-extrabold text-[#1F0E06]">
                Orders ({data.orders.length})
              </h2>
              {data.orders.length === 0 ? (
                <p className="text-sm text-[#1F0E06]/65">No orders placed yet.</p>
              ) : (
                <div className="space-y-3">
                  {data.orders.map((order) => (
                    <div
                      key={order.id}
                      className="p-4 border border-[#1F0E06]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1 text-xs">
                        <p className="font-mono-num font-bold text-sm text-[#1F0E06]">
                          {order.orderNumber} · ₹{order.totalAmount.toLocaleString('en-IN')} (
                          {order.paymentMethod.toUpperCase()})
                        </p>
                        <p className="text-[#1F0E06]/75">
                          {order.customerName} ({order.customerEmail}) · {order.shippingAddress.city}
                        </p>
                      </div>
                      <select
                        value={order.orderStatus}
                        onChange={(e) => handleUpdateOrder(order.id, e.target.value)}
                        className="px-3 py-2 border border-[#1F0E06]/25 text-xs font-bold uppercase bg-[#FAF7F2]"
                      >
                        {['placed', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled'].map(
                          (st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          )
                        )}
                      </select>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {data && tab === 'students' && (
            <div className="bg-[#FFFFFF] border border-[#1F0E06]/12 p-6 space-y-4">
              <h2 className="font-display text-lg font-extrabold text-[#1F0E06]">
                Student ID Verification Queue
              </h2>
              {data.studentVerifications.length === 0 ? (
                <p className="text-sm text-[#1F0E06]/65">
                  No student verification submissions yet.
                </p>
              ) : (
                <div className="space-y-4">
                  {data.studentVerifications.map((sv) => (
                    <div key={sv.id} className="p-5 border border-[#1F0E06]/15 space-y-4">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-1 text-xs">
                          <p className="font-display text-base font-bold text-[#1F0E06]">
                            {sv.fullName} (Age {sv.age})
                          </p>
                          <p className="text-[#1F0E06]/80">
                            {sv.institution} {sv.course ? `· ${sv.course}` : ''}
                          </p>
                          <p className="text-[#1F0E06]/60 font-mono-num">
                            {sv.email} · {sv.phone}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleViewStudentDoc(sv.id)}
                            className="px-3 py-2 border border-[#1F0E06]/25 text-xs font-bold inline-flex items-center gap-1.5"
                          >
                            <Eye className="w-3.5 h-3.5" /> View ID Document
                          </button>
                          <span className="px-2.5 py-1 bg-[#E8DCCB] text-[#1F0E06] text-xs font-bold uppercase">
                            {sv.status}
                          </span>
                        </div>
                      </div>

                      {sv.couponCode && (
                        <p className="text-xs font-mono-num font-bold text-[#1F0E06]">
                          Issued Coupon: {sv.couponCode} ({sv.discountPercent}% OFF)
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#1F0E06]/10 text-xs">
                        <label className="flex items-center gap-1.5">
                          <span>Discount %:</span>
                          <input
                            type="number"
                            min={20}
                            max={30}
                            value={studentDiscountPct[sv.id] ?? sv.discountPercent ?? 25}
                            onChange={(e) =>
                              setStudentDiscountPct((p) => ({
                                ...p,
                                [sv.id]: Number(e.target.value),
                              }))
                            }
                            className="w-16 px-2 py-1 border border-[#1F0E06]/25 font-mono-num"
                          />
                        </label>
                        <label className="flex items-center gap-1.5">
                          <span>Validity (Days):</span>
                          <input
                            type="number"
                            min={7}
                            max={365}
                            value={studentExpiryDays[sv.id] ?? 60}
                            onChange={(e) =>
                              setStudentExpiryDays((p) => ({
                                ...p,
                                [sv.id]: Number(e.target.value),
                              }))
                            }
                            className="w-16 px-2 py-1 border border-[#1F0E06]/25 font-mono-num"
                          />
                        </label>
                        <label className="flex items-center gap-1.5">
                          <span>Max Uses:</span>
                          <input
                            type="number"
                            min={1}
                            max={20}
                            value={studentMaxUses[sv.id] ?? 3}
                            onChange={(e) =>
                              setStudentMaxUses((p) => ({
                                ...p,
                                [sv.id]: Number(e.target.value),
                              }))
                            }
                            className="w-14 px-2 py-1 border border-[#1F0E06]/25 font-mono-num"
                          />
                        </label>
                        <label className="flex items-center gap-1.5 flex-1 min-w-[180px]">
                          <span>Note:</span>
                          <input
                            type="text"
                            placeholder="Optional approval / rejection note"
                            value={studentNotes[sv.id] ?? sv.adminNotes ?? ''}
                            onChange={(e) =>
                              setStudentNotes((p) => ({
                                ...p,
                                [sv.id]: e.target.value,
                              }))
                            }
                            className="w-full px-2 py-1 border border-[#1F0E06]/25"
                          />
                        </label>
                        <div className="ml-auto flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleReviewStudent(sv.id, 'approved')}
                            className="px-4 py-1.5 bg-[#C6E385] text-[#1F0E06] font-bold"
                          >
                            Approve & Issue Coupon
                          </button>
                          <button
                            type="button"
                            onClick={() => handleReviewStudent(sv.id, 'rejected')}
                            className="px-4 py-1.5 bg-[#1F0E06] text-[#FFFFFF] font-bold"
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {data && tab === 'coupons' && (
            <div className="space-y-6">
              <form
                onSubmit={handleCreateCoupon}
                className="bg-[#FFFFFF] border border-[#1F0E06]/12 p-6 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end"
              >
                <div>
                  <label className="block text-xs font-bold mb-1">Code</label>
                  <input
                    type="text"
                    required
                    value={newCouponCode}
                    onChange={(e) => setNewCouponCode(e.target.value)}
                    placeholder="FEST20"
                    className="w-full px-3 py-2 border border-[#1F0E06]/25 text-xs font-mono-num uppercase"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Type</label>
                  <select
                    value={newCouponType}
                    onChange={(e) => setNewCouponType(e.target.value as any)}
                    className="w-full px-3 py-2 border border-[#1F0E06]/25 text-xs"
                  >
                    <option value="percent">Percent (%)</option>
                    <option value="fixed">Fixed (₹)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Value</label>
                  <input
                    type="number"
                    required
                    value={newCouponVal}
                    onChange={(e) => setNewCouponVal(e.target.value)}
                    className="w-full px-3 py-2 border border-[#1F0E06]/25 text-xs font-mono-num"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Max Uses</label>
                  <input
                    type="number"
                    required
                    value={newCouponMaxUses}
                    onChange={(e) => setNewCouponMaxUses(e.target.value)}
                    className="w-full px-3 py-2 border border-[#1F0E06]/25 text-xs font-mono-num"
                  />
                </div>
                <button
                  type="submit"
                  className="py-2.5 px-4 bg-[#1F0E06] text-[#C6E385] text-xs font-bold"
                >
                  Create Coupon
                </button>
              </form>

              <div className="bg-[#FFFFFF] border border-[#1F0E06]/12 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FAF7F2] border-b border-[#1F0E06]/12">
                    <tr>
                      <th className="p-3">Code</th>
                      <th className="p-3">Discount</th>
                      <th className="p-3">Usage</th>
                      <th className="p-3">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.coupons.map((c) => (
                      <tr key={c.id} className="border-b border-[#1F0E06]/10">
                        <td className="p-3 font-mono-num font-bold">{c.code}</td>
                        <td className="p-3 font-mono-num">
                          {c.discountType === 'percent'
                            ? `${c.discountValue}%`
                            : `₹${c.discountValue}`}
                        </td>
                        <td className="p-3 font-mono-num">
                          {c.usedCount} / {c.maxUses}
                        </td>
                        <td className="p-3">
                          <button
                            type="button"
                            onClick={() => handleToggleCoupon(c)}
                            className={`px-2.5 py-1 text-[11px] font-bold ${
                              c.isActive
                                ? 'bg-[#C6E385] text-[#1F0E06]'
                                : 'bg-[#E8DCCB] text-[#1F0E06]'
                            }`}
                          >
                            {c.isActive ? 'Active' : 'Paused'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {data && tab === 'customers' && (
            <div className="bg-[#FFFFFF] border border-[#1F0E06]/12 p-6 space-y-4">
              <h2 className="font-display text-lg font-extrabold text-[#1F0E06]">
                Registered Customers ({data.customers.length})
              </h2>
              {data.customers.length === 0 ? (
                <p className="text-sm text-[#1F0E06]/65">No registered customers yet.</p>
              ) : (
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FAF7F2] border-b border-[#1F0E06]/12">
                    <tr>
                      <th className="p-3">Name</th>
                      <th className="p-3">Email</th>
                      <th className="p-3">Phone</th>
                      <th className="p-3">Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.customers.map((c) => (
                      <tr key={c.id} className="border-b border-[#1F0E06]/10">
                        <td className="p-3 font-bold">{c.name}</td>
                        <td className="p-3">{c.email}</td>
                        <td className="p-3 font-mono-num">{c.phone || '—'}</td>
                        <td className="p-3 font-mono-num">
                          {new Date(c.createdAt).toLocaleDateString('en-IN')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {data && tab === 'banners' && (
            <div className="space-y-4">
              {data.banners.map((b) => (
                <div key={b.id} className="bg-[#FFFFFF] border border-[#1F0E06]/12 p-6 space-y-3">
                  <p className="text-xs font-bold uppercase text-[#1F0E06]/60">Slot: {b.slot}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={b.kicker}
                      onChange={(e) =>
                        setData((d) =>
                          d
                            ? {
                                ...d,
                                banners: d.banners.map((x) =>
                                  x.id === b.id ? { ...x, kicker: e.target.value } : x
                                ),
                              }
                            : d
                        )
                      }
                      className="px-3 py-2 border border-[#1F0E06]/25 text-xs"
                    />
                    <input
                      type="text"
                      value={b.headline}
                      onChange={(e) =>
                        setData((d) =>
                          d
                            ? {
                                ...d,
                                banners: d.banners.map((x) =>
                                  x.id === b.id ? { ...x, headline: e.target.value } : x
                                ),
                              }
                            : d
                        )
                      }
                      className="px-3 py-2 border border-[#1F0E06]/25 text-xs font-bold"
                    />
                  </div>
                  <input
                    type="text"
                    value={b.subheadline}
                    onChange={(e) =>
                      setData((d) =>
                        d
                          ? {
                              ...d,
                              banners: d.banners.map((x) =>
                                x.id === b.id ? { ...x, subheadline: e.target.value } : x
                              ),
                            }
                          : d
                      )
                    }
                    className="w-full px-3 py-2 border border-[#1F0E06]/25 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => handleSaveBanner(b)}
                    className="px-4 py-2 bg-[#1F0E06] text-[#C6E385] text-xs font-bold"
                  >
                    Save Banner
                  </button>
                </div>
              ))}
            </div>
          )}

          {data && tab === 'reviews' && (
            <div className="space-y-6">
              <div className="bg-[#FFFFFF] border border-[#1F0E06]/12 p-6 space-y-4">
                <h2 className="font-display text-lg font-extrabold text-[#1F0E06]">
                  Review Moderation ({data.reviews.length})
                </h2>
                {data.reviews.map((r) => (
                  <div
                    key={r.id}
                    className="p-4 border border-[#1F0E06]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1 text-xs">
                      <p className="font-bold text-[#1F0E06]">
                        {r.title} ({r.rating}★) · {r.productName}
                      </p>
                      <p className="text-[#1F0E06]/75">{r.comment}</p>
                      <p className="text-[#1F0E06]/55">
                        {r.authorName} · {r.authorCity}
                      </p>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleReviewModeration(r.id, 'approved')}
                        className={`px-3 py-1.5 text-xs font-bold ${
                          r.status === 'approved'
                            ? 'bg-[#C6E385] text-[#1F0E06]'
                            : 'border border-[#1F0E06]/20'
                        }`}
                      >
                        Approved
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReviewModeration(r.id, 'hidden')}
                        className={`px-3 py-1.5 text-xs font-bold ${
                          r.status === 'hidden'
                            ? 'bg-[#1F0E06] text-[#FFFFFF]'
                            : 'border border-[#1F0E06]/20'
                        }`}
                      >
                        Hide
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Private Student Document Preview Modal */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#1F0E06]/65"
            onClick={() => {
              URL.revokeObjectURL(previewDoc.url);
              setPreviewDoc(null);
            }}
          />
          <div className="relative bg-[#FFFFFF] max-w-2xl w-full p-4 border border-[#1F0E06]/20 shadow-2xl">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#1F0E06]/10">
              <h3 className="font-display text-sm font-bold">Student ID Document (Admin Only)</h3>
              <button
                type="button"
                onClick={() => {
                  URL.revokeObjectURL(previewDoc.url);
                  setPreviewDoc(null);
                }}
                className="p-1.5 border border-[#1F0E06]/20"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {previewDoc.mime === 'application/pdf' ? (
              <iframe
                src={previewDoc.url}
                title="Uploaded student ID PDF"
                className="w-full h-[70vh] bg-[#FAF7F2] border border-[#1F0E06]/10"
              />
            ) : (
              <img
                src={previewDoc.url}
                alt="Uploaded student ID"
                className="w-full max-h-[70vh] object-contain bg-[#FAF7F2]"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
};
