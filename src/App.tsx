import React from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { StoreProvider, useStore } from './context/StoreContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { QuickViewModal } from './components/QuickViewModal';
import { SearchOverlay } from './components/SearchOverlay';
import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { CollectionsPage } from './pages/CollectionsPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { StudentOffersPage, StudentVerificationPage } from './pages/StudentPages';
import { CartPage, CheckoutPage, TrackOrderPage } from './pages/CartCheckoutPages';
import { AccountPage } from './pages/AccountPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AboutPage, ContactPage, FaqPage, PolicyPage, SizeGuidePage } from './pages/InfoPages';
import { FloatingWhatsAppButton } from './components/BrandIcons';
import type { CollectionSlug } from './types';

function AppRouter() {
  const { currentPath } = useStore();
  const cleanPath = currentPath.split('?')[0].replace(/\/+$/, '') || '/';

  const renderPage = () => {
    if (cleanPath === '/') return <HomePage />;
    if (cleanPath === '/shop') return <ShopPage mode="all" />;
    if (cleanPath === '/new-arrivals') return <ShopPage mode="new" />;
    if (cleanPath === '/best-sellers') return <ShopPage mode="best" />;
    if (cleanPath === '/collections') return <CollectionsPage />;
    if (cleanPath.startsWith('/collections/')) {
      const slug = cleanPath.replace('/collections/', '') as CollectionSlug;
      return <ShopPage mode="collection" collectionSlug={slug} />;
    }
    if (cleanPath.startsWith('/product/')) {
      const slug = cleanPath.replace('/product/', '');
      return <ProductDetailPage slug={slug} />;
    }
    if (cleanPath === '/student-offers') return <StudentOffersPage />;
    if (cleanPath === '/student-verification') return <StudentVerificationPage />;
    if (cleanPath === '/about') return <AboutPage />;
    if (cleanPath === '/contact') return <ContactPage />;
    if (cleanPath === '/faq') return <FaqPage />;
    if (cleanPath === '/size-guide') return <SizeGuidePage />;
    if (cleanPath === '/cart') return <CartPage />;
    if (cleanPath === '/checkout') return <CheckoutPage />;
    if (cleanPath === '/account') return <AccountPage />;
    if (cleanPath === '/track-order') return <TrackOrderPage />;
    if (cleanPath === '/admin') return <AdminDashboardPage />;

    if (cleanPath === '/shipping-policy') {
      return (
        <PolicyPage
          title="Shipping Policy"
          subtitle="Dispatch & Delivery across India"
          sections={[
            {
              heading: 'Dispatch Timeline',
              body: 'In-stock TR1ILD drops ship from our Fort Kochi studio within 24–48 business hours. Personalized Malayalam Name Tees require 2–3 business days for custom screen printing and quality inspection.',
            },
            {
              heading: 'Delivery Estimates & Free Shipping',
              body: 'Orders of ₹799 or more qualify for free express shipping across India. Orders under ₹799 carry a flat ₹79 shipping fee. Kerala deliveries typically arrive in 2–4 business days; metro cities across India in 4–6 business days.',
            },
            {
              heading: 'Cash on Delivery (COD)',
              body: 'Cash on Delivery is available across serviceable Indian PIN codes with order confirmation via email and SMS.',
            },
          ]}
        />
      );
    }

    if (cleanPath === '/return-policy') {
      return (
        <PolicyPage
          title="Return & Refund Policy"
          subtitle="7-Day Exchange & Return Window"
          sections={[
            {
              heading: 'Unworn Exchanges & Returns',
              body: 'You may request a size exchange or return within 7 days of delivery provided the garment is unworn, unwashed, and has original TR1ILD neck tags intact.',
            },
            {
              heading: 'Custom Malayalam Name Tees',
              body: 'Because custom Malayalam Name Tees are printed exclusively to your submitted name, returns are accepted only for manufacturing defects or print errors.',
            },
            {
              heading: 'Refund Timeline',
              body: 'Approved refunds for Razorpay payments are processed back to the original payment method within 5–7 business days. COD refunds are transferred via UPI or bank NEFT.',
            },
          ]}
        />
      );
    }

    if (cleanPath === '/privacy-policy') {
      return (
        <PolicyPage
          title="Privacy Policy"
          subtitle="Customer & Student Data Protection"
          sections={[
            {
              heading: 'Information We Collect',
              body: 'We collect only the contact, shipping, and order details required to fulfill your purchases and manage your TR1ILD account.',
            },
            {
              heading: 'Student ID Verification Security',
              body: 'Student ID cards uploaded for the 20%–30% Student Discount program are stored in private, non-public server storage accessible exclusively to authorized TR1ILD administrators for eligibility review (ages 15–22). Documents are never sold or shared with external third parties.',
            },
            {
              heading: 'Payment Security',
              body: 'Online payments are processed via Razorpay with server-side HMAC signature verification. TR1ILD never stores raw card numbers or UPI PINs.',
            },
          ]}
        />
      );
    }

    if (cleanPath === '/terms') {
      return (
        <PolicyPage
          title="Terms & Conditions"
          subtitle="Storefront Usage & Intellectual Property"
          sections={[
            {
              heading: 'Original Brand Designs',
              body: 'All TR1ILD Malayalam typography, Retro Kerala illustrations, and product photography are original works owned by TR1ILD Apparel Studio.',
            },
            {
              heading: 'Student Discount Fair Use',
              body: 'Student discount codes issued after verification are personal to the verified student aged 15–22 and are subject to configured expiry dates and usage limits.',
            },
            {
              heading: 'Pricing & Inventory',
              body: 'All prices are listed in Indian Rupees (INR) inclusive of applicable taxes. Inventory is verified on the server at checkout.',
            },
          ]}
        />
      );
    }

    return <HomePage />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFFFF] text-[#1F0E06]">
      <Header />
      <main className="flex-1 overflow-x-clip">
        <AnimatePresence mode="wait">
          <motion.div
            key={cleanPath}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
      <CartDrawer />
      <QuickViewModal />
      <SearchOverlay />
      <FloatingWhatsAppButton />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <StoreProvider>
        <AppRouter />
      </StoreProvider>
    </MotionConfig>
  );
}
