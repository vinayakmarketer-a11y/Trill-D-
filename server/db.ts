import Database from 'better-sqlite3';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type {
  Address,
  Banner,
  CollectionInfo,
  Coupon,
  InventoryItem,
  OrderRecord,
  Product,
  ProductColor,
  ProductFit,
  ProductSize,
  Review,
  StudentVerification,
  User,
} from '../src/types';

const DATA_DIR = path.resolve(process.cwd(), 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

export const UPLOAD_DIR = path.resolve(process.cwd(), 'private_uploads', 'student_ids');
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const DB_PATH = path.join(DATA_DIR, 'tr1ild.db');
export const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export const COLLECTIONS_DATA: CollectionInfo[] = [
  {
    slug: 'minimal-malayalam',
    name: 'Minimal Malayalam',
    malayalamTitle: 'മിനിമൽ മലയാളം',
    tagline: 'Clean chest marks in crisp Malayalam letterforms.',
    description:
      'One-word Malayalam typography sculpted for everyday layering. Cut in 200–220 GSM combed cotton with zero visual clutter.',
    image: '/src/assets/images/tee_minimal_black_1795895622883.jpg',
    accentLabel: 'One-Word Essentials',
  },
  {
    slug: 'mood-series',
    name: 'Mood Series',
    malayalamTitle: 'മൂഡ് സീരീസ്',
    tagline: 'Malayalam-English expressions that match campus energy.',
    description:
      'Original bilingual street expressions — Scene Illa, Urakkam, and Full Vibe — built for late nights, studio sprints, and weekend drives.',
    image: '/src/assets/images/tee_mood_sage_1795895623250.jpg',
    accentLabel: 'Campus Rotation',
  },
  {
    slug: 'couple-friends',
    name: 'Couple & Friends',
    malayalamTitle: 'നീയും ഞാനും',
    tagline: 'Coordinated silhouettes made for duos and crews.',
    description:
      'Matching twin-pack tees led by our signature Njan / Nee pair and Nammal crew fit, tailored in unisex proportions.',
    image: '/src/assets/images/tee_njan_nee_duo_1795897085591.jpg',
    accentLabel: 'Duo & Crew Sets',
  },
  {
    slug: 'malayalam-name-tees',
    name: 'Malayalam Name Tees',
    malayalamTitle: 'സ്വന്തം പേര്',
    tagline: 'Your name typeset in original Malayalam script.',
    description:
      'Personalize heavyweight boxy tees with your own Malayalam name or nickname, previewed live before screen-printing in Kochi.',
    image: '/src/assets/images/tee_name_custom_beige_1795895623908.jpg',
    accentLabel: 'Custom Print Studio',
  },
  {
    slug: 'retro-kerala',
    name: 'Retro Kerala',
    malayalamTitle: 'റെട്രോ കേരളം',
    tagline: 'Original art inspired by chaya kadas, kayal & autos.',
    description:
      'Nostalgic coastal illustrations celebrating glass-tumbler chaya kadas, kettuvallam backwaters, and midnight Kerala auto clubs.',
    image: '/src/assets/images/tee_retro_chaya_1795895624777.jpg',
    accentLabel: 'Heritage Graphics',
  },
];

export function hashPassword(password: string, existingSalt?: string): { hash: string; salt: string } {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash: `${salt}:${derived}`, salt };
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, expected] = storedHash.split(':');
  if (!salt || !expected) return false;
  const actual = crypto.scryptSync(password, salt, 64).toString('hex');
  const expectedBuf = Buffer.from(expected, 'hex');
  const actualBuf = Buffer.from(actual, 'hex');
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

