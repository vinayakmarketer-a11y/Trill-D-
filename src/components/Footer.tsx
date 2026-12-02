import React, { useState } from 'react';
import { ArrowRight, Phone } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { INSTAGRAM_URL, InstagramIcon, WHATSAPP_URL, WhatsAppIcon } from './BrandIcons';
import { RevealSection } from './MotionPrimitives';

export const Footer: React.FC = () => {
  const { navigate, notify } = useStore();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok) {
        notify(data.message || 'Subscribed to TR1ILD (Trill D) drops', 'success');
        setEmail('');
      } else {
        notify(data.error || 'Subscription failed', 'error');
      }
    } catch {
      notify('Network error while subscribing', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const link = (label: string, path: string) => (
    <a
      href={path}
      onClick={(e) => {
        e.preventDefault();
        navigate(path);
      }}
      className="text-sm text-[#E8DCCB]/80 hover:text-[#C6E385] transition-colors"
    >
      {label}
    </a>
  );

  return (
    <footer className="bg-[#1F0E06] text-[#FFFFFF] border-t border-[#E8DCCB]/15">
      <RevealSection className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-baseline gap-3">
              <span className="font-display text-3xl font-extrabold tracking-tight text-[#FFFFFF]">
                TR1ILD
              </span>
              <span className="text-sm text-[#C6E385] font-bold">Trill D</span>
            </div>
            <p className="text-sm text-[#E8DCCB]/85 leading-relaxed max-w-sm">
              Malayalam culture meets modern unisex streetwear. Designed in Kochi with 180–240 GSM
              combed cotton, original Malayalam typography, and ₹399–₹499 studio drops.
            </p>
            <p className="font-display text-sm text-[#C6E385] font-bold tracking-wide">
              Your Language. Your Culture. Your Style.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3 py-2 bg-[#FFFFFF]/10 border border-[#E8DCCB]/20 text-xs font-semibold text-[#FFFFFF] hover:border-[#C6E385] hover:text-[#C6E385] transition-colors"
              >
                <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
                <span className="font-mono-num">+91 99952 13481</span>
              </a>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3 py-2 bg-[#FFFFFF]/10 border border-[#E8DCCB]/20 text-xs font-semibold text-[#FFFFFF] hover:border-[#C6E385] hover:text-[#C6E385] transition-colors"
              >
                <InstagramIcon className="w-4 h-4 text-[#C6E385]" />
                <span>@tr1ld.shop.online</span>
              </a>
              <a
                href="tel:+919995213481"
                className="inline-flex items-center gap-1.5 text-xs text-[#E8DCCB]/80 hover:text-[#C6E385]"
              >
                <Phone className="w-3.5 h-3.5" />
                <span className="font-mono-num">9995213481</span>
              </a>
            </div>
          </div>

          {/* Shop Links */}
          <div className="lg:col-span-2 flex flex-col gap-2.5">
            <h3 className="font-display text-sm font-bold tracking-wide text-[#FFFFFF] mb-1">
              Shop
            </h3>
            {link('Shop All', '/shop')}
            {link('New Arrivals', '/new-arrivals')}
            {link('Best Sellers', '/best-sellers')}
            {link('Collections', '/collections')}
            {link('Malayalam Name Tees', '/collections/malayalam-name-tees')}
            {link('Retro Kerala', '/collections/retro-kerala')}
          </div>

          {/* Support & Policies */}
          <div className="lg:col-span-3 flex flex-col gap-2.5">
            <h3 className="font-display text-sm font-bold tracking-wide text-[#FFFFFF] mb-1">
              Customer Care & Policies
            </h3>
            {link('Student Offers (20%–30% Off)', '/student-offers')}
            {link('Verify Student ID', '/student-verification')}
            {link('Track Your Order', '/track-order')}
            {link('Size Guide', '/size-guide')}
            {link('FAQ', '/faq')}
            {link('Shipping Policy', '/shipping-policy')}
            {link('Return & Refund Policy', '/return-policy')}
          </div>

          {/* Newsletter */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="font-display text-sm font-bold tracking-wide text-[#FFFFFF]">
              Join the Drop List
            </h3>
            <p className="text-sm text-[#E8DCCB]/75 leading-relaxed">
              Early access to limited Kochi drops, Retro Kerala capsules, and campus pop-ups.
            </p>
            <form onSubmit={handleSubscribe} className="flex items-stretch">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@campus.edu"
                aria-label="Email address for newsletter"
                className="flex-1 min-w-0 bg-[#FFFFFF]/10 border border-[#E8DCCB]/25 px-3.5 py-2.5 text-sm text-[#FFFFFF] placeholder:text-[#E8DCCB]/50 focus:outline-none focus:border-[#C6E385]"
              />
              <button
                type="submit"
                disabled={submitting}
                aria-label="Subscribe to newsletter"
                className="px-4 bg-[#C6E385] text-[#1F0E06] font-bold text-sm hover:bg-[#d4eb9e] transition-colors flex items-center justify-center shrink-0"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
            <div className="pt-2 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#E8DCCB]/60">
              <a
                href="/privacy-policy"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/privacy-policy');
                }}
                className="hover:text-[#FFFFFF]"
              >
                Privacy Policy
              </a>
              <a
                href="/terms"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/terms');
                }}
                className="hover:text-[#FFFFFF]"
              >
                Terms & Conditions
              </a>
              <a
                href="/admin"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/admin');
                }}
                className="hover:text-[#C6E385]"
              >
                Admin Console
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#E8DCCB]/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#E8DCCB]/60">
          <p>© {new Date().getFullYear()} TR1ILD (Trill D) Apparel Studio · Fort Kochi, Kerala.</p>
          <p>Wear Your Vibe · All prices inclusive of GST</p>
        </div>
      </RevealSection>
    </footer>
  );
};
