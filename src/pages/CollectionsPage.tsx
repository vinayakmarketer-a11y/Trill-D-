import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { RevealSection } from '../components/MotionPrimitives';
import { resolveAssetUrl } from '../constants/assets';

export const CollectionsPage: React.FC = () => {
  const { collections, products, navigate } = useStore();

  return (
    <div className="bg-[#FFFFFF]">
      <div className="bg-[#FAF7F2] border-b border-[#1F0E06]/10">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-3">
          <p className="text-xs font-semibold text-[#1F0E06]/60">TR1ILD Signature Capsules</p>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#1F0E06]">
            Five Expressions of Malayalam Streetwear
          </h1>
          <p className="text-base text-[#1F0E06]/75 max-w-2xl">
            From single-word chest typography to custom Malayalam name tees and Retro Kerala street
            art—choose the capsule that speaks your vibe.
          </p>
        </div>
      </div>

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
        {collections.map((col, index) => {
          const count = products.filter((p) => p.collectionSlug === col.slug).length;
          const reverse = index % 2 === 1;
          return (
            <RevealSection key={col.slug} delay={index * 0.04}>
              <div className="group grid grid-cols-1 lg:grid-cols-12 border border-[#1F0E06]/12 bg-[#FFFFFF] overflow-hidden items-stretch hover:border-[#1F0E06]/30 transition-colors">
                <div
                  className={`lg:col-span-6 aspect-[4/3] lg:aspect-auto lg:min-h-[360px] overflow-hidden ${
                    reverse ? 'lg:order-2' : ''
                  }`}
                >
                  <img
                    src={resolveAssetUrl(col.image)}
                    alt={col.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div
                  className={`lg:col-span-6 p-8 sm:p-12 flex flex-col justify-center space-y-5 ${
                    reverse ? 'lg:order-1' : ''
                  }`}
                >
                  <div className="text-xs font-semibold text-[#1F0E06]/60">
                    {col.accentLabel} · <span className="font-mono-num">{count} Styles</span>
                  </div>
                  <div>
                    <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1F0E06]">
                      {col.name}
                    </h2>
                    <p className="font-malayalam text-lg font-bold text-[#1F0E06]/75 mt-1">
                      {col.malayalamTitle}
                    </p>
                  </div>
                  <p className="text-sm sm:text-base text-[#1F0E06]/75 leading-relaxed">
                    {col.description}
                  </p>
                  <div className="pt-2">
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => navigate(`/collections/${col.slug}`)}
                      className="inline-flex items-center gap-2 px-6 py-3 bg-[#1F0E06] text-[#C6E385] text-xs font-bold tracking-wide hover:bg-[#331B0E] transition-colors"
                    >
                      Explore {col.name} <ArrowRight className="w-4 h-4" />
                    </motion.button>
                  </div>
                </div>
              </div>
            </RevealSection>
          );
        })}
      </div>
    </div>
  );
};
