import React from 'react';
import { motion } from 'motion/react';

export const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface RevealSectionProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

export const RevealSection: React.FC<RevealSectionProps> = ({
  children,
  className = '',
  delay = 0,
  y = 22,
}) => (
  <motion.div
    initial={{ opacity: 0, y }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.08 }}
    transition={{ duration: 0.55, delay, ease: EDITORIAL_EASE }}
    className={className}
  >
    {children}
  </motion.div>
);

interface StaggerGridProps {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
}

export const StaggerGrid: React.FC<StaggerGridProps> = ({
  children,
  className = '',
  stagger = 0.06,
}) => (
  <motion.div
    initial="hidden"
    whileInView="visible"
    viewport={{ once: true, amount: 0.06 }}
    variants={{
      hidden: {},
      visible: {
        transition: {
          staggerChildren: stagger,
        },
      },
    }}
    className={className}
  >
    {children}
  </motion.div>
);

export const StaggerItem: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => (
  <motion.div
    variants={{
      hidden: { opacity: 0, y: 18 },
      visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.48, ease: EDITORIAL_EASE },
      },
    }}
    className={className}
  >
    {children}
  </motion.div>
);
