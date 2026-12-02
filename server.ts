import 'dotenv/config';
import crypto from 'crypto';
import express, { NextFunction, Request, Response } from 'express';
import fs from 'fs';
import multer from 'multer';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  COLLECTIONS_DATA,
  UPLOAD_DIR,
  db,
  getAllBanners,
  getAllCoupons,
  getAllReviews,
  getAllStudentVerifications,
  getProductInventory,
  getPublicUser,
  getUserAddresses,
  hashPassword,
  initDatabase,
  mapOrderRow,
  mapProductRow,
  verifyPassword,
} from './server/db';

initDatabase();

const PORT = 3000;
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

interface AuthPayload {
  userId: number;
  email: string;
  role: 'customer' | 'admin';
  exp: number;
}

interface AuthedRequest extends Request {
  user?: AuthPayload;
}

function signToken(payload: Omit<AuthPayload, 'exp'>): string {
  const fullPayload: AuthPayload = {
    ...payload,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
  };
  const body = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  return `${body}.${sig}`;
}

function verifyToken(token: string): AuthPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const decoded = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as AuthPayload;
    if (!decoded.exp || decoded.exp < Date.now()) return null;
    return decoded;
  } catch {
    return null;
  }
}

function attachOptionalUser(req: AuthedRequest, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (header?.startsWith('Bearer ')) {
    const token = header.slice(7).trim();
    const payload = verifyToken(token);
    if (payload) req.user = payload;
  }
  next();
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  attachOptionalUser(req, res, () => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    next();
  });
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  requireAuth(req, res, () => {
    if (req.user?.role !== 'admin') {
      res.status(403).json({ error: 'Administrator privileges required' });
      return;
    }
    next();
  });
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, PNG, WebP, or PDF files under 5MB are allowed'));
    }
  },
});

function validateCouponServer(code: string, subtotal: number) {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return { valid: false, reason: 'Coupon code is required' } as const;
  const coupon = db.prepare('SELECT * FROM coupons WHERE UPPER(code) = ?').get(normalized) as any;
  if (!coupon || !coupon.isActive) {
    return { valid: false, reason: 'Invalid or inactive coupon code' } as const;
  }
  if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() < Date.now()) {
    return { valid: false, reason: 'This coupon has expired' } as const;
  }
  if (coupon.usedCount >= coupon.maxUses) {
    return { valid: false, reason: 'Coupon usage limit reached' } as const;
  }
  if (subtotal < coupon.minOrderAmount) {
    return {
      valid: false,
      reason: `Minimum order of ₹${coupon.minOrderAmount} required for this code`,
    } as const;
  }

  let discountAmount = 0;
  if (coupon.discountType === 'percent') {
    discountAmount = Math.round((subtotal * coupon.discountValue) / 100);
  } else {
    discountAmount = Math.min(subtotal, coupon.discountValue);
  }
  return { valid: true, coupon, discountAmount } as const;
}

