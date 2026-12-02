import React from 'react';
import { motion } from 'motion/react';
import { getFabricThickness } from '../constants/fabric';

interface ThicknessMeterProps {
  gsm: number;
  variant?: 'card' | 'inline' | 'detail';
}

export const ThicknessMeter: React.FC<ThicknessMeterProps> = ({ gsm, variant = 'card' }) => {
  const spec = getFabricThickness(gsm);

  if (variant === 'card') {
    return (
      <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 bg-[#FAF7F2] border border-[#1F0E06]/10">
        <div className="flex items-center gap-1.5 min-w-0">
          <span
            className="inline-flex items-end gap-0.5 shrink-0"
            aria-label={`Cloth thickness level ${spec.level} of 4`}
          >
            {[1, 2, 3, 4].map((bar) => (
              <motion.span
                key={bar}
                initial={{ scaleY: 0.2, opacity: 0.4 }}
                whileInView={{ scaleY: 1, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: bar * 0.05 }}
                style={{ transformOrigin: 'bottom' }}
                className={`w-1 transition-colors ${
                  bar === 1 ? 'h-1.5' : bar === 2 ? 'h-2' : bar === 3 ? 'h-2.5' : 'h-3'
                } ${bar <= spec.level ? 'bg-[#1F0E06]' : 'bg-[#1F0E06]/20'}`}
              />
            ))}
          </span>
          <span className="font-mono-num text-[11px] font-bold text-[#1F0E06] shrink-0">
            {spec.gsm} GSM
          </span>
          <span className="text-[11px] text-[#1F0E06]/70 truncate">
            · {spec.tierLabel.replace(/^\d+\s*GSM\s*·\s*/, '')}
          </span>
        </div>
        {spec.gsm === 240 && (
          <span className="px-1.5 py-0.5 bg-[#C6E385] text-[#1F0E06] text-[10px] font-extrabold shrink-0">
            Trending
          </span>
        )}
      </div>
    );
  }

  if (variant === 'inline') {
    return (
      <div className="p-3 bg-[#FAF7F2] border border-[#1F0E06]/12 space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold text-[#1F0E06]">
            Cloth Thickness · <span className="font-malayalam">തുണിയുടെ കട്ടി</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-flex items-end gap-0.5">
              {[1, 2, 3, 4].map((bar) => (
                <motion.span
                  key={bar}
                  initial={{ scaleY: 0.2 }}
                  animate={{ scaleY: 1 }}
                  transition={{ duration: 0.35, delay: bar * 0.06 }}
                  style={{ transformOrigin: 'bottom' }}
                  className={`w-1.5 ${
                    bar === 1 ? 'h-2' : bar === 2 ? 'h-2.5' : bar === 3 ? 'h-3' : 'h-3.5'
                  } ${bar <= spec.level ? 'bg-[#1F0E06]' : 'bg-[#1F0E06]/20'}`}
                />
              ))}
            </span>
            <span className="font-mono-num text-xs font-extrabold text-[#1F0E06]">
              {spec.gsm} GSM
            </span>
          </span>
        </div>
        <p className="text-xs text-[#1F0E06]/75 leading-snug">
          <span className="font-semibold text-[#1F0E06]">{spec.tierLabel}</span> — {spec.feel}
        </p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="p-4 bg-[#FAF7F2] border border-[#1F0E06]/15 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#1F0E06]/60">
            Cloth Thickness · <span className="font-malayalam normal-case">തുണിയുടെ കട്ടി</span>
          </p>
          <p className="font-display text-base font-extrabold text-[#1F0E06] mt-0.5">
            {spec.tierLabel}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-2 py-1 bg-[#C6E385] text-[#1F0E06] text-[11px] font-extrabold">
            {spec.badge}
          </span>
          <span
            className="inline-flex items-end gap-1 px-2.5 py-1.5 bg-[#FFFFFF] border border-[#1F0E06]/15"
            aria-label={`Thickness level ${spec.level} out of 4`}
          >
            {[1, 2, 3, 4].map((bar) => (
              <motion.span
                key={bar}
                initial={{ scaleY: 0.2 }}
                animate={{ scaleY: 1 }}
                transition={{ duration: 0.4, delay: bar * 0.07 }}
                style={{ transformOrigin: 'bottom' }}
                className={`w-1.5 ${
                  bar === 1 ? 'h-2' : bar === 2 ? 'h-2.5' : bar === 3 ? 'h-3.5' : 'h-4'
                } ${bar <= spec.level ? 'bg-[#1F0E06]' : 'bg-[#1F0E06]/20'}`}
              />
            ))}
          </span>
        </div>
      </div>

      <p className="font-malayalam text-xs font-semibold text-[#1F0E06]/80">
        {spec.malayalamLabel} · {spec.weave}
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-[#1F0E06]/10 text-xs text-[#1F0E06]/80">
        <div>
          <span className="block text-[10px] font-bold uppercase tracking-wider text-[#1F0E06]/55">
            Drape & Feel
          </span>
          <span>{spec.feel}</span>
        </div>
        <div>
          <span className="block text-[10px] font-bold uppercase tracking-wider text-[#1F0E06]/55">
            Best Suited For
          </span>
          <span>{spec.bestFor}</span>
        </div>
      </div>
    </motion.div>
  );
};
