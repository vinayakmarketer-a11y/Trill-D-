import React, { useState } from 'react';
import { ChevronDown, Mail, MapPin, Phone } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { INSTAGRAM_URL, InstagramIcon, WHATSAPP_URL, WhatsAppIcon } from '../components/BrandIcons';
import { resolveAssetUrl } from '../constants/assets';

export const AboutPage: React.FC = () => {
  const { navigate } = useStore();
  return (
    <div className="bg-[#FFFFFF]">
      <section className="bg-[#FAF7F2] border-b border-[#1F0E06]/10">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-4">
          <p className="text-xs font-bold text-[#1F0E06]/60">TR1ILD · Pronounced Trill D · Kochi Studio</p>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#1F0E06] max-w-3xl text-balance">
            Your Language. Your Culture. Your Style.
          </h1>
          <p className="text-base sm:text-lg text-[#1F0E06]/75 max-w-2xl leading-relaxed">
            TR1ILD (Trill D) is a Malayalam-inspired unisex streetwear label created for a
            generation that expresses its identity through clean design, everyday Kerala culture,
            and heavyweight cotton silhouettes.
          </p>
        </div>
      </section>

      <section className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 overflow-hidden border border-[#1F0E06]/10">
          <img
            src={resolveAssetUrl('/src/assets/images/campaign_atelier_craft_1795894620065.jpg')}
            alt="TR1ILD 220 GSM fabric and stitching craft"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="lg:col-span-6 space-y-5">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1F0E06]">
            Why We Built TR1ILD
          </h2>
          <p className="text-sm sm:text-base text-[#1F0E06]/75 leading-relaxed">
            Too often, local language apparel relied on loud movie memes and thin blanks. We set out
            to build an independent streetwear studio where Malayalam typography sits naturally
            alongside architectural boxy cuts, bio-washed 180–240 GSM combed cotton, and grounded
            coastal tones.
          </p>
          <p className="text-sm sm:text-base text-[#1F0E06]/75 leading-relaxed">
            Whether you are walking into a 9 AM lecture, grabbing an evening meter-chaya, or
            customizing your own Malayalam Name Tee, TR1ILD is made to feel unmistakably yours.
          </p>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="px-6 py-3 bg-[#1F0E06] text-[#C6E385] text-xs font-extrabold tracking-wide"
          >
            Explore the Drops
          </button>
        </div>
      </section>
    </div>
  );
};

export const ContactPage: React.FC = () => {
  const { notify } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Order & Sizing');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, topic, message }),
      });
      const data = await res.json();
      if (res.ok) {
        notify(data.message, 'success');
        setName('');
        setEmail('');
        setMessage('');
      } else {
        notify(data.error || 'Could not send message', 'error');
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
      <div className="lg:col-span-5 space-y-6">
        <div className="space-y-2">
          <p className="text-xs font-semibold text-[#1F0E06]/60">Kochi Studio · Trill D</p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1F0E06]">
            Contact TR1ILD (Trill D)
          </h1>
          <p className="text-sm text-[#1F0E06]/75">
            Questions about college bulk drops, Malayalam custom printing, or an existing order?
            Drop us a line or message us directly on WhatsApp.
          </p>
        </div>

        <div className="space-y-4 text-sm text-[#1F0E06]/80 pt-2">
          <div className="flex items-start gap-3">
            <MapPin className="w-4 h-4 mt-1 shrink-0" />
            <span>Princess Street, Fort Kochi, Ernakulam, Kerala 682001</span>
          </div>
          <div className="flex items-center gap-3">
            <Mail className="w-4 h-4 shrink-0" />
            <span>hello@tr1ild.in</span>
          </div>
          <div className="flex items-center gap-3">
            <Phone className="w-4 h-4 shrink-0" />
            <a href="tel:+919995213481" className="font-mono-num hover:underline">
              +91 99952 13481 (Mon–Sat, 10 AM – 6 PM IST)
            </a>
          </div>
          <div className="pt-2 flex flex-wrap gap-3">
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#1F0E06] text-[#FFFFFF] text-xs font-bold hover:bg-[#331B0E] transition-colors"
            >
              <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
              <span>WhatsApp 9995213481</span>
            </a>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#1F0E06]/25 text-[#1F0E06] text-xs font-bold hover:bg-[#E8DCCB]/40 transition-colors"
            >
              <InstagramIcon className="w-4 h-4" />
              <span>@tr1ld.shop.online</span>
            </a>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="lg:col-span-7 p-6 sm:p-8 bg-[#FAF7F2] border border-[#1F0E06]/15 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold mb-1">Your Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#FFFFFF] border border-[#1F0E06]/25 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Email *</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#FFFFFF] border border-[#1F0E06]/25 text-sm"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold mb-1">Topic</label>
          <select
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-[#FFFFFF] border border-[#1F0E06]/25 text-sm"
          >
            <option>Order & Sizing</option>
            <option>Student Verification</option>
            <option>Custom Malayalam Name Tee</option>
            <option>College Fest / Crew Bulk Order</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold mb-1">Message *</label>
          <textarea
            required
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-[#FFFFFF] border border-[#1F0E06]/25 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={sending}
          className="px-6 py-3 bg-[#1F0E06] text-[#C6E385] text-xs font-bold"
        >
          {sending ? 'Sending...' : 'Send Message'}
        </button>
      </form>
    </div>
  );
};