function safeResolveUpload(filename: string): string | null {
  const cleanName = path.basename(filename);
  const resolved = path.resolve(UPLOAD_DIR, cleanName);
  if (!resolved.startsWith(UPLOAD_DIR + path.sep)) return null;
  return resolved;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '2mb' }));

  // SEO: Sitemap & Robots
  app.get('/sitemap.xml', (req, res) => {
    const baseUrl =
      process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL'
        ? process.env.APP_URL.replace(/\/$/, '')
        : `${req.protocol}://${req.get('host')}`;
    const staticPaths = [
      '/',
      '/shop',
      '/new-arrivals',
      '/best-sellers',
      '/collections',
      '/student-offers',
      '/student-verification',
      '/about',
      '/contact',
      '/faq',
      '/size-guide',
      '/track-order',
      '/shipping-policy',
      '/return-policy',
      '/privacy-policy',
      '/terms',
    ];
    const products = db.prepare('SELECT slug FROM products').all() as { slug: string }[];
    const collectionUrls = COLLECTIONS_DATA.map((c) => `/collections/${c.slug}`);
    const productUrls = products.map((p) => `/product/${p.slug}`);
    const allUrls = [...staticPaths, ...collectionUrls, ...productUrls];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls
  .map(
    (u) => `  <url>
    <loc>${baseUrl}${u}</loc>
    <changefreq>weekly</changefreq>
  </url>`
  )
  .join('\n')}
</urlset>`;
    res.header('Content-Type', 'application/xml');
    res.send(xml);
  });

  app.get('/robots.txt', (req, res) => {
    const baseUrl =
      process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL'
        ? process.env.APP_URL.replace(/\/$/, '')
        : `${req.protocol}://${req.get('host')}`;
    res.header('Content-Type', 'text/plain');
    res.send(`User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${baseUrl}/sitemap.xml\n`);
  });

  // Payment gateway status check (never exposes secret)
  app.get('/api/config/payments', (_req, res) => {
    const keyId = process.env.RAZORPAY_KEY_ID || '';
    const keySecret = process.env.RAZORPAY_KEY_SECRET || '';
    const razorpayConfigured = Boolean(keyId.trim() && keySecret.trim());
    res.json({
      razorpayConfigured,
      razorpayKeyId: razorpayConfigured ? keyId : null,
      codAvailable: true,
      freeShippingThreshold: 799,
      standardShippingFee: 79,
    });
  });

  // Public Storefront APIs
  app.get('/api/storefront', (_req, res) => {
    const rows = db.prepare('SELECT * FROM products ORDER BY id ASC').all();
    const products = rows.map(mapProductRow);
    const banners = getAllBanners().filter((b) => b.isActive);
    const reviews = getAllReviews(false);
    res.json({
      collections: COLLECTIONS_DATA,
      products,
      banners,
      reviews,
    });
  });

  app.get('/api/products', (req, res) => {
    const rows = db.prepare('SELECT * FROM products ORDER BY id ASC').all();
    let products = rows.map(mapProductRow);

    const { collection, color, size, fit, gsm, search, sort, newArrivals, bestSellers, maxPrice } =
      req.query as Record<string, string | undefined>;

    if (collection && collection !== 'all') {
      products = products.filter((p) => p.collectionSlug === collection);
    }
    if (newArrivals === 'true') {
      products = products.filter((p) => p.isNewArrival);
    }
    if (bestSellers === 'true') {
      products = products.filter((p) => p.isBestSeller);
    }
    if (color && color !== 'all') {
      products = products.filter((p) => p.colors.includes(color as any));
    }
    if (size && size !== 'all') {
      products = products.filter((p) => p.sizes.includes(size as any));
    }
    if (fit && fit !== 'all') {
      products = products.filter((p) => p.fits.includes(fit as any));
    }
    if (gsm && gsm !== 'all' && !Number.isNaN(Number(gsm))) {
      products = products.filter((p) => p.gsm === Number(gsm));
    }
    if (maxPrice && !Number.isNaN(Number(maxPrice))) {
      products = products.filter((p) => p.price <= Number(maxPrice));
    }
    if (search?.trim()) {
      const q = search.trim().toLowerCase();
      products = products.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.malayalamScript.toLowerCase().includes(q) ||
          p.collectionName.toLowerCase().includes(q) ||
          p.subtitle.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }

    if (sort === 'price-asc') {
      products.sort((a, b) => a.price - b.price);
    } else if (sort === 'price-desc') {
      products.sort((a, b) => b.price - a.price);
    } else if (sort === 'newest') {
      products.sort((a, b) => Number(b.isNewArrival) - Number(a.isNewArrival) || b.id - a.id);
    } else {
      products.sort((a, b) => Number(b.isBestSeller) - Number(a.isBestSeller) || b.rating - a.rating);
    }

    res.json({ products });
  });

  app.get('/api/products/:slug', (req, res) => {
    const row = db.prepare('SELECT * FROM products WHERE slug = ?').get(req.params.slug);
    if (!row) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }
    const product = mapProductRow(row);
    const inventory = getProductInventory(product.id);
    const reviews = db
      .prepare("SELECT * FROM reviews WHERE productId = ? AND status = 'approved' ORDER BY createdAt DESC")
      .all(product.id) as any[];
    const relatedRows = db
      .prepare('SELECT * FROM products WHERE id != ? ORDER BY (collectionSlug = ?) DESC, isBestSeller DESC LIMIT 4')
      .all(product.id, product.collectionSlug);
    res.json({
      product,
      inventory,
      reviews: reviews.map((r) => ({ ...r, verifiedPurchase: Boolean(r.verifiedPurchase) })),
      related: relatedRows.map(mapProductRow),
    });
  });

  app.post('/api/products/:slug/reviews', (req, res) => {
    const product = db.prepare('SELECT id FROM products WHERE slug = ?').get(req.params.slug) as
      | { id: number }
      | undefined;
    if (!product) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }
    const { authorName, authorCity, rating, title, comment } = req.body || {};
    if (!authorName?.trim() || !title?.trim() || !comment?.trim()) {
      res.status(400).json({ error: 'Name, headline, and review comment are required' });
      return;
    }
    const safeRating = Math.min(5, Math.max(1, Number(rating) || 5));
    const info = db
      .prepare(
        `INSERT INTO reviews (productId, authorName, authorCity, rating, title, comment, verifiedPurchase, status)
         VALUES (?, ?, ?, ?, ?, ?, 0, 'approved')`
      )
      .run(product.id, authorName.trim(), (authorCity || 'Kerala').trim(), safeRating, title.trim(), comment.trim());

    const created = db.prepare('SELECT * FROM reviews WHERE id = ?').get(info.lastInsertRowid) as any;
    res.status(201).json({ review: { ...created, verifiedPurchase: Boolean(created.verifiedPurchase) } });
  });

  // Auth Routes
  app.post('/api/auth/register', (req, res) => {
    const { name, email, phone, password } = req.body || {};
    if (!name?.trim() || !email?.trim() || !password || String(password).length < 6) {
      res.status(400).json({ error: 'Name, valid email, and password (6+ chars) are required' });
      return;
    }
    const cleanEmail = String(email).trim().toLowerCase();
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail);
    if (existing) {
      res.status(409).json({ error: 'An account with this email already exists' });
      return;
    }
    const { hash } = hashPassword(String(password));
    const info = db
      .prepare('INSERT INTO users (name, email, phone, passwordHash, role) VALUES (?, ?, ?, ?, ?)')
      .run(String(name).trim(), cleanEmail, String(phone || '').trim(), hash, 'customer');
    const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(info.lastInsertRowid) as any;
    const token = signToken({ userId: userRow.id, email: userRow.email, role: userRow.role });
    res.status(201).json({ user: getPublicUser(userRow), token });
  });

  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body || {};
    if (!email?.trim() || !password) {
      res.status(400).json({ error: 'Email and password are required' });
      return;
    }
    const cleanEmail = String(email).trim().toLowerCase();
    const userRow = db.prepare('SELECT * FROM users WHERE email = ?').get(cleanEmail) as any;
    if (!userRow || !verifyPassword(String(password), userRow.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }
    const token = signToken({ userId: userRow.id, email: userRow.email, role: userRow.role });
    res.json({ user: getPublicUser(userRow), token });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res) => {
    const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user!.userId) as any;
    if (!userRow) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    const addresses = getUserAddresses(userRow.id);
    const orderRows = db
      .prepare('SELECT * FROM orders WHERE userId = ? OR LOWER(customerEmail) = LOWER(?) ORDER BY createdAt DESC')
      .all(userRow.id, userRow.email);
    const studentRecord = db
      .prepare('SELECT * FROM student_verifications WHERE userId = ? OR LOWER(email) = LOWER(?) ORDER BY createdAt DESC LIMIT 1')
      .get(userRow.id, userRow.email);
    res.json({
      user: getPublicUser(userRow),
      addresses,
      orders: orderRows.map(mapOrderRow),
      studentVerification: studentRecord || null,
    });
  });

  app.post('/api/account/addresses', requireAuth, (req: AuthedRequest, res) => {
    const { fullName, phone, line1, line2, city, state, pincode, isDefault } = req.body || {};
    if (!fullName?.trim() || !phone?.trim() || !line1?.trim() || !city?.trim() || !pincode?.trim()) {
      res.status(400).json({ error: 'Full name, phone, street address, city, and pincode are required' });
      return;
    }
    if (isDefault) {
      db.prepare('UPDATE addresses SET isDefault = 0 WHERE userId = ?').run(req.user!.userId);
    }
    const info = db
      .prepare(
        `INSERT INTO addresses (userId, fullName, phone, line1, line2, city, state, pincode, isDefault)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        req.user!.userId,
        fullName.trim(),
        phone.trim(),
        line1.trim(),
        (line2 || '').trim(),
        city.trim(),
        (state || 'Kerala').trim(),
        pincode.trim(),
        isDefault ? 1 : 0
      );
    res.status(201).json({ address: db.prepare('SELECT * FROM addresses WHERE id = ?').get(info.lastInsertRowid) });
  });

  app.delete('/api/account/addresses/:id', requireAuth, (req: AuthedRequest, res) => {
    const info = db
      .prepare('DELETE FROM addresses WHERE id = ? AND userId = ?')
      .run(Number(req.params.id), req.user!.userId);
    if (info.changes === 0) {
      res.status(404).json({ error: 'Address not found' });
      return;
    }
    res.json({ deleted: true });
  });

  // Admin Auth Status & First-Run Bootstrap Claim
  app.get('/api/auth/admin/status', (_req, res) => {
    const adminRow = db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'admin'").get() as { c: number };
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    res.json({
      hasAdmin: adminRow.c > 0,
      passcodeConfigured: envPasscode.length > 0,
    });
  });

  app.post('/api/auth/admin/claim', (req, res) => {
    const { name, email, password, passcode } = req.body || {};
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();

    if (envPasscode.length > 0) {
      const provided = String(passcode || '');
      const a = Buffer.from(provided);
      const b = Buffer.from(envPasscode);
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        res.status(401).json({ error: 'Invalid admin passcode' });
        return;
      }
      const cleanEmail = String(email || 'admin@tr1ild.in').trim().toLowerCase();
      let adminUser = db.prepare('SELECT * FROM users WHERE email = ?').get(cleanEmail) as any;
      if (!adminUser) {
        const { hash } = hashPassword(String(password || crypto.randomBytes(16).toString('hex')));
        const info = db
          .prepare('INSERT INTO users (name, email, phone, passwordHash, role) VALUES (?, ?, ?, ?, ?)')
          .run(String(name || 'TR1ILD Admin').trim(), cleanEmail, '', hash, 'admin');
        adminUser = db.prepare('SELECT * FROM users WHERE id = ?').get(info.lastInsertRowid);
      } else if (adminUser.role !== 'admin') {
        db.prepare("UPDATE users SET role = 'admin' WHERE id = ?").run(adminUser.id);
        adminUser.role = 'admin';
      }
      const token = signToken({ userId: adminUser.id, email: adminUser.email, role: 'admin' });
      res.json({ user: getPublicUser(adminUser), token });
      return;
    }

    const adminCount = (db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'admin'").get() as { c: number }).c;
    if (adminCount > 0) {
      res.status(403).json({ error: 'Admin account already claimed. Sign in with your admin email and password.' });
      return;
    }

    if (!name?.trim() || !email?.trim() || !password || String(password).length < 8) {
      res.status(400).json({ error: 'Name, email, and a strong password (8+ chars) are required to claim admin access.' });
      return;
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const { hash } = hashPassword(String(password));
    const existing = db.prepare('SELECT * FROM users WHERE email = ?').get(cleanEmail) as any;
    let adminUser: any;
    if (existing) {
      db.prepare("UPDATE users SET passwordHash = ?, role = 'admin', name = ? WHERE id = ?").run(
        hash,
        String(name).trim(),
        existing.id
      );
      adminUser = db.prepare('SELECT * FROM users WHERE id = ?').get(existing.id);
    } else {
      const info = db
        .prepare('INSERT INTO users (name, email, phone, passwordHash, role) VALUES (?, ?, ?, ?, ?)')
        .run(String(name).trim(), cleanEmail, '', hash, 'admin');
      adminUser = db.prepare('SELECT * FROM users WHERE id = ?').get(info.lastInsertRowid);
    }
    const token = signToken({ userId: adminUser.id, email: adminUser.email, role: 'admin' });
    res.status(201).json({ user: getPublicUser(adminUser), token });
  });

  // Coupons Validation
  app.post('/api/coupons/validate', (req, res) => {
    const { code, subtotal } = req.body || {};
    const result = validateCouponServer(String(code || ''), Number(subtotal) || 0);
    if (!result.valid) {
      res.status(400).json({ error: result.reason });
      return;
    }
    res.json({
      valid: true,
      code: result.coupon.code,
      discountType: result.coupon.discountType,
      discountValue: result.coupon.discountValue,
      discountAmount: result.discountAmount,
    });
  });

  // Student ID Verification Submission (Multipart Secure Upload)
  app.post(
    '/api/student-verifications',
    attachOptionalUser,
    upload.single('idDocument'),
    (req: AuthedRequest, res) => {
      try {
        const { fullName, age, institution, course, email, phone } = req.body || {};
        const numericAge = Number(age);
        if (!fullName?.trim() || !institution?.trim() || !email?.trim() || !phone?.trim()) {
          res.status(400).json({ error: 'All student details are required' });
          return;
        }
        if (Number.isNaN(numericAge) || numericAge < 15 || numericAge > 22) {
          res.status(400).json({ error: 'Student offer is strictly valid for students aged 15 to 22' });
          return;
        }
        if (!req.file) {
          res.status(400).json({ error: 'Please upload a valid school, college, or institute ID document' });
          return;
        }

        const extMap: Record<string, string> = {
          'image/jpeg': '.jpg',
          'image/png': '.png',
          'image/webp': '.webp',
          'application/pdf': '.pdf',
        };
        const ext = extMap[req.file.mimetype] || '.bin';
        const storedFileName = `stuid_${crypto.randomUUID()}${ext}`;
        const resolved = safeResolveUpload(storedFileName);
        if (!resolved) {
          res.status(400).json({ error: 'Invalid upload destination' });
          return;
        }
        fs.writeFileSync(resolved, req.file.buffer);

        const info = db
          .prepare(
            `INSERT INTO student_verifications
             (userId, fullName, age, institution, course, email, phone, idFileName, idMimeType, status, discountPercent)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', 25)`
          )
          .run(
            req.user?.userId || null,
            fullName.trim(),
            numericAge,
            institution.trim(),
            (course || '').trim(),
            email.trim().toLowerCase(),
            phone.trim(),
            storedFileName,
            req.file.mimetype
          );

        const record = db
          .prepare('SELECT id, fullName, age, institution, course, email, phone, status, discountPercent, couponCode, createdAt FROM student_verifications WHERE id = ?')
          .get(info.lastInsertRowid);
        res.status(201).json({ verification: record });
      } catch (err: any) {
        res.status(400).json({ error: err?.message || 'Unable to process student verification' });
      }
    }
  );

  app.get('/api/student-verifications/status', (req, res) => {
    const email = String(req.query.email || '').trim().toLowerCase();
    if (!email) {
      res.status(400).json({ error: 'Email is required to check verification status' });
      return;
    }
    const row = db
      .prepare(
        `SELECT sv.id, sv.fullName, sv.age, sv.institution, sv.course, sv.email, sv.status,
                sv.discountPercent, sv.couponCode, sv.adminNotes, sv.reviewedAt, sv.createdAt,
                c.expiresAt as couponExpiresAt, c.maxUses as couponMaxUses, c.usedCount as couponUsedCount
         FROM student_verifications sv
         LEFT JOIN coupons c ON c.code = sv.couponCode
         WHERE LOWER(sv.email) = ?
         ORDER BY sv.createdAt DESC LIMIT 1`
      )
      .get(email);
    if (!row) {
      res.status(404).json({ error: 'No verification submission found for this email' });
      return;
    }
    res.json({ verification: row });
  });

  // Checkout & Orders
  app.post('/api/checkout/create-order', attachOptionalUser, async (req: AuthedRequest, res) => {
    try {
      const { customerName, customerEmail, customerPhone, shippingAddress, items, couponCode, paymentMethod } =
        req.body || {};

      if (
        !customerName?.trim() ||
        !customerEmail?.trim() ||
        !customerPhone?.trim() ||
        !shippingAddress?.line1?.trim() ||
        !shippingAddress?.city?.trim() ||
        !shippingAddress?.pincode?.trim()
      ) {
        res.status(400).json({ error: 'Complete shipping address and contact details are required' });
        return;
      }

      if (!Array.isArray(items) || items.length === 0) {
        res.status(400).json({ error: 'Your cart is empty' });
        return;
      }

      if (paymentMethod !== 'cod' && paymentMethod !== 'razorpay') {
        res.status(400).json({ error: 'Invalid payment method' });
        return;
      }

      // Server-side pricing & inventory check
      let subtotal = 0;
      const verifiedItems: Array<{
        productId: number;
        productName: string;
        malayalamScript: string;
        color: string;
        size: string;
        fit: string;
        quantity: number;
        unitPrice: number;
        customName: string | null;
      }> = [];

      for (const item of items) {
        const productRow = db.prepare('SELECT * FROM products WHERE id = ?').get(Number(item.productId)) as any;
        if (!productRow) {
          res.status(400).json({ error: 'One or more products are no longer available' });
          return;
        }
        const qty = Math.max(1, Math.min(20, Number(item.quantity) || 1));
        const inv = db
          .prepare('SELECT stock FROM product_inventory WHERE productId = ? AND color = ? AND size = ?')
          .get(productRow.id, String(item.color), String(item.size)) as { stock: number } | undefined;
        if (!inv || inv.stock < qty) {
          res.status(400).json({
            error: `Insufficient stock for ${productRow.name} (${item.color} · ${item.size})`,
          });
          return;
        }
        subtotal += productRow.price * qty;
        verifiedItems.push({
          productId: productRow.id,
          productName: productRow.name,
          malayalamScript: productRow.malayalamScript,
          color: String(item.color),
          size: String(item.size),
          fit: String(item.fit || 'Oversized'),
          quantity: qty,
          unitPrice: productRow.price,
          customName: item.customName ? String(item.customName).slice(0, 40) : null,
        });
      }

      let discountAmount = 0;
      let appliedCouponCode: string | null = null;
      if (couponCode?.trim()) {
        const couponRes = validateCouponServer(String(couponCode), subtotal);
        if (!couponRes.valid) {
          res.status(400).json({ error: couponRes.reason });
          return;
        }
        discountAmount = couponRes.discountAmount;
        appliedCouponCode = couponRes.coupon.code;
      }

      const afterDiscount = Math.max(0, subtotal - discountAmount);
      const shippingFee = afterDiscount >= 799 ? 0 : 79;
      const totalAmount = afterDiscount + shippingFee;

      // If Razorpay selected, check credentials and create real Razorpay order BEFORE saving pending order
      let razorpayOrderId: string | null = null;
      const rzpKeyId = (process.env.RAZORPAY_KEY_ID || '').trim();
      const rzpKeySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();

      if (paymentMethod === 'razorpay') {
        if (!rzpKeyId || !rzpKeySecret) {
          res.status(400).json({
            error:
              'Razorpay online payments require RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in Environment Secrets. Choose Cash on Delivery (COD) or configure Razorpay keys to continue.',
            code: 'RAZORPAY_NOT_CONFIGURED',
          });
          return;
        }

        const rzpAuth = Buffer.from(`${rzpKeyId}:${rzpKeySecret}`).toString('base64');
        const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
          method: 'POST',
          headers: {
            Authorization: `Basic ${rzpAuth}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            amount: totalAmount * 100,
            currency: 'INR',
            receipt: `tr1ild_${Date.now()}`,
          }),
        });
        if (!rzpRes.ok) {
          const errBody = await rzpRes.text();
          res.status(502).json({ error: `Razorpay order creation failed: ${errBody}` });
          return;
        }
        const rzpData = (await rzpRes.json()) as { id: string };
        razorpayOrderId = rzpData.id;
      }

      const orderNumber = `TR1-${Date.now().toString().slice(-6)}-${crypto.randomInt(100, 999)}`;
      const trackingCode = `KCH${crypto.randomInt(1000000, 9999999)}`;

      const createdOrderId = db.transaction(() => {
        const orderInfo = db
          .prepare(
            `INSERT INTO orders (
              orderNumber, userId, customerName, customerEmail, customerPhone,
              shippingAddressJson, subtotal, discountAmount, shippingFee, totalAmount,
              couponCode, paymentMethod, paymentStatus, razorpayOrderId, orderStatus, trackingCode
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          )
          .run(
            orderNumber,
            req.user?.userId || null,
            customerName.trim(),
            customerEmail.trim().toLowerCase(),
            customerPhone.trim(),
            JSON.stringify({
              line1: shippingAddress.line1.trim(),
              line2: (shippingAddress.line2 || '').trim(),
              city: shippingAddress.city.trim(),
              state: (shippingAddress.state || 'Kerala').trim(),
              pincode: shippingAddress.pincode.trim(),
            }),
            subtotal,
            discountAmount,
            shippingFee,
            totalAmount,
            appliedCouponCode,
            paymentMethod,
            paymentMethod === 'cod' ? 'cod_pending' : 'pending',
            razorpayOrderId,
            paymentMethod === 'cod' ? 'confirmed' : 'placed',
            trackingCode
          );

        const orderId = Number(orderInfo.lastInsertRowid);
        const insertItem = db.prepare(
          `INSERT INTO order_items (orderId, productId, productName, malayalamScript, color, size, fit, quantity, unitPrice, customName)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        );
        const deductStock = db.prepare(
          'UPDATE product_inventory SET stock = stock - ? WHERE productId = ? AND color = ? AND size = ? AND stock >= ?'
        );

        for (const vi of verifiedItems) {
          insertItem.run(
            orderId,
            vi.productId,
            vi.productName,
            vi.malayalamScript,
            vi.color,
            vi.size,
            vi.fit,
            vi.quantity,
            vi.unitPrice,
            vi.customName
          );
          if (paymentMethod === 'cod') {
            const upd = deductStock.run(vi.quantity, vi.productId, vi.color, vi.size, vi.quantity);
            if (upd.changes === 0) {
              throw new Error(`Stock exhausted for ${vi.productName}`);
            }
          }
        }

        if (appliedCouponCode && paymentMethod === 'cod') {
          db.prepare('UPDATE coupons SET usedCount = usedCount + 1 WHERE UPPER(code) = ?').run(
            appliedCouponCode.toUpperCase()
          );
        }

        return orderId;
      })();

      const orderRow = db.prepare('SELECT * FROM orders WHERE id = ?').get(createdOrderId);
      res.status(201).json({
        order: mapOrderRow(orderRow),
        razorpay:
          paymentMethod === 'razorpay'
            ? { orderId: razorpayOrderId, amount: totalAmount * 100, currency: 'INR', keyId: rzpKeyId }
            : null,
      });
    } catch (err: any) {
      res.status(400).json({ error: err?.message || 'Unable to place order' });
    }
  });

  app.post('/api/checkout/verify-razorpay', (req, res) => {
    const { orderNumber, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
    const secret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
    if (!secret) {
      res.status(400).json({ error: 'Razorpay secret not configured on server' });
      return;
    }

    const expectedSig = crypto
      .createHmac('sha256', secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const sigBuf = Buffer.from(String(razorpay_signature || ''));
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      res.status(400).json({ error: 'Razorpay payment signature verification failed' });
      return;
    }

    const orderRow = db
      .prepare('SELECT * FROM orders WHERE orderNumber = ? AND razorpayOrderId = ?')
      .get(orderNumber, razorpay_order_id) as any;
    if (!orderRow) {
      res.status(404).json({ error: 'Matching order not found' });
      return;
    }

    db.transaction(() => {
      db.prepare(
        `UPDATE orders SET paymentStatus = 'paid', orderStatus = 'confirmed', razorpayPaymentId = ? WHERE id = ?`
      ).run(razorpay_payment_id, orderRow.id);

      const items = db.prepare('SELECT * FROM order_items WHERE orderId = ?').all(orderRow.id) as any[];
      const deduct = db.prepare(
        'UPDATE product_inventory SET stock = MAX(0, stock - ?) WHERE productId = ? AND color = ? AND size = ?'
      );
      for (const item of items) {
        deduct.run(item.quantity, item.productId, item.color, item.size);
      }
      if (orderRow.couponCode) {
        db.prepare('UPDATE coupons SET usedCount = usedCount + 1 WHERE UPPER(code) = ?').run(
          orderRow.couponCode.toUpperCase()
        );
      }
    })();

    const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderRow.id);
    res.json({ verified: true, order: mapOrderRow(updated) });
  });

  app.get('/api/orders/track', (req, res) => {
    const orderNumber = String(req.query.orderNumber || '').trim().toUpperCase();
    const email = String(req.query.email || '').trim().toLowerCase();
    if (!orderNumber || !email) {
      res.status(400).json({ error: 'Order number and email address are required' });
      return;
    }
    const row = db
      .prepare('SELECT * FROM orders WHERE UPPER(orderNumber) = ? AND LOWER(customerEmail) = ?')
      .get(orderNumber, email);
    if (!row) {
      res.status(404).json({ error: 'No order found matching that Order Number and Email' });
      return;
    }
    res.json({ order: mapOrderRow(row) });
  });

  // Newsletter & Contact
  app.post('/api/newsletter', (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    if (!email || !email.includes('@')) {
      res.status(400).json({ error: 'Please enter a valid email address' });
      return;
    }
    db.prepare('INSERT OR IGNORE INTO newsletter_subscribers (email) VALUES (?)').run(email);
    res.json({ subscribed: true, message: 'Welcome to the TR1ILD drop list.' });
  });

  app.post('/api/contact', (req, res) => {
    const { name, email, topic, message } = req.body || {};
    if (!name?.trim() || !email?.trim() || !message?.trim()) {
      res.status(400).json({ error: 'Name, email, and message are required' });
      return;
    }
    db.prepare('INSERT INTO contact_messages (name, email, topic, message) VALUES (?, ?, ?, ?)').run(
      name.trim(),
      email.trim().toLowerCase(),
      (topic || 'General Inquiry').trim(),
      message.trim()
    );
    res.status(201).json({ sent: true, message: 'Message received. Our Kochi studio team will reply within 24 hours.' });
  });

  // ==================== ADMIN ROUTES ====================
  app.get('/api/admin/overview', requireAdmin, (_req, res) => {
    const orders = db.prepare('SELECT * FROM orders ORDER BY createdAt DESC').all().map(mapOrderRow);
    const totalRevenue = orders
      .filter((o) => o.orderStatus !== 'cancelled')
      .reduce((sum, o) => sum + o.totalAmount, 0);
    const totalCustomers = (db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'customer'").get() as { c: number }).c;
    const products = db.prepare('SELECT * FROM products ORDER BY id ASC').all().map(mapProductRow);
    const inventory = db.prepare('SELECT * FROM product_inventory ORDER BY productId, color, size').all();
    const studentVerifications = getAllStudentVerifications();
    const coupons = getAllCoupons();
    const banners = getAllBanners();
    const reviews = getAllReviews(true);
    const customers = (db.prepare("SELECT * FROM users WHERE role = 'customer' ORDER BY createdAt DESC").all() as any[]).map(
      getPublicUser
    );
    const messages = db.prepare('SELECT * FROM contact_messages ORDER BY createdAt DESC').all();

    // Revenue by collection
    const collectionRevenue: Record<string, number> = {};
    for (const c of COLLECTIONS_DATA) collectionRevenue[c.name] = 0;
    const productById = new Map(products.map((p) => [p.id, p]));
    for (const o of orders) {
      if (o.orderStatus === 'cancelled') continue;
      for (const item of o.items) {
        const p = productById.get(item.productId);
        if (p) {
          collectionRevenue[p.collectionName] =
            (collectionRevenue[p.collectionName] || 0) + item.unitPrice * item.quantity;
        }
      }
    }

    res.json({
      stats: {
        totalRevenue,
        totalOrders: orders.length,
        totalCustomers,
        pendingStudentIds: studentVerifications.filter((s) => s.status === 'pending').length,
        lowStockCount: (inventory as any[]).filter((i) => i.stock <= 5).length,
      },
      collectionRevenue,
      collections: COLLECTIONS_DATA,
      products,
      inventory,
      orders,
      customers,
      studentVerifications,
      coupons,
      banners,
      reviews,
      messages,
    });
  });

  app.post('/api/admin/products', requireAdmin, (req, res) => {
    const {
      name,
      malayalamScript,
      subtitle,
      collectionSlug,
      price,
      compareAtPrice,
      gsm,
      description,
      fabricDetails,
      isNewArrival,
      isBestSeller,
      customizable,
      artworkStyle,
    } = req.body || {};

    if (!name?.trim() || !malayalamScript?.trim() || !collectionSlug || !price) {
      res.status(400).json({ error: 'Name, Malayalam script, collection, and price are required' });
      return;
    }
    const col = COLLECTIONS_DATA.find((c) => c.slug === collectionSlug);
    if (!col) {
      res.status(400).json({ error: 'Invalid collection' });
      return;
    }
    const slug = `${name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')}-${Date.now().toString().slice(-4)}`;
    const sku = `TR1-${Date.now().toString().slice(-5)}`;

    const newId = db.transaction(() => {
      const info = db
        .prepare(
          `INSERT INTO products (
            slug, sku, name, malayalamScript, subtitle, collectionSlug, collectionName,
            price, compareAtPrice, gsm, fitsJson, colorsJson, sizesJson,
            isNewArrival, isBestSeller, customizable, description, fabricDetails, artworkStyle, photoUrl
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          slug,
          sku,
          name.trim(),
          malayalamScript.trim(),
          (subtitle || `${gsm || 220} GSM Heavyweight Streetwear`).trim(),
          col.slug,
          col.name,
          Number(price),
          compareAtPrice ? Number(compareAtPrice) : null,
          Number(gsm) || 220,
          JSON.stringify(['Oversized', 'Regular']),
          JSON.stringify(['Black', 'White', 'Beige', 'Sage Green']),
          JSON.stringify(['S', 'M', 'L', 'XL', 'XXL']),
          isNewArrival ? 1 : 0,
          isBestSeller ? 1 : 0,
          customizable ? 1 : 0,
          (description || 'TR1ILD signature Malayalam streetwear silhouette crafted in Kochi.').trim(),
          (fabricDetails || `${gsm || 220} GSM 100% Super Combed Cotton`).trim(),
          artworkStyle || 'minimal',
          col.image
        );
      const pid = Number(info.lastInsertRowid);
      const insInv = db.prepare('INSERT INTO product_inventory (productId, color, size, stock) VALUES (?, ?, ?, ?)');
      for (const c of ['Black', 'White', 'Beige', 'Sage Green']) {
        for (const s of ['S', 'M', 'L', 'XL', 'XXL']) {
          insInv.run(pid, c, s, 15);
        }
      }
      return pid;
    })();

    const created = db.prepare('SELECT * FROM products WHERE id = ?').get(newId);
    res.status(201).json({ product: mapProductRow(created) });
  });

  app.patch('/api/admin/products/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    const { price, compareAtPrice, isNewArrival, isBestSeller, name, malayalamScript } = req.body || {};
    const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as any;
    if (!existing) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }
    db.prepare(
      `UPDATE products SET
        name = COALESCE(?, name),
        malayalamScript = COALESCE(?, malayalamScript),
        price = COALESCE(?, price),
        compareAtPrice = ?,
        isNewArrival = COALESCE(?, isNewArrival),
        isBestSeller = COALESCE(?, isBestSeller)
       WHERE id = ?`
    ).run(
      name ?? null,
      malayalamScript ?? null,
      price !== undefined ? Number(price) : null,
      compareAtPrice !== undefined ? (compareAtPrice ? Number(compareAtPrice) : null) : existing.compareAtPrice,
      isNewArrival !== undefined ? (isNewArrival ? 1 : 0) : null,
      isBestSeller !== undefined ? (isBestSeller ? 1 : 0) : null,
      id
    );
    res.json({ product: mapProductRow(db.prepare('SELECT * FROM products WHERE id = ?').get(id)) });
  });

  app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    const hasOrders = db.prepare('SELECT COUNT(*) as c FROM order_items WHERE productId = ?').get(id) as { c: number };
    if (hasOrders.c > 0) {
      res.status(400).json({ error: 'Cannot delete a product linked to existing customer orders. Set stock to 0 instead.' });
      return;
    }
    db.prepare('DELETE FROM products WHERE id = ?').run(id);
    res.json({ deleted: true });
  });

  app.patch('/api/admin/inventory/:id', requireAdmin, (req, res) => {
    const stock = Math.max(0, Number(req.body?.stock) || 0);
    db.prepare('UPDATE product_inventory SET stock = ? WHERE id = ?').run(stock, Number(req.params.id));
    res.json({ updated: true, stock });
  });

  app.patch('/api/admin/orders/:id', requireAdmin, (req, res) => {
    const { orderStatus, paymentStatus, trackingCode } = req.body || {};
    const allowedOrder = ['placed', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled'];
    if (orderStatus && !allowedOrder.includes(orderStatus)) {
      res.status(400).json({ error: 'Invalid order status' });
      return;
    }
    db.prepare(
      `UPDATE orders SET
        orderStatus = COALESCE(?, orderStatus),
        paymentStatus = COALESCE(?, paymentStatus),
        trackingCode = COALESCE(?, trackingCode)
       WHERE id = ?`
    ).run(orderStatus ?? null, paymentStatus ?? null, trackingCode ?? null, Number(req.params.id));
    const row = db.prepare('SELECT * FROM orders WHERE id = ?').get(Number(req.params.id));
    res.json({ order: mapOrderRow(row) });
  });

  app.get('/api/admin/student-verifications/:id/document', requireAdmin, (req, res) => {
    const row = db
      .prepare('SELECT idFileName, idMimeType FROM student_verifications WHERE id = ?')
      .get(Number(req.params.id)) as { idFileName: string; idMimeType: string } | undefined;
    if (!row) {
      res.status(404).json({ error: 'Verification record not found' });
      return;
    }
    const resolved = safeResolveUpload(row.idFileName);
    if (!resolved || !fs.existsSync(resolved)) {
      res.status(404).json({ error: 'Document file not found' });
      return;
    }
    res.setHeader('Content-Type', row.idMimeType);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.sendFile(resolved);
  });

  app.patch('/api/admin/student-verifications/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    const { status, discountPercent, expiryDays, maxUses, adminNotes } = req.body || {};
    if (status !== 'approved' && status !== 'rejected') {
      res.status(400).json({ error: 'Status must be approved or rejected' });
      return;
    }

    const record = db.prepare('SELECT * FROM student_verifications WHERE id = ?').get(id) as any;
    if (!record) {
      res.status(404).json({ error: 'Student verification record not found' });
      return;
    }

    const pct = Math.min(30, Math.max(20, Number(discountPercent) || 25));
    const days = Math.max(7, Math.min(365, Number(expiryDays) || 60));
    const uses = Math.max(1, Math.min(20, Number(maxUses) || 3));

    const updated = db.transaction(() => {
      let couponCode = record.couponCode;
      if (status === 'approved') {
        const expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
        if (!couponCode) {
          couponCode = `TR1STU-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
          db.prepare(
            `INSERT INTO coupons (code, discountType, discountValue, minOrderAmount, maxUses, expiresAt, isActive, studentVerificationId)
             VALUES (?, 'percent', ?, 399, ?, ?, 1, ?)`
          ).run(couponCode, pct, uses, expiresAt, id);
        } else {
          db.prepare(
            'UPDATE coupons SET discountValue = ?, minOrderAmount = 399, maxUses = ?, expiresAt = ?, isActive = 1 WHERE code = ?'
          ).run(pct, uses, expiresAt, couponCode);
        }
      } else {
        db.prepare('UPDATE coupons SET isActive = 0 WHERE studentVerificationId = ?').run(id);
      }
      db.prepare(
        `UPDATE student_verifications
         SET status = ?, discountPercent = ?, couponCode = ?, adminNotes = ?, reviewedAt = datetime('now')
         WHERE id = ?`
      ).run(status, pct, status === 'approved' ? couponCode : null, (adminNotes || '').trim(), id);
      return db.prepare('SELECT * FROM student_verifications WHERE id = ?').get(id);
    })();

    res.json({ verification: updated });
  });

  app.post('/api/admin/coupons', requireAdmin, (req, res) => {
    const { code, discountType, discountValue, minOrderAmount, maxUses, expiresAt } = req.body || {};
    if (!code?.trim() || !discountValue) {
      res.status(400).json({ error: 'Coupon code and value are required' });
      return;
    }
    const cleanCode = String(code).trim().toUpperCase();
    const type = discountType === 'fixed' ? 'fixed' : 'percent';
    const val = Math.max(1, Number(discountValue));
    db.prepare(
      `INSERT INTO coupons (code, discountType, discountValue, minOrderAmount, maxUses, expiresAt, isActive)
       VALUES (?, ?, ?, ?, ?, ?, 1)`
    ).run(cleanCode, type, val, Number(minOrderAmount) || 0, Number(maxUses) || 100, expiresAt || null);
    res.status(201).json({ coupons: getAllCoupons() });
  });

  app.patch('/api/admin/coupons/:id', requireAdmin, (req, res) => {
    const isActive = req.body?.isActive ? 1 : 0;
    db.prepare('UPDATE coupons SET isActive = ? WHERE id = ?').run(isActive, Number(req.params.id));
    res.json({ coupons: getAllCoupons() });
  });

  app.patch('/api/admin/banners/:id', requireAdmin, (req, res) => {
    const { kicker, headline, subheadline, ctaLabel, ctaLink, isActive } = req.body || {};
    db.prepare(
      `UPDATE banners SET
        kicker = COALESCE(?, kicker),
        headline = COALESCE(?, headline),
        subheadline = COALESCE(?, subheadline),
        ctaLabel = COALESCE(?, ctaLabel),
        ctaLink = COALESCE(?, ctaLink),
        isActive = COALESCE(?, isActive)
       WHERE id = ?`
    ).run(
      kicker ?? null,
      headline ?? null,
      subheadline ?? null,
      ctaLabel ?? null,
      ctaLink ?? null,
      isActive !== undefined ? (isActive ? 1 : 0) : null,
      Number(req.params.id)
    );
    res.json({ banners: getAllBanners() });
  });

  app.patch('/api/admin/reviews/:id', requireAdmin, (req, res) => {
    const status = req.body?.status;
    if (!['approved', 'pending', 'hidden'].includes(status)) {
      res.status(400).json({ error: 'Invalid review status' });
      return;
    }
    db.prepare('UPDATE reviews SET status = ? WHERE id = ?').run(status, Number(req.params.id));
    res.json({ reviews: getAllReviews(true) });
  });

  // Vite Dev Middleware or Production Static Serving
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TR1ILD server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start TR1ILD server:', err);
  process.exit(1);
});
