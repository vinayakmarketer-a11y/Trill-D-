import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Check, ShieldCheck, Star } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { EDITORIAL_EASE, RevealSection, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import { TRENDING_THICKNESS_TIERS } from '../constants/fabric';
import { resolveAssetUrl } from '../constants/assets';

export const HomePage: React.FC = () => {
  const { products, collections, banners, reviews, navigate, notify } = useStore();
  const carouselRef = useRef<HTMLDivElement>(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');

  const heroBanner = banners.find((b) => b.slot === 'hero');
  const studentBanner = banners.find((b) => b.slot === 'student');
  const campaignBanner = banners.find((b) => b.slot === 'campaign');

  const newArrivals = products.filter((p) => p.isNewArrival);
  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 6);

  const scrollCarousel = (dir: 'left' | 'right') => {
    if (!carouselRef.current) return;
    const step = 360;
    carouselRef.current.scrollBy({
      left: dir === 'left' ? -step : step,
      behavior: 'smooth',
    });
  };

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsletterEmail }),
      });
      const data = await res.json();
      if (res.ok) {
        notify(data.message, 'success');
        setNewsletterEmail('');
      } else {
        notify(data.error || 'Could not subscribe', 'error');
      }
    } catch {
      notify('Network error', 'error');
    }
  };

  const igGallery = [
    {
      img: resolveAssetUrl('/src/assets/images/tee_urakkam_black_1795897084681.jpg'),
      caption: 'ഉറക്കം · Matte Black 220 GSM',
      handle: '@arjun.kzm',
    },
    {
      img: resolveAssetUrl('/src/assets/images/tee_full_vibe_sage_1795897085629.jpg'),
      caption: 'ഫുൾ വൈബ് · Washed Sage Fit',
      handle: '@devika_menon',
    },
    {
      img: resolveAssetUrl('/src/assets/images/tee_njan_nee_duo_1795897085591.jpg'),
      caption: 'ഞാൻ & നീ · Coastal Duo Pack',
      handle: '@kochi.street',
    },
    {
      img: resolveAssetUrl('/src/assets/images/tee_kayal_retro_1795897086550.jpg'),
      caption: 'കായൽ · Retro Kerala Archive',
      handle: '@tr1ld.shop.online',
    },
  ];

  return (
    <div className="bg-[#FFFFFF]">
      {/* 1. HERO CAMPAIGN SECTION */}
      <section className="relative w-full min-h-[580px] lg:min-h-[700px] flex items-end bg-[#1F0E06] overflow-hidden">
        <motion.img
          initial={{ scale: 1.05, opacity: 0.92 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.05, ease: EDITORIAL_EASE }}
          src={resolveAssetUrl('/src/assets/images/hero_beach_original_look_1796228537166.jpg')}
          alt="TR1ILD Malayalam Streetwear Beach Campaign featuring മച്ചാനെ and എന്തുട്ടാ ഗെഡിയെ tees styled with baggy jeans"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-[50%_25%]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1F0E06]/75 via-[#1F0E06]/10 to-transparent" />

        <div className="relative z-10 w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.15, ease: EDITORIAL_EASE }}
            className="max-w-2xl space-y-5"
          >
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.25, ease: EDITORIAL_EASE }}
              className="text-xs sm:text-sm font-semibold tracking-wide text-[#C6E385]"
            >
              {heroBanner?.kicker || 'TR1ILD (Trill D) Drop 01 · Malayalam Streetwear'}
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.35, ease: EDITORIAL_EASE }}
              className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#FFFFFF] leading-[1.05] text-balance"
            >
              {heroBanner?.headline || 'WEAR YOUR VIBE.'}
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.45, ease: EDITORIAL_EASE }}
              className="text-base sm:text-lg text-[#E8DCCB] leading-relaxed max-w-xl"
            >
              {heroBanner?.subheadline || 'Malayalam Words. Your Identity. Your Style.'}
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.55, ease: EDITORIAL_EASE }}
              className="pt-2 flex flex-wrap items-center gap-3"
            >
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => navigate('/shop')}
                className="px-7 py-3.5 bg-[#C6E385] text-[#1F0E06] text-xs sm:text-sm font-extrabold tracking-wide hover:bg-[#d6ee9f] transition-colors whitespace-nowrap shrink-0"
              >
                SHOP NOW
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => navigate('/collections')}
                className="px-7 py-3.5 bg-[#FFFFFF]/10 backdrop-blur-xs border border-[#FFFFFF]/40 text-[#FFFFFF] text-xs sm:text-sm font-bold tracking-wide hover:bg-[#FFFFFF] hover:text-[#1F0E06] transition-colors whitespace-nowrap shrink-0"
              >
                EXPLORE COLLECTION
              </motion.button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* 2. NEW ARRIVALS CAROUSEL */}
      <RevealSection className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold text-[#1F0E06]/60 mb-1">Fresh from Kochi Studio</p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1F0E06]">
              New Arrivals
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollCarousel('left')}
              aria-label="Scroll new arrivals left"
              className="w-10 h-10 border border-[#1F0E06]/20 flex items-center justify-center text-[#1F0E06] hover:bg-[#E8DCCB]/40 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollCarousel('right')}
              aria-label="Scroll new arrivals right"
              className="w-10 h-10 border border-[#1F0E06]/20 flex items-center justify-center text-[#1F0E06] hover:bg-[#E8DCCB]/40 transition-colors"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/new-arrivals')}
              className="ml-2 px-4 py-2.5 text-xs font-bold text-[#1F0E06] border border-[#1F0E06] hover:bg-[#1F0E06] hover:text-[#C6E385] transition-colors whitespace-nowrap shrink-0"
            >
              View All Drops
            </button>
          </div>
        </div>

        <StaggerGrid
          className="flex gap-6 overflow-x-auto pb-4 snap-x snap-mandatory scroll-smooth"
        >
          <div ref={carouselRef} className="contents">
            {newArrivals.map((product) => (
              <StaggerItem key={product.id} className="w-[280px] sm:w-[310px] shrink-0 snap-start">
                <ProductCard product={product} />
              </StaggerItem>
            ))}
          </div>
        </StaggerGrid>
      </RevealSection>

      {/* 3. SHOP BY COLLECTION (5 COLLECTIONS) */}
      <RevealSection className="bg-[#FAF7F2] border-y border-[#1F0E06]/10 py-16 lg:py-20">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold text-[#1F0E06]/60 mb-1">
                Five Signature Capsules
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1F0E06]">
                Shop by Collection
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/collections')}
              className="text-xs font-bold text-[#1F0E06] inline-flex items-center gap-1.5 hover:underline self-start sm:self-auto"
            >
              Explore All 5 Collections <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {collections.map((col, idx) => (
              <StaggerItem
                key={col.slug}
                className={idx === 0 ? 'lg:col-span-2' : ''}
              >
                <motion.a
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
                  href={`/collections/${col.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(`/collections/${col.slug}`);
                  }}
                  className={`group relative overflow-hidden bg-[#1F0E06] border border-[#1F0E06]/10 flex flex-col justify-end min-h-[290px] h-full ${
                    idx === 0 ? 'lg:min-h-[340px]' : ''
                  }`}
                >
                  <img
                    src={resolveAssetUrl(col.image)}
                    alt={col.name}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 opacity-90"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1F0E06]/85 via-[#1F0E06]/25 to-transparent" />
                  <div className="relative z-10 p-6 space-y-1.5">
                    <p className="text-xs font-medium text-[#C6E385]">
                      {col.accentLabel} · <span className="font-malayalam">{col.malayalamTitle}</span>
                    </p>
                    <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#FFFFFF]">
                      {col.name}
                    </h3>
                    <p className="text-sm text-[#E8DCCB]/90 max-w-md">{col.tagline}</p>
                  </div>
                </motion.a>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </RevealSection>

      {/* 4. BEST SELLERS */}
      <RevealSection className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold text-[#1F0E06]/60 mb-1">Campus Favorites</p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1F0E06]">
              Best Sellers
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('/best-sellers')}
            className="text-xs font-bold text-[#1F0E06] inline-flex items-center gap-1.5 hover:underline self-start sm:self-auto"
          >
            View All Best Sellers <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {bestSellers.map((product) => (
            <StaggerItem key={product.id}>
              <ProductCard product={product} />
            </StaggerItem>
          ))}
        </StaggerGrid>
      </RevealSection>

      {/* 4B. TRENDING CLOTH THICKNESS GUIDE */}
      <RevealSection className="bg-[#FAF7F2] border-y border-[#1F0E06]/10 py-16 lg:py-20">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold text-[#1F0E06]/65 mb-1 font-malayalam">
                പുതിയ ട്രെൻഡിംഗ് · തുണിയുടെ കട്ടി (180–240 GSM)
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1F0E06]">
                Trending Cloth Thickness
              </h2>
              <p className="text-sm text-[#1F0E06]/75 mt-1 max-w-2xl">
                Every TR1ILD T-shirt lists its exact GSM fabric weight—from breathable coastal
                180 GSM to ultra-heavy 240 GSM boxy cotton. Pick your drape and shop by thickness.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="text-xs font-bold text-[#1F0E06] inline-flex items-center gap-1.5 hover:underline self-start sm:self-auto"
            >
              Compare All Tees <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {TRENDING_THICKNESS_TIERS.map((tier) => {
              const count = products.filter((p) => p.gsm === tier.gsm).length;
              return (
                <StaggerItem key={tier.gsm}>
                  <motion.button
                    type="button"
                    whileHover={{ y: -4 }}
                    whileTap={{ scale: 0.985 }}
                    transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                    onClick={() => navigate(`/shop?gsm=${tier.gsm}`)}
                    className="group w-full h-full text-left bg-[#FFFFFF] border border-[#1F0E06]/15 p-5 flex flex-col justify-between gap-4 hover:border-[#1F0E06] hover:shadow-md transition-colors"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`px-2 py-0.5 text-[10px] font-extrabold ${
                            tier.gsm === 240
                              ? 'bg-[#C6E385] text-[#1F0E06]'
                              : 'bg-[#E8DCCB] text-[#1F0E06]'
                          }`}
                        >
                          {tier.badge}
                        </span>
                        <span
                          className="inline-flex items-end gap-1"
                          aria-label={`Thickness level ${tier.level} of 4`}
                        >
                          {[1, 2, 3, 4].map((bar) => (
                            <motion.span
                              key={bar}
                              initial={{ scaleY: 0.2 }}
                              whileInView={{ scaleY: 1 }}
                              viewport={{ once: true }}
                              transition={{ duration: 0.4, delay: bar * 0.06 }}
                              style={{ transformOrigin: 'bottom' }}
                              className={`w-1.5 ${
                                bar === 1
                                  ? 'h-2'
                                  : bar === 2
                                  ? 'h-2.5'
                                  : bar === 3
                                  ? 'h-3.5'
                                  : 'h-4'
                              } ${bar <= tier.level ? 'bg-[#1F0E06]' : 'bg-[#1F0E06]/20'}`}
                            />
                          ))}
                        </span>
                      </div>

                      <div>
                        <p className="font-mono-num text-2xl font-extrabold text-[#1F0E06]">
                          {tier.gsm} GSM
                        </p>
                        <p className="font-display text-sm font-bold text-[#1F0E06]">
                          {tier.tierLabel.replace(/^\d+\s*GSM\s*·\s*/, '')}
                        </p>
                        <p className="font-malayalam text-xs text-[#1F0E06]/70 mt-0.5">
                          {tier.malayalamLabel}
                        </p>
                      </div>

                      <p className="text-xs text-[#1F0E06]/75 leading-relaxed">{tier.feel}</p>
                    </div>

                    <div className="pt-3 border-t border-[#1F0E06]/10 flex items-center justify-between text-xs font-bold text-[#1F0E06]">
                      <span className="font-mono-num">
                        {count} {count === 1 ? 'Tee' : 'Tees'} Available
                      </span>
                      <span className="inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                        Shop {tier.gsm} GSM <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </motion.button>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </div>
      </RevealSection>

      {/* 5. STUDENT EXCLUSIVE BANNER (20–30% OFF) */}
      <RevealSection className="bg-[#1F0E06] text-[#FFFFFF]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs font-bold tracking-wide text-[#C6E385]">
              {studentBanner?.kicker || 'Student Exclusive · Ages 15–22'}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#FFFFFF] text-balance">
              UP TO 30% OFF — A Special Offer for Students.
            </h2>
            <p className="text-base text-[#E8DCCB] leading-relaxed max-w-xl">
              Eligible school, college, and institute students aged 15–22 can verify their student ID
              online to receive a personal 20%–30% discount code after admin verification.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => navigate('/student-verification')}
                className="px-7 py-3.5 bg-[#C6E385] text-[#1F0E06] text-xs sm:text-sm font-extrabold tracking-wide hover:bg-[#d6ee9f] transition-colors"
              >
                VERIFY YOUR STUDENT ID
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => navigate('/student-offers')}
                className="px-6 py-3.5 border border-[#E8DCCB]/35 text-[#FFFFFF] text-xs sm:text-sm font-bold hover:bg-[#FFFFFF]/10 transition-colors"
              >
                How It Works
              </motion.button>
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#FFFFFF]/5 border border-[#E8DCCB]/15 p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-2.5 text-[#C6E385]">
              <ShieldCheck className="w-5 h-5" />
              <h3 className="font-display text-lg font-bold text-[#FFFFFF]">
                Verified & Privacy-First
              </h3>
            </div>
            <ul className="space-y-3 text-sm text-[#E8DCCB]/85">
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#C6E385] shrink-0 mt-0.5" />
                <span>Valid for ages 15–22 across Kerala & Indian institutions.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#C6E385] shrink-0 mt-0.5" />
                <span>ID documents are stored privately and reviewed only by TR1ILD admins.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#C6E385] shrink-0 mt-0.5" />
                <span>Approved students unlock a unique multi-use coupon code (20%–30% OFF).</span>
              </li>
            </ul>
          </div>
        </div>
      </RevealSection>

      {/* 6. BRAND CAMPAIGN & WHY TR1ILD */}
      <RevealSection className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="group lg:col-span-6 overflow-hidden border border-[#1F0E06]/10 min-h-[340px]">
            <img
              src={resolveAssetUrl('/src/assets/images/campaign_atelier_craft_1795894620065.jpg')}
              alt="TR1ILD 220 GSM Combed Cotton Atelier Craft"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          </div>
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6 py-2">
            <div>
              <p className="text-xs font-semibold text-[#1F0E06]/60 mb-1">
                {campaignBanner?.kicker || 'Original Malayalam Typography'}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1F0E06] text-balance">
                {campaignBanner?.headline || 'YOUR LANGUAGE. YOUR CULTURE. YOUR STYLE.'}
              </h2>
              <p className="mt-3 text-base text-[#1F0E06]/75 leading-relaxed">
                Every TR1ILD (Trill D) piece begins with original Malayalam lettering drawn in our
                Kochi studio and printed onto bio-washed 180–240 GSM combed cotton built for coastal
                heat and streetwear structure.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2 border-t border-[#1F0E06]/10">
              <div className="space-y-1">
                <h3 className="font-display text-base font-bold text-[#1F0E06]">
                  180–240 GSM Combed Cotton
                </h3>
                <p className="text-sm text-[#1F0E06]/70">
                  Dense jersey drape from breathable coastal 180 GSM up to ultra-heavy 240 GSM boxy cotton.
                </p>
              </div>
              <div className="space-y-1">
                <h3 className="font-display text-base font-bold text-[#1F0E06]">
                  Unisex Boxy & Regular Fits
                </h3>
                <p className="text-sm text-[#1F0E06]/70">
                  Engineered drop-shoulders and clean regular cuts across S to XXL.
                </p>
              </div>
              <div className="space-y-1">
                <h3 className="font-display text-base font-bold text-[#1F0E06]">
                  Original Malayalam Art
                </h3>
                <p className="text-sm text-[#1F0E06]/70">
                  Zero copied movie clichés—100% original typography and Retro Kerala art.
                </p>
              </div>
              <div className="space-y-1">
                <h3 className="font-display text-base font-bold text-[#1F0E06]">
                  Student-Friendly Pricing
                </h3>
                <p className="text-sm text-[#1F0E06]/70">
                  Studio-grade drops at ₹399 & ₹499 plus verified 20%–30% campus offers.
                </p>
              </div>
            </div>
          </div>
        </div>
      </RevealSection>

      {/* 7. CUSTOMER REVIEWS */}
      <RevealSection className="bg-[#E8DCCB]/40 border-y border-[#1F0E06]/10 py-16 lg:py-20">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold text-[#1F0E06]/60 mb-1">
                Verified Campus & Street Community
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1F0E06]">
                Worn Across Kerala
              </h2>
            </div>
            <p className="text-sm font-mono-num font-bold text-[#1F0E06]">
              4.9 / 5.0 Average Rating
            </p>
          </div>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.slice(0, 3).map((rev) => (
              <StaggerItem key={rev.id}>
                <motion.div
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                  className="bg-[#FFFFFF] border border-[#1F0E06]/10 p-6 h-full flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-[#1F0E06] text-[#1F0E06]" />
                      ))}
                    </div>
                    <h3 className="font-display text-base font-bold text-[#1F0E06]">{rev.title}</h3>
                    <p className="text-sm text-[#1F0E06]/75 leading-relaxed">"{rev.comment}"</p>
                  </div>
                  <div className="pt-3 border-t border-[#1F0E06]/10 text-xs text-[#1F0E06]/65">
                    <span className="font-bold text-[#1F0E06]">{rev.authorName}</span> · {rev.authorCity}
                  </div>
                </motion.div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </RevealSection>

      {/* 8. INSTAGRAM GALLERY & NEWSLETTER */}
      <RevealSection className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 space-y-16">
        <div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
            <div>
              <a
                href="https://instagram.com/tr1ld.shop.online"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-[#1F0E06]/65 hover:text-[#1F0E06] hover:underline mb-1 inline-block"
              >
                @tr1ld.shop.online Lookbook
              </a>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1F0E06]">
                Styled on the Streets
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="text-xs font-bold text-[#1F0E06] inline-flex items-center gap-1.5 hover:underline"
            >
              Shop the Fits <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <StaggerGrid className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {igGallery.map((post, idx) => (
              <StaggerItem key={idx}>
                <motion.button
                  type="button"
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                  onClick={() => navigate('/shop')}
                  className="group relative w-full aspect-[4/3] overflow-hidden border border-[#1F0E06]/10 text-left"
                >
                  <img
                    src={post.img}
                    alt={post.caption}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1F0E06]/80 via-transparent to-transparent opacity-90" />
                  <div className="absolute bottom-3 left-3 right-3 text-[#FFFFFF]">
                    <p className="text-[11px] font-semibold text-[#C6E385]">{post.handle}</p>
                    <p className="text-xs font-medium truncate">{post.caption}</p>
                  </div>
                </motion.button>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>

        {/* Inline Drop Newsletter Card */}
        <div className="bg-[#E8DCCB] border border-[#1F0E06]/15 p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-2 max-w-xl">
            <p className="text-xs font-bold text-[#1F0E06]/70">Early Access · Zero Spam</p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1F0E06]">
              Get Notified Before Every Drop Sells Out
            </h2>
            <p className="text-sm text-[#1F0E06]/75">
              Join 4,500+ students and creators across Kerala for early restock alerts and limited
              Retro Kerala capsules.
            </p>
          </div>
          <form onSubmit={handleNewsletter} className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email address"
              aria-label="Newsletter email"
              className="px-4 py-3.5 bg-[#FFFFFF] border border-[#1F0E06]/20 text-sm text-[#1F0E06] min-w-[260px] focus:outline-none focus:border-[#1F0E06]"
            />
            <motion.button
              type="submit"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              className="px-7 py-3.5 bg-[#1F0E06] text-[#C6E385] text-xs font-extrabold tracking-wide hover:bg-[#331B0E] transition-colors whitespace-nowrap shrink-0"
            >
              Join Drop List
            </motion.button>
          </form>
        </div>
      </RevealSection>
    </div>
  );
};
