import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion';

/**
 * Custom Physics-Damped Desktop Cursor (subtle dot -> morphs to crisp action label over interactive targets).
 */
export function BespokeCursor() {
  const [label, setLabel] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);
  const x = useSpring(mouseX, { stiffness: 420, damping: 32, mass: 0.45 });
  const y = useSpring(mouseY, { stiffness: 420, damping: 32, mass: 0.45 });

  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return;

    const onMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      if (!visible) setVisible(true);
      const target = e.target as HTMLElement | null;
      const marked = target?.closest('[data-cursor]') as HTMLElement | null;
      setLabel(marked ? marked.getAttribute('data-cursor') : null);
    };

    const onLeave = () => setVisible(false);
    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [mouseX, mouseY, visible]);

  if (!visible) return null;

  return (
    <motion.div
      style={{ x, y }}
      className="fixed top-0 left-0 z-[90] pointer-events-none hidden lg:flex -translate-x-1/2 -translate-y-1/2"
    >
      <motion.div
        animate={{
          width: label ? 'auto' : 9,
          height: label ? 32 : 9,
          paddingLeft: label ? 14 : 0,
          paddingRight: label ? 14 : 0,
        }}
        transition={{ type: 'spring', stiffness: 420, damping: 30 }}
        className={`rounded-full flex items-center justify-center whitespace-nowrap ${
          label
            ? 'bg-[#ff4d00] text-[#0b0b0d] font-mono-tech text-[10px] font-semibold uppercase tracking-[0.14em] shadow-xl'
            : 'bg-[#f2efe9] mix-blend-difference'
        }`}
      >
        {label}
      </motion.div>
    </motion.div>
  );
}

/**
 * Clean Clipped Baseline Reveal for Hero Heading & Intro Lines (Immediate entrance, zero blocking curtain).
 */
export function SplitMaskLine({
  children,
  delay = 0,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <span className={`block overflow-hidden ${className}`}>
      <motion.span
        initial={{ y: '105%', opacity: 0.2 }}
        animate={{ y: '0%', opacity: 1 }}
        transition={{ duration: 0.78, delay, ease: [0.16, 1, 0.3, 1] }}
        className="block"
      >
        {children}
      </motion.span>
    </span>
  );
}

/**
 * Liquid Cloud Flow Projection Overlay:
 * When clicking any project slide, renders an organic vapor/liquid turbulence cloud bloom
 * that projects the case study cleanly out of soft mist from your click coordinates.
 */
export function LiquidCloudProjection({
  open,
  origin,
  onClose,
  children,
}: {
  open: boolean;
  origin: { x: number; y: number } | null;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const ox = origin ? `${origin.x}px` : '50%';
  const oy = origin ? `${origin.y}px` : '50%';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-hidden"
        >
          {/* SVG Liquid Displacement Cloud Filter */}
          <svg className="hidden" aria-hidden="true">
            <defs>
              <filter id="liquid-vapor-morph">
                <feTurbulence type="fractalNoise" baseFrequency="0.015 0.025" numOctaves="3" seed="7" result="noise">
                  <animate attributeName="baseFrequency" values="0.02 0.03;0.008 0.014;0.02 0.03" dur="14s" repeatCount="indefinite" />
                </feTurbulence>
                <feDisplacementMap in="SourceGraphic" in2="noise" scale="48" xChannelSelector="R" yChannelSelector="G" />
              </filter>
            </defs>
          </svg>

          {/* Expanding Backdrop Mist Veil */}
          <motion.div
            initial={{ clipPath: `circle(2% at ${ox} ${oy})`, backdropFilter: 'blur(0px)' }}
            animate={{ clipPath: `circle(150% at ${ox} ${oy})`, backdropFilter: 'blur(18px)' }}
            exit={{ clipPath: `circle(0% at ${ox} ${oy})`, backdropFilter: 'blur(0px)' }}
            transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 bg-[#070709]/82"
          />

          {/* Swirling Volumetric Cloud Vapor Bloom projecting out of click origin */}
          <motion.div
            initial={{ scale: 0.15, opacity: 0.95 }}
            animate={{ scale: 2.2, opacity: 0.35 }}
            exit={{ scale: 0.1, opacity: 0 }}
            transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
            style={{
              left: ox,
              top: oy,
              filter: 'url(#liquid-vapor-morph)',
              background:
                'radial-gradient(circle, rgba(255,107,43,0.42) 0%, rgba(242,239,233,0.18) 38%, rgba(255,77,0,0.08) 65%, transparent 78%)',
            }}
            className="pointer-events-none fixed -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] rounded-full"
          />

          {/* Crisp Projected Case Panel expanding smoothly out of mist */}
          <motion.div
            initial={{
              opacity: 0,
              scale: 0.72,
              y: 36,
              filter: 'blur(18px)',
              clipPath: 'ellipse(38% 32% at 50% 50%)',
            }}
            animate={{
              opacity: 1,
              scale: 1,
              y: 0,
              filter: 'blur(0px)',
              clipPath: 'ellipse(140% 140% at 50% 50%)',
            }}
            exit={{
              opacity: 0,
              scale: 0.84,
              y: 20,
              filter: 'blur(14px)',
              clipPath: 'ellipse(35% 28% at 50% 50%)',
            }}
            transition={{ duration: 0.68, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 w-full max-w-3xl max-h-[88vh] rounded-[28px] bg-[#111116]/95 border border-white/15 shadow-[0_32px_90px_-15px_rgba(255,77,0,0.22)] flex flex-col overflow-hidden"
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Weighted Action Pill Button.
 */
export function StudioButton({
  children,
  href,
  onClick,
  variant = 'outline',
}: {
  children: React.ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: 'outline' | 'solid';
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [delta, setDelta] = useState({ x: 0, y: 0 });

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    setDelta({
      x: (e.clientX - (r.left + r.width / 2)) * 0.2,
      y: (e.clientY - (r.top + r.height / 2)) * 0.2,
    });
  };

  const inner = (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={() => setDelta({ x: 0, y: 0 })}
      style={{ transform: `translate3d(${delta.x}px, ${delta.y}px, 0)` }}
      className={`group relative overflow-hidden inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full text-xs font-mono-tech uppercase tracking-[0.14em] transition-transform duration-300 ease-out cursor-pointer ${
        variant === 'solid'
          ? 'bg-[#f2efe9] text-[#0b0b0d]'
          : 'border border-white/20 text-[#f2efe9] bg-transparent'
      }`}
    >
      <span
        className={`absolute inset-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          variant === 'solid' ? 'bg-[#ff4d00]' : 'bg-[#f2efe9]'
        }`}
      />
      <span className="relative z-10 inline-flex items-center gap-2.5 group-hover:text-[#0b0b0d] transition-colors duration-300">
        {children}
      </span>
    </div>
  );

  if (href) {
    return (
      <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
        {inner}
      </a>
    );
  }
  return (
    <button type="button" onClick={onClick}>
      {inner}
    </button>
  );
}