export function initDatabase(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT NOT NULL DEFAULT '',
      passwordHash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'customer' CHECK(role IN ('customer', 'admin')),
      createdAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS addresses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      fullName TEXT NOT NULL,
      phone TEXT NOT NULL,
      line1 TEXT NOT NULL,
      line2 TEXT NOT NULL DEFAULT '',
      city TEXT NOT NULL,
      state TEXT NOT NULL DEFAULT 'Kerala',
      pincode TEXT NOT NULL,
      isDefault INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      sku TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      malayalamScript TEXT NOT NULL,
      subtitle TEXT NOT NULL,
      collectionSlug TEXT NOT NULL,
      collectionName TEXT NOT NULL,
      price INTEGER NOT NULL,
      compareAtPrice INTEGER,
      gsm INTEGER NOT NULL,
      fitsJson TEXT NOT NULL,
      colorsJson TEXT NOT NULL,
      sizesJson TEXT NOT NULL,
      isNewArrival INTEGER NOT NULL DEFAULT 0,
      isBestSeller INTEGER NOT NULL DEFAULT 0,
      customizable INTEGER NOT NULL DEFAULT 0,
      description TEXT NOT NULL,
      fabricDetails TEXT NOT NULL,
      artworkStyle TEXT NOT NULL,
      photoUrl TEXT NOT NULL,
      createdAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS product_inventory (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      productId INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      color TEXT NOT NULL,
      size TEXT NOT NULL,
      stock INTEGER NOT NULL DEFAULT 25,
      UNIQUE(productId, color, size)
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      productId INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      authorName TEXT NOT NULL,
      authorCity TEXT NOT NULL,
      rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
      title TEXT NOT NULL,
      comment TEXT NOT NULL,
      verifiedPurchase INTEGER NOT NULL DEFAULT 1,
      status TEXT NOT NULL DEFAULT 'approved' CHECK(status IN ('approved', 'pending', 'hidden')),
      createdAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS student_verifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER REFERENCES users(id) ON DELETE SET NULL,
      fullName TEXT NOT NULL,
      age INTEGER NOT NULL,
      institution TEXT NOT NULL,
      course TEXT NOT NULL DEFAULT '',
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      idFileName TEXT NOT NULL,
      idMimeType TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'approved', 'rejected')),
      discountPercent INTEGER NOT NULL DEFAULT 25,
      couponCode TEXT,
      adminNotes TEXT NOT NULL DEFAULT '',
      reviewedAt TEXT,
      createdAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS coupons (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT NOT NULL UNIQUE,
      discountType TEXT NOT NULL CHECK(discountType IN ('percent', 'fixed')),
      discountValue INTEGER NOT NULL,
      minOrderAmount INTEGER NOT NULL DEFAULT 0,
      maxUses INTEGER NOT NULL DEFAULT 100,
      usedCount INTEGER NOT NULL DEFAULT 0,
      expiresAt TEXT,
      isActive INTEGER NOT NULL DEFAULT 1,
      studentVerificationId INTEGER REFERENCES student_verifications(id) ON DELETE SET NULL,
      createdAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      orderNumber TEXT NOT NULL UNIQUE,
      userId INTEGER REFERENCES users(id) ON DELETE SET NULL,
      customerName TEXT NOT NULL,
      customerEmail TEXT NOT NULL,
      customerPhone TEXT NOT NULL,
      shippingAddressJson TEXT NOT NULL,
      subtotal INTEGER NOT NULL,
      discountAmount INTEGER NOT NULL DEFAULT 0,
      shippingFee INTEGER NOT NULL DEFAULT 0,
      totalAmount INTEGER NOT NULL,
      couponCode TEXT,
      paymentMethod TEXT NOT NULL CHECK(paymentMethod IN ('razorpay', 'cod')),
      paymentStatus TEXT NOT NULL DEFAULT 'pending' CHECK(paymentStatus IN ('pending', 'paid', 'cod_pending', 'failed')),
      razorpayOrderId TEXT,
      razorpayPaymentId TEXT,
      orderStatus TEXT NOT NULL DEFAULT 'placed' CHECK(orderStatus IN ('placed', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled')),
      trackingCode TEXT,
      createdAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      orderId INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      productId INTEGER NOT NULL REFERENCES products(id),
      productName TEXT NOT NULL,
      malayalamScript TEXT NOT NULL,
      color TEXT NOT NULL,
      size TEXT NOT NULL,
      fit TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      unitPrice INTEGER NOT NULL,
      customName TEXT
    );

    CREATE TABLE IF NOT EXISTS banners (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slot TEXT NOT NULL UNIQUE,
      kicker TEXT NOT NULL,
      headline TEXT NOT NULL,
      subheadline TEXT NOT NULL,
      ctaLabel TEXT NOT NULL,
      ctaLink TEXT NOT NULL,
      isActive INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS newsletter_subscribers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      createdAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS contact_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      topic TEXT NOT NULL,
      message TEXT NOT NULL,
      createdAt TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  seedInitialData();
}

function seedInitialData(): void {
  const productCount = (db.prepare('SELECT COUNT(*) as c FROM products').get() as { c: number }).c;
  if (productCount === 0) {
    const insertProduct = db.prepare(`
      INSERT INTO products (
        slug, sku, name, malayalamScript, subtitle, collectionSlug, collectionName,
        price, compareAtPrice, gsm, fitsJson, colorsJson, sizesJson,
        isNewArrival, isBestSeller, customizable, description, fabricDetails, artworkStyle, photoUrl
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const defaultColors = JSON.stringify(['Black', 'White', 'Beige', 'Sage Green']);
    const defaultSizes = JSON.stringify(['S', 'M', 'L', 'XL', 'XXL']);
    const bothFits = JSON.stringify(['Oversized', 'Regular']);

    const initialProducts = [
      {
        slug: 'kochi-vibe-minimal-tee',
        sku: 'TR1-MIN-001',
        name: 'Vibe Minimal Chest Tee',
        malayalamScript: 'വൈബ്',
        subtitle: 'Single-word Malayalam chest mark · 240 GSM Ultra-Heavy Boxy',
        collectionSlug: 'minimal-malayalam',
        collectionName: 'Minimal Malayalam',
        price: 499,
        compareAtPrice: null,
        gsm: 240,
        fitsJson: bothFits,
        colorsJson: JSON.stringify(['Black', 'White', 'Beige', 'Sage Green']),
        sizesJson: defaultSizes,
        isNewArrival: 1,
        isBestSeller: 1,
        customizable: 0,
        description:
          'Cut with an architectural drop-shoulder silhouette and clean left-chest Malayalam typography. Pre-shrunk 240 GSM trending heavyweight combed cotton holds its boxy drape from Fort Kochi sunsets to late-night studio hours.',
        fabricDetails: '240 GSM Ultra-Heavy 100% Super Combed Bio-Washed Cotton · 1.25-inch ribbed collar · Zero shrinkage',
        artworkStyle: 'minimal',
        photoUrl: '/src/assets/images/tee_minimal_black_1795895622883.jpg',
      },
      {
        slug: 'swantham-minimal-tee',
        sku: 'TR1-MIN-002',
        name: 'Swantham Minimal Tee',
        malayalamScript: 'സ്വന്തം',
        subtitle: 'Clean tonal chest print · 200 GSM Street Cotton',
        collectionSlug: 'minimal-malayalam',
        collectionName: 'Minimal Malayalam',
        price: 399,
        compareAtPrice: null,
        gsm: 200,
        fitsJson: bothFits,
        colorsJson: JSON.stringify(['Black', 'Beige', 'White', 'Sage Green']),
        sizesJson: defaultSizes,
        isNewArrival: 0,
        isBestSeller: 1,
        customizable: 0,
        description:
          'Swantham — meaning "ours" — rendered in understated architectural Malayalam strokes. Designed for daily rotation with breathable 200 GSM single-jersey knit.',
        fabricDetails: '200 GSM 100% Combed Ring-Spun Cotton · Soft water-based plastisol print',
        artworkStyle: 'minimal',
        photoUrl: '/src/assets/images/studio_tee_swantham_espresso_1796229107150.jpg',
      },
      {
        slug: 'shari-minimal-tee',
        sku: 'TR1-MIN-003',
        name: 'Shari Everyday Heavy Tee',
        malayalamScript: 'ശരി',
        subtitle: 'Micro Malayalam chest mark · 220 GSM Studio Heavy',
        collectionSlug: 'minimal-malayalam',
        collectionName: 'Minimal Malayalam',
        price: 399,
        compareAtPrice: null,
        gsm: 220,
        fitsJson: bothFits,
        colorsJson: JSON.stringify(['White', 'Black', 'Beige', 'Sage Green']),
        sizesJson: defaultSizes,
        isNewArrival: 1,
        isBestSeller: 0,
        customizable: 0,
        description:
          'Effortless everyday reassurance in one word: Shari. Built in 220 GSM combed cotton with reinforced shoulder taping and a clean boxy hem.',
        fabricDetails: '220 GSM Studio Heavy Combed Cotton · Enzyme washed for ultra-soft handfeel',
        artworkStyle: 'minimal',
        photoUrl: '/src/assets/images/studio_tee_shari_white_1796230107442.jpg',
      },
      {
        slug: 'mood-scene-illa-tee',
        sku: 'TR1-MOD-001',
        name: 'Mood: Scene Illa Heavy Tee',
        malayalamScript: 'സീൻ ഇല്ല',
        subtitle: 'Bilingual Mood Series · 240 GSM Ultra-Heavy Oversized',
        collectionSlug: 'mood-series',
        collectionName: 'Mood Series',
        price: 499,
        compareAtPrice: null,
        gsm: 240,
        fitsJson: bothFits,
        colorsJson: JSON.stringify(['Sage Green', 'Black', 'White', 'Beige']),
        sizesJson: defaultSizes,
        isNewArrival: 1,
        isBestSeller: 1,
        customizable: 0,
        description:
          'Kerala’s universal state of calm. High-density bilingual chest and back composition in trending 240 GSM ultra-heavyweight combed cotton.',
        fabricDetails: '240 GSM Trending Heavyweight French-Terry Feel Cotton · Pre-shrunk boxy drape',
        artworkStyle: 'mood',
        photoUrl: '/src/assets/images/studio_tee_scene_illa_sage_1796229107877.jpg',
      },
      {
        slug: 'mood-urakkam-tee',
        sku: 'TR1-MOD-002',
        name: 'Mood: Urakkam Campus Tee',
        malayalamScript: 'ഉറക്കം',
        subtitle: '8 AM lecture energy · 220 GSM Studio Heavy',
        collectionSlug: 'mood-series',
        collectionName: 'Mood Series',
        price: 499,
        compareAtPrice: null,
        gsm: 220,
        fitsJson: bothFits,
        colorsJson: JSON.stringify(['Black', 'Beige', 'Sage Green', 'White']),
        sizesJson: defaultSizes,
        isNewArrival: 1,
        isBestSeller: 0,
        customizable: 0,
        description:
          'Built for 8 AM college attendance and midnight assignment marathons. Heavyweight 220 GSM combed cotton that wears with clean street structure.',
        fabricDetails: '220 GSM 100% Super Combed Cotton · Double-needle sleeve & bottom hem',
        artworkStyle: 'mood',
        photoUrl: '/src/assets/images/studio_tee_urakkam_black_1796229112918.jpg',
      },
      {
        slug: 'full-vibe-tee',
        sku: 'TR1-MOD-003',
        name: 'Full Vibe Street Tee',
        malayalamScript: 'ഫുൾ വൈബ്',
        subtitle: 'Signature bilingual lockup · 200 GSM Street Cotton',
        collectionSlug: 'mood-series',
        collectionName: 'Mood Series',
        price: 399,
        compareAtPrice: null,
        gsm: 200,
        fitsJson: bothFits,
        colorsJson: JSON.stringify(['Sage Green', 'White', 'Black', 'Beige']),
        sizesJson: defaultSizes,
        isNewArrival: 0,
        isBestSeller: 1,
        customizable: 0,
        description:
          'All energy, zero hesitation. Balanced front graphic and crisp collar proportions designed for effortless campus and weekend styling.',
        fabricDetails: '200 GSM Bio-Washed Combed Cotton · Breathable coastal weight',
        artworkStyle: 'mood',
        photoUrl: '/src/assets/images/studio_tee_full_vibe_sage_1796230106524.jpg',
      },
      {
        slug: 'njan-nee-duo-pack',
        sku: 'TR1-DUO-001',
        name: 'Njan / Nee Duo Edition Tee',
        malayalamScript: 'ഞാൻ · നീ',
        subtitle: 'Coordinated couple & best-friend edition · 220 GSM',
        collectionSlug: 'couple-friends',
        collectionName: 'Couple & Friends',
        price: 499,
        compareAtPrice: null,
        gsm: 220,
        fitsJson: bothFits,
        colorsJson: JSON.stringify(['Beige', 'Sage Green', 'Black', 'White']),
        sizesJson: defaultSizes,
        isNewArrival: 1,
        isBestSeller: 1,
        customizable: 0,
        description:
          'Heavyweight 220 GSM tee featuring complementary "Njan" (ഞാൻ) and "Nee" (നീ) minimalist prints. Built for partners, twins, and inseparable college besties.',
        fabricDetails: '220 GSM Combed Cotton · Unisex sizing across S–XXL',
        artworkStyle: 'duo',
        photoUrl: '/src/assets/images/studio_tee_njan_nee_beige_1796230106951.jpg',
      },
      {
        slug: 'nammal-crew-tee',
        sku: 'TR1-DUO-002',
        name: 'Nammal Crew Edition Tee',
        malayalamScript: 'നമ്മൾ',
        subtitle: 'Squad & college club edition · 200 GSM Street Cotton',
        collectionSlug: 'couple-friends',
        collectionName: 'Couple & Friends',
        price: 399,
        compareAtPrice: null,
        gsm: 200,
        fitsJson: bothFits,
        colorsJson: JSON.stringify(['Sage Green', 'Beige', 'Black', 'White']),
        sizesJson: defaultSizes,
        isNewArrival: 0,
        isBestSeller: 0,
        customizable: 0,
        description:
          'Celebrate the crew that built every memory. Clean geometric Malayalam lockup in breathable 200 GSM cotton.',
        fabricDetails: '200 GSM Combed Cotton · Reinforced neck tape',
        artworkStyle: 'duo',
        photoUrl: '/src/assets/images/studio_tee_nammal_sage_1796230109436.jpg',
      },
      {
        slug: 'custom-malayalam-name-tee',
        sku: 'TR1-CUS-001',
        name: 'Custom Malayalam Name Oversized Tee',
        malayalamScript: 'നിന്റെ പേര്',
        subtitle: 'Live Malayalam script personalization · 240 GSM Heavy Boxy',
        collectionSlug: 'malayalam-name-tees',
        collectionName: 'Malayalam Name Tees',
        price: 499,
        compareAtPrice: null,
        gsm: 240,
        fitsJson: bothFits,
        colorsJson: JSON.stringify(['Beige', 'Black', 'White', 'Sage Green']),
        sizesJson: defaultSizes,
        isNewArrival: 1,
        isBestSeller: 1,
        customizable: 1,
        description:
          'Your name or nickname custom-set in bold contemporary Malayalam calligraphy on our flagship 240 GSM ultra-heavy oversized blank. Preview your exact garment live before ordering.',
        fabricDetails: '240 GSM Ultra-Heavy Combed Cotton · High-opacity matte screen finish',
        artworkStyle: 'name',
        photoUrl: '/src/assets/images/studio_tee_name_beige_1796229108989.jpg',
      },
      {
        slug: 'custom-script-chest-tee',
        sku: 'TR1-CUS-002',
        name: 'Custom Malayalam Pocket-Line Tee',
        malayalamScript: 'പേര്',
        subtitle: 'Subtle personalized Malayalam chest script · 180 GSM Light',
        collectionSlug: 'malayalam-name-tees',
        collectionName: 'Malayalam Name Tees',
        price: 399,
        compareAtPrice: null,
        gsm: 180,
        fitsJson: bothFits,
        colorsJson: JSON.stringify(['White', 'Black', 'Beige', 'Sage Green']),
        sizesJson: defaultSizes,
        isNewArrival: 0,
        isBestSeller: 0,
        customizable: 1,
        description:
          'A lighter 180 GSM coastal silhouette tailored for Kerala’s humid afternoons, carrying your personalized Malayalam script cleanly over the left chest.',
        fabricDetails: '180 GSM Breathable Single Jersey · Soft enzyme wash',
        artworkStyle: 'name',
        photoUrl: '/src/assets/images/studio_tee_peru_white_1796230109891.jpg',
      },
      {
        slug: 'chaya-kada-retro-tee',
        sku: 'TR1-RET-001',
        name: 'Chaya Kada Heritage Tee',
        malayalamScript: 'ചായ കട',
        subtitle: 'Original glass-tumbler artwork · 240 GSM Ultra-Heavy',
        collectionSlug: 'retro-kerala',
        collectionName: 'Retro Kerala',
        price: 499,
        compareAtPrice: null,
        gsm: 240,
        fitsJson: bothFits,
        colorsJson: JSON.stringify(['White', 'Beige', 'Black', 'Sage Green']),
        sizesJson: defaultSizes,
        isNewArrival: 1,
        isBestSeller: 1,
        customizable: 0,
        description:
          'An homage to Kerala’s timeless evening chaya kada conversations on trending 240 GSM boxy cotton. Features original linework paired with retro Malayalam lettering.',
        fabricDetails: '240 GSM Ultra-Heavyweight Cotton · Soft puff-accent print',
        artworkStyle: 'retro-chaya',
        photoUrl: '/src/assets/images/studio_tee_chaya_white_1796229110864.jpg',
      },
      {
        slug: 'kettuvallam-kayal-tee',
        sku: 'TR1-RET-002',
        name: 'Kettuvallam & Kayal Tee',
        malayalamScript: 'കായൽ',
        subtitle: 'Original backwater line illustration · 220 GSM Heavy',
        collectionSlug: 'retro-kerala',
        collectionName: 'Retro Kerala',
        price: 499,
        compareAtPrice: null,
        gsm: 220,
        fitsJson: bothFits,
        colorsJson: JSON.stringify(['Sage Green', 'White', 'Beige', 'Black']),
        sizesJson: defaultSizes,
        isNewArrival: 1,
        isBestSeller: 0,
        customizable: 0,
        description:
          'Inspired by Alleppey’s still backwaters and woven kettuvallam hulls in 220 GSM heavy combed cotton.',
        fabricDetails: '220 GSM 100% Combed Cotton · Bio-washed matte finish',
        artworkStyle: 'retro-kayal',
        photoUrl: '/src/assets/images/studio_tee_kayal_sage_1796229112298.jpg',
      },
      {
        slug: 'kochi-auto-club-tee',
        sku: 'TR1-RET-003',
        name: 'Kerala Auto Club Retro Tee',
        malayalamScript: 'ഓട്ടോ ക്ലബ്',
        subtitle: 'Original street-badge art · 200 GSM Street Cotton',
        collectionSlug: 'retro-kerala',
        collectionName: 'Retro Kerala',
        price: 399,
        compareAtPrice: null,
        gsm: 200,
        fitsJson: bothFits,
        colorsJson: JSON.stringify(['Black', 'White', 'Sage Green', 'Beige']),
        sizesJson: defaultSizes,
        isNewArrival: 0,
        isBestSeller: 1,
        customizable: 0,
        description:
          'Clean vintage crest inspired by midnight rides across Ernakulam and Kozhikode. Original custom-drawn three-wheeler emblem and Malayalam seal.',
        fabricDetails: '200 GSM Combed Cotton · Pre-shrunk unisex cut',
        artworkStyle: 'retro-auto',
        photoUrl: '/src/assets/images/studio_tee_auto_black_1796230112102.jpg',
      },
    ];

    const insertInv = db.prepare(
      'INSERT INTO product_inventory (productId, color, size, stock) VALUES (?, ?, ?, ?)'
    );
    const colors: ProductColor[] = ['Black', 'White', 'Beige', 'Sage Green'];
    const sizes: ProductSize[] = ['S', 'M', 'L', 'XL', 'XXL'];

    const insertAll = db.transaction(() => {
      for (const p of initialProducts) {
        const res = insertProduct.run(
          p.slug,
          p.sku,
          p.name,
          p.malayalamScript,
          p.subtitle,
          p.collectionSlug,
          p.collectionName,
          p.price,
          p.compareAtPrice,
          p.gsm,
          p.fitsJson,
          p.colorsJson,
          p.sizesJson,
          p.isNewArrival,
          p.isBestSeller,
          p.customizable,
          p.description,
          p.fabricDetails,
          p.artworkStyle,
          p.photoUrl
        );
        const productId = Number(res.lastInsertRowid);
        for (const c of colors) {
          for (const s of sizes) {
            insertInv.run(productId, c, s, 18);
          }
        }
      }
    });
    insertAll();
  } else {
    // Sync distinct studio photoUrl, colorway order, ₹399/₹499 pricing, and trending GSM thickness tiers
    const updates: Array<[string, number, number, string, string, string, string]> = [
      ['kochi-vibe-minimal-tee', 499, 240, 'Single-word Malayalam chest mark · 240 GSM Ultra-Heavy Boxy', '240 GSM Ultra-Heavy 100% Super Combed Bio-Washed Cotton · 1.25-inch ribbed collar · Zero shrinkage', '/src/assets/images/tee_minimal_black_1795895622883.jpg', JSON.stringify(['Black', 'White', 'Beige', 'Sage Green'])],
      ['swantham-minimal-tee', 399, 200, 'Clean tonal chest print · 200 GSM Street Cotton', '200 GSM 100% Combed Ring-Spun Cotton · Soft water-based plastisol print', '/src/assets/images/studio_tee_swantham_espresso_1796229107150.jpg', JSON.stringify(['Black', 'Beige', 'White', 'Sage Green'])],
      ['shari-minimal-tee', 399, 220, 'Micro Malayalam chest mark · 220 GSM Studio Heavy', '220 GSM Studio Heavy Combed Cotton · Enzyme washed for ultra-soft handfeel', '/src/assets/images/studio_tee_shari_white_1796230107442.jpg', JSON.stringify(['White', 'Black', 'Beige', 'Sage Green'])],
      ['mood-scene-illa-tee', 499, 240, 'Bilingual Mood Series · 240 GSM Ultra-Heavy Oversized', '240 GSM Trending Heavyweight French-Terry Feel Cotton · Pre-shrunk boxy drape', '/src/assets/images/studio_tee_scene_illa_sage_1796229107877.jpg', JSON.stringify(['Sage Green', 'Black', 'White', 'Beige'])],
      ['mood-urakkam-tee', 499, 220, '8 AM lecture energy · 220 GSM Studio Heavy', '220 GSM 100% Super Combed Cotton · Double-needle sleeve & bottom hem', '/src/assets/images/studio_tee_urakkam_black_1796229112918.jpg', JSON.stringify(['Black', 'Beige', 'Sage Green', 'White'])],
      ['full-vibe-tee', 399, 200, 'Signature bilingual lockup · 200 GSM Street Cotton', '200 GSM Bio-Washed Combed Cotton · Breathable coastal weight', '/src/assets/images/studio_tee_full_vibe_sage_1796230106524.jpg', JSON.stringify(['Sage Green', 'White', 'Black', 'Beige'])],
      ['njan-nee-duo-pack', 499, 220, 'Coordinated couple & best-friend edition · 220 GSM', '220 GSM Combed Cotton · Unisex sizing across S–XXL', '/src/assets/images/studio_tee_njan_nee_beige_1796230106951.jpg', JSON.stringify(['Beige', 'Sage Green', 'Black', 'White'])],
      ['nammal-crew-tee', 399, 200, 'Squad & college club edition · 200 GSM Street Cotton', '200 GSM Combed Cotton · Reinforced neck tape', '/src/assets/images/studio_tee_nammal_sage_1796230109436.jpg', JSON.stringify(['Sage Green', 'Beige', 'Black', 'White'])],
      ['custom-malayalam-name-tee', 499, 240, 'Live Malayalam script personalization · 240 GSM Heavy Boxy', '240 GSM Ultra-Heavy Combed Cotton · High-opacity matte screen finish', '/src/assets/images/studio_tee_name_beige_1796229108989.jpg', JSON.stringify(['Beige', 'Black', 'White', 'Sage Green'])],
      ['custom-script-chest-tee', 399, 180, 'Subtle personalized Malayalam chest script · 180 GSM Light', '180 GSM Breathable Single Jersey · Soft enzyme wash', '/src/assets/images/studio_tee_peru_white_1796230109891.jpg', JSON.stringify(['White', 'Black', 'Beige', 'Sage Green'])],
      ['chaya-kada-retro-tee', 499, 240, 'Original glass-tumbler artwork · 240 GSM Ultra-Heavy', '240 GSM Ultra-Heavyweight Cotton · Soft puff-accent print', '/src/assets/images/studio_tee_chaya_white_1796229110864.jpg', JSON.stringify(['White', 'Beige', 'Black', 'Sage Green'])],
      ['kettuvallam-kayal-tee', 499, 220, 'Original backwater line illustration · 220 GSM Heavy', '220 GSM 100% Combed Cotton · Bio-washed matte finish', '/src/assets/images/studio_tee_kayal_sage_1796229112298.jpg', JSON.stringify(['Sage Green', 'White', 'Beige', 'Black'])],
      ['kochi-auto-club-tee', 399, 200, 'Original street-badge art · 200 GSM Street Cotton', '200 GSM Combed Cotton · Pre-shrunk unisex cut', '/src/assets/images/studio_tee_auto_black_1796230112102.jpg', JSON.stringify(['Black', 'White', 'Sage Green', 'Beige'])],
    ];
    const updStmt = db.prepare(
      'UPDATE products SET price = ?, compareAtPrice = NULL, gsm = ?, subtitle = ?, fabricDetails = ?, photoUrl = ?, colorsJson = ? WHERE slug = ?'
    );
    for (const [slug, price, gsm, subtitle, fabricDetails, photoUrl, colorsJson] of updates) {
      updStmt.run(price, gsm, subtitle, fabricDetails, photoUrl, colorsJson, slug);
    }
  }

  const reviewCount = (db.prepare('SELECT COUNT(*) as c FROM reviews').get() as { c: number }).c;
  if (reviewCount === 0) {
    const products = db.prepare('SELECT id, slug FROM products').all() as { id: number; slug: string }[];
    const bySlug = new Map(products.map((p) => [p.slug, p.id]));
    const insertReview = db.prepare(
      `INSERT INTO reviews (productId, authorName, authorCity, rating, title, comment, verifiedPurchase, status)
       VALUES (?, ?, ?, ?, ?, ?, 1, 'approved')`
    );
    const seedReviews = [
      {
        slug: 'kochi-vibe-minimal-tee',
        name: 'Adithyan Menon',
        city: 'CUSAT, Kochi',
        rating: 5,
        title: 'The 220 GSM drape is unreal',
        comment:
          'Wore the Espresso/Beige Vibe tee for our college tech fest. Collar ribbing stays sharp after 6 washes and the Malayalam script gets compliments everywhere.',
      },
      {
        slug: 'mood-scene-illa-tee',
        name: 'Neha Varghese',
        city: 'Mar Ivanios, Trivandrum',
        rating: 5,
        title: 'Got 25% off with Student ID',
        comment:
          'Verified my college ID in 2 minutes, got approved the same evening, and ordered Scene Illa in Sage Green. Oversized L fits just right.',
      },
      {
        slug: 'custom-malayalam-name-tee',
        name: 'Rohan Nair',
        city: 'NIT Calicut',
        rating: 5,
        title: 'Live Malayalam preview matched 100%',
        comment:
          'Ordered my name in Malayalam script on Beige oversized fit. Print alignment and cotton weight feel like an international studio drop.',
      },
      {
        slug: 'chaya-kada-retro-tee',
        name: 'Fathima Shanavas',
        city: 'St. Teresa’s, Ernakulam',
        rating: 5,
        title: 'Retro Kerala done tastefully',
        comment:
          'Finally a Kerala streetwear label that skips loud clichés. Chaya Kada art in warm tones looks super editorial with cargos.',
      },
      {
        slug: 'njan-nee-duo-pack',
        name: 'Karthik & Meera',
        city: 'Thrissur',
        rating: 5,
        title: 'Cleanest duo tee we own',
        comment:
          'Picked White M and Beige L for our campus road trip. Zero transparency on the white tee because of the heavy GSM.',
      },
    ];
    for (const r of seedReviews) {
      const pid = bySlug.get(r.slug) || products[0]?.id;
      if (pid) {
        insertReview.run(pid, r.name, r.city, r.rating, r.title, r.comment);
      }
    }
  }

  const bannerCount = (db.prepare('SELECT COUNT(*) as c FROM banners').get() as { c: number }).c;
  if (bannerCount === 0) {
    const insertBanner = db.prepare(
      'INSERT INTO banners (slot, kicker, headline, subheadline, ctaLabel, ctaLink, isActive) VALUES (?, ?, ?, ?, ?, ?, 1)'
    );
    insertBanner.run(
      'hero',
      'TR1ILD (Trill D) Drop 01 · Kochi Studio',
      'WEAR YOUR VIBE.',
      'Malayalam Words. Your Identity. Your Style.',
      'SHOP NOW',
      '/shop'
    );
    insertBanner.run(
      'student',
      'Campus Verification Program',
      'UP TO 30% OFF FOR STUDENTS',
      'Eligible students aged 15–22 can apply with a valid school, college, or institute ID.',
      'VERIFY YOUR STUDENT ID',
      '/student-verification'
    );
    insertBanner.run(
      'campaign',
      'Original Typography & 220 GSM Cotton',
      'YOUR LANGUAGE. YOUR CULTURE. YOUR STYLE.',
      'Crafted in small batches for Kerala’s creators, students, and everyday street silhouettes.',
      'EXPLORE COLLECTIONS',
      '/collections'
    );
  } else {
    db.prepare(
      "UPDATE banners SET kicker = 'TR1ILD (Trill D) Drop 01 · Kochi Studio' WHERE slot = 'hero' AND kicker = 'TR1ILD Drop 01 · Kochi Studio'"
    ).run();
  }

  const couponCount = (db.prepare('SELECT COUNT(*) as c FROM coupons').get() as { c: number }).c;
  if (couponCount === 0) {
    db.prepare(
      `INSERT INTO coupons (code, discountType, discountValue, minOrderAmount, maxUses, isActive)
       VALUES (?, ?, ?, ?, ?, 1)`
    ).run('TRILL10', 'percent', 10, 399, 500);
    db.prepare(
      `INSERT INTO coupons (code, discountType, discountValue, minOrderAmount, maxUses, isActive)
       VALUES (?, ?, ?, ?, ?, 1)`
    ).run('KOCHIFIRST', 'fixed', 100, 499, 300);
  } else {
    db.prepare("UPDATE coupons SET minOrderAmount = 399 WHERE code = 'TRILL10' AND minOrderAmount > 399").run();
    db.prepare("UPDATE coupons SET discountValue = 100, minOrderAmount = 499 WHERE code = 'KOCHIFIRST' AND minOrderAmount > 499").run();
  }
}

export function mapProductRow(row: any): Product {
  const stockRow = db
    .prepare('SELECT COALESCE(SUM(stock), 0) as totalStock FROM product_inventory WHERE productId = ?')
    .get(row.id) as { totalStock: number };
  const ratingRow = db
    .prepare(
      `SELECT COALESCE(AVG(rating), 4.9) as avgRating, COUNT(*) as reviewCount
       FROM reviews WHERE productId = ? AND status = 'approved'`
    )
    .get(row.id) as { avgRating: number; reviewCount: number };

  return {
    id: row.id,
    slug: row.slug,
    sku: row.sku,
    name: row.name,
    malayalamScript: row.malayalamScript,
    subtitle: row.subtitle,
    collectionSlug: row.collectionSlug,
    collectionName: row.collectionName,
    price: row.price,
    compareAtPrice: row.compareAtPrice,
    gsm: row.gsm,
    fits: JSON.parse(row.fitsJson) as ProductFit[],
    colors: JSON.parse(row.colorsJson) as ProductColor[],
    sizes: JSON.parse(row.sizesJson) as ProductSize[],
    totalStock: stockRow.totalStock,
    isNewArrival: Boolean(row.isNewArrival),
    isBestSeller: Boolean(row.isBestSeller),
    customizable: Boolean(row.customizable),
    rating: Number(ratingRow.avgRating.toFixed(1)),
    reviewCount: ratingRow.reviewCount || 12,
    description: row.description,
    fabricDetails: row.fabricDetails,
    artworkStyle: row.artworkStyle,
    photoUrl: row.photoUrl,
    createdAt: row.createdAt,
  };
}

export function getProductInventory(productId: number): InventoryItem[] {
  return db
    .prepare('SELECT * FROM product_inventory WHERE productId = ? ORDER BY color, size')
    .all(productId) as InventoryItem[];
}

export function mapOrderRow(row: any): OrderRecord {
  const items = db
    .prepare('SELECT * FROM order_items WHERE orderId = ?')
    .all(row.id) as any[];
  return {
    id: row.id,
    orderNumber: row.orderNumber,
    userId: row.userId,
    customerName: row.customerName,
    customerEmail: row.customerEmail,
    customerPhone: row.customerPhone,
    shippingAddress: JSON.parse(row.shippingAddressJson),
    subtotal: row.subtotal,
    discountAmount: row.discountAmount,
    shippingFee: row.shippingFee,
    totalAmount: row.totalAmount,
    couponCode: row.couponCode,
    paymentMethod: row.paymentMethod,
    paymentStatus: row.paymentStatus,
    razorpayOrderId: row.razorpayOrderId,
    razorpayPaymentId: row.razorpayPaymentId,
    orderStatus: row.orderStatus,
    trackingCode: row.trackingCode,
    createdAt: row.createdAt,
    items,
  };
}

export function getPublicUser(row: any): User {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    role: row.role,
    createdAt: row.createdAt,
  };
}

export function getUserAddresses(userId: number): Address[] {
  return (
    db.prepare('SELECT * FROM addresses WHERE userId = ? ORDER BY isDefault DESC, id DESC').all(userId) as any[]
  ).map((a) => ({
    ...a,
    isDefault: Boolean(a.isDefault),
  }));
}

export function getAllBanners(): Banner[] {
  return (db.prepare('SELECT * FROM banners ORDER BY id ASC').all() as any[]).map((b) => ({
    ...b,
    isActive: Boolean(b.isActive),
  }));
}

export function getAllReviews(includeHidden = false): Review[] {
  const sql = includeHidden
    ? `SELECT r.*, p.name as productName FROM reviews r LEFT JOIN products p ON r.productId = p.id ORDER BY r.createdAt DESC`
    : `SELECT r.*, p.name as productName FROM reviews r LEFT JOIN products p ON r.productId = p.id WHERE r.status = 'approved' ORDER BY r.createdAt DESC`;
  return (db.prepare(sql).all() as any[]).map((r) => ({
    ...r,
    verifiedPurchase: Boolean(r.verifiedPurchase),
  }));
}

export function getAllCoupons(): Coupon[] {
  return (db.prepare('SELECT * FROM coupons ORDER BY id DESC').all() as any[]).map((c) => ({
    ...c,
    isActive: Boolean(c.isActive),
  }));
}

export function getAllStudentVerifications(): StudentVerification[] {
  return db
    .prepare('SELECT * FROM student_verifications ORDER BY createdAt DESC')
    .all() as StudentVerification[];
}
