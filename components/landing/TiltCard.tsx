'use client';

import { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useReducedMotion } from 'framer-motion';

interface TiltCardProps {
  children: React.ReactNode;
  style?: React.CSSProperties;
  maxTilt?: number;
  delay?: number;
}

export default function TiltCard({
  children,
  style,
  maxTilt = 4.5,
  delay = 0,
}: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [hovered, setHovered] = useState(false);
  const [glowPos, setGlowPos] = useState({ x: 50, y: 50 });

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);

  const rotateX = useSpring(rawRotateX, { stiffness: 240, damping: 26, mass: 0.6 });
  const rotateY = useSpring(rawRotateY, { stiffness: 240, damping: 26, mass: 0.6 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    rawRotateX.set((0.5 - py) * (maxTilt * 2));
    rawRotateY.set((px - 0.5) * (maxTilt * 2));
    setGlowPos({ x: px * 100, y: py * 100 });
  };

  const handleMouseLeave = () => {
    setHovered(false);
    rawRotateX.set(0);
    rawRotateY.set(0);
  };

  return (
    /* Outer wrapper handles scroll-reveal cleanly without colliding with 3D tilt */
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.4, delay, ease: [0.16, 1, 0.3, 1] }}
      style={{ perspective: 900, height: '100%' }}
    >
      {/* Inner card handles 3D tilt — NO CSS transform transition so framer-motion never jitters */}
      <motion.div
        ref={ref}
        onMouseEnter={() => setHovered(true)}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          position: 'relative',
          overflow: 'hidden',
          background: 'var(--bg-card)',
          border: `0.5px solid ${hovered ? 'var(--border-strong)' : 'var(--border)'}`,
          borderRadius: '14px',
          boxShadow: hovered ? 'var(--shadow-lg)' : 'none',
          transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
          rotateX: prefersReducedMotion ? 0 : rotateX,
          rotateY: prefersReducedMotion ? 0 : rotateY,
          transformStyle: 'preserve-3d',
          willChange: 'transform',
          ...style,
        }}
      >
        {!prefersReducedMotion && (
          <div
            aria-hidden
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              opacity: hovered ? 1 : 0,
              transition: 'opacity 0.25s ease',
              background: `radial-gradient(280px circle at ${glowPos.x}% ${glowPos.y}%, rgba(217, 119, 6, 0.065), transparent 70%)`,
            }}
          />
        )}
        <div style={{ position: 'relative', zIndex: 1, height: '100%' }}>
          {children}
        </div>
      </motion.div>
    </motion.div>
  );
}
