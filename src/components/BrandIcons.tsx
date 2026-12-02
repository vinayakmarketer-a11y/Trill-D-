import React from 'react';

export const WhatsAppIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    className={className}
  >
    <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.08c-.24.68-1.41 1.3-1.96 1.38-.51.07-1.15.1-1.85-.12-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.91-4.27-5.06-4.47-.15-.2-1.21-1.61-1.21-3.07 0-1.46.76-2.18 1.03-2.48.27-.3.59-.37.79-.37.2 0 .4.01.57.01.18 0 .43-.07.67.51.24.59.83 2.03.9 2.18.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.39-.45.52-.15.15-.3.31-.13.61.17.3.77 1.27 1.66 2.06 1.14 1.02 2.11 1.33 2.41 1.48.3.15.47.12.65-.07.18-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.73.82 2.03.96.3.15.49.22.57.34.07.13.07.72-.17 1.4z" />
  </svg>
);

export const InstagramIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
  >
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);

export const WHATSAPP_URL =
  'https://wa.me/919995213481?text=Hi%20Trill%20D%20(TR1ILD)!%20I%20would%20like%20to%20know%20more%20about%20your%20tees.';

export const INSTAGRAM_URL = 'https://instagram.com/tr1ld.shop.online';

export const FloatingWhatsAppButton: React.FC = () => (
  <a
    href={WHATSAPP_URL}
    target="_blank"
    rel="noopener noreferrer"
    aria-label="Chat with Trill D on WhatsApp (+91 99952 13481)"
    className="fixed bottom-5 right-5 z-40 group flex items-center gap-2.5 bg-[#1F0E06] text-[#FFFFFF] border border-[#C6E385]/40 px-3.5 py-2.5 shadow-xl hover:bg-[#331B0E] hover:-translate-y-0.5 active:scale-95 transition-all duration-200 animate-whatsapp-float"
  >
    <span className="w-8 h-8 bg-[#25D366] text-[#FFFFFF] flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105">
      <WhatsAppIcon className="w-5 h-5" />
    </span>
    <span className="hidden sm:flex flex-col text-left pr-1 leading-tight">
      <span className="text-[11px] font-bold text-[#C6E385]">WhatsApp Us</span>
      <span className="text-xs font-mono-num text-[#FFFFFF]">9995213481</span>
    </span>
  </a>
);