export const FaqPage: React.FC = () => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const faqs = [
    {
      q: 'How is TR1ILD pronounced?',
      a: 'TR1ILD is pronounced "Trill D" — combining streetwear confidence with Malayalam street identity.',
    },
    {
      q: 'What is the difference between Oversized Fit and Regular Fit?',
      a: 'Our Oversized Fit uses a boxy drop-shoulder pattern (+2" chest room) in 200–240 GSM jersey. Regular Fit follows classic structured unisex sizing without dropped shoulders.',
    },
    {
      q: 'How does the 20%–30% Student Discount work?',
      a: 'Students aged 15–22 can upload their valid school, college, or institute ID on the Student Verification page. After an admin verifies your ID, a personal multi-use coupon code is issued to your email.',
    },
    {
      q: 'Can I preview my Malayalam Name Tee before buying?',
      a: 'Yes! On any Malayalam Name Tee product page, type or select your Malayalam script name and watch the live tee mockup update instantly before adding it to your bag.',
    },
    {
      q: 'How long does delivery take across Kerala and India?',
      a: 'Standard orders ship from Kochi within 24–48 hours. Delivery takes 2–4 business days across Kerala and 4–6 business days across major Indian cities.',
    },
  ];

  return (
    <div className="max-w-[880px] mx-auto px-4 sm:px-6 py-14 space-y-8 min-h-[65vh]">
      <div>
        <p className="text-xs font-semibold text-[#1F0E06]/60">Help Center</p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1F0E06] mt-1">
          Frequently Asked Questions
        </h1>
      </div>
      <div className="border-t border-[#1F0E06]/15">
        {faqs.map((item, idx) => (
          <div key={idx} className="border-b border-[#1F0E06]/15">
            <button
              type="button"
              onClick={() => setOpenIdx(openIdx === idx ? null : idx)}
              className="w-full py-5 flex items-center justify-between text-left gap-4"
            >
              <span className="font-display text-base font-bold text-[#1F0E06]">{item.q}</span>
              <ChevronDown
                className={`w-4 h-4 shrink-0 transition-transform ${
                  openIdx === idx ? 'rotate-180' : ''
                }`}
              />
            </button>
            {openIdx === idx && (
              <p className="pb-5 text-sm text-[#1F0E06]/75 leading-relaxed">{item.a}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export const SizeGuidePage: React.FC = () => (
  <div className="max-w-[960px] mx-auto px-4 sm:px-6 py-14 space-y-8 min-h-[65vh]">
    <div className="space-y-2">
      <p className="text-xs font-semibold text-[#1F0E06]/60">Unisex Streetwear Proportions</p>
      <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1F0E06]">
        Size Guide
      </h1>
      <p className="text-sm text-[#1F0E06]/75">
        All TR1ILD garments are pre-shrunk and measured flat in inches (+/- 0.5" tolerance).
      </p>
    </div>

    <div className="border border-[#1F0E06]/15 overflow-x-auto">
      <table className="w-full text-sm text-left">
        <thead className="bg-[#FAF7F2] border-b border-[#1F0E06]/15 text-xs">
          <tr>
            <th className="p-4">Size</th>
            <th className="p-4">Oversized Chest</th>
            <th className="p-4">Oversized Length</th>
            <th className="p-4">Regular Chest</th>
            <th className="p-4">Regular Length</th>
          </tr>
        </thead>
        <tbody className="font-mono-num">
          {[
            ['S', '42"', '27.5"', '38"', '26.5"'],
            ['M', '44"', '28.5"', '40"', '27.5"'],
            ['L', '46"', '29.5"', '42"', '28.5"'],
            ['XL', '48"', '30.5"', '44"', '29.5"'],
            ['XXL', '50"', '31.5"', '46"', '30.5"'],
          ].map((row) => (
            <tr key={row[0]} className="border-b border-[#1F0E06]/10">
              <td className="p-4 font-bold">{row[0]}</td>
              <td className="p-4">{row[1]}</td>
              <td className="p-4">{row[2]}</td>
              <td className="p-4">{row[3]}</td>
              <td className="p-4">{row[4]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

export const PolicyPage: React.FC<{
  title: string;
  subtitle: string;
  sections: Array<{ heading: string; body: string }>;
}> = ({ title, subtitle, sections }) => (
  <div className="max-w-[840px] mx-auto px-4 sm:px-6 py-14 space-y-8 min-h-[65vh]">
    <div className="space-y-2 border-b border-[#1F0E06]/10 pb-6">
      <p className="text-xs font-semibold text-[#1F0E06]/60">{subtitle}</p>
      <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1F0E06]">{title}</h1>
    </div>
    <div className="space-y-6">
      {sections.map((s, idx) => (
        <div key={idx} className="space-y-2">
          <h2 className="font-display text-lg font-bold text-[#1F0E06]">{s.heading}</h2>
          <p className="text-sm text-[#1F0E06]/80 leading-relaxed">{s.body}</p>
        </div>
      ))}
    </div>
  </div>
);
