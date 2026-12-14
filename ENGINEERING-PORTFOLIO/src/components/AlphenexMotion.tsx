import React, { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

/**
 * Refined Magnetic Pill Button with clean Coral-Orange -> Rose Gradient Accent.
 */
export function MagneticButton({
  children,
  href,
  onClick,
  variant = 'primary',
}: {
  children: React.ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: 'primary' | 'ghost';
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setPos({
      x: (e.clientX - (rect.left + rect.width / 2)) * 0.24,
      y: (e.clientY - (rect.top + rect.height / 2)) * 0.24,
    });
  };

  const baseClass =
    variant === 'primary'
      ? 'bg-gradient-to-r from-[#ff6b2b] to-[#f43f5e] text-white shadow-[0_10px_28px_-8px_rgba(255,107,43,0.45)] hover:shadow-[0_14px_36px_-6px_rgba(244,63,94,0.55)]'
      : 'bg-[#1e1e24]/90 text-white border border-white/15 hover:border-[#ff6b2b]/60 backdrop-blur-xl';

  const content = (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={() => setPos({ x: 0, y: 0 })}
      style={{ transform: `translate3d(${pos.x}px, ${pos.y}px, 0)` }}
      className={`inline-flex items-center gap-2.5 px-6 py-3 rounded-full text-sm font-semibold transition-all duration-200 ease-out cursor-pointer ${baseClass}`}
    >
      {children}
    </div>
  );

  if (href) {
    return (
      <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
        {content}
      </a>
    );
  }
  return <button type="button" onClick={onClick}>{content}</button>;
}

/**
 * Odometer Rolling Telemetry Counter.
 */
export function OdometerCounter({ target, suffix = '' }: { target: number; suffix?: string }) {
  const [val, setVal] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    const obs = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) return;
        const start = performance.now();
        const duration = 900;
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          setVal(Math.round(eased * target));
          if (t < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
        obs.disconnect();
      },
      { threshold: 0.3 }
    );
    obs.observe(el);
    return () => {
      obs.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [target]);

  return (
    <span ref={ref} className="tabular-nums font-mono">
      {val}
      {suffix}
    </span>
  );
}

/**
 * Clean Light-Black Matte Glass Card with Subtle Cursor Rim Spotlight (zero heavy red flood).
 */
export function HolographicCard({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, mx: 50, my: 50, active: false });

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 5,
      ry: (px - 0.5) * 5,
      mx: px * 100,
      my: py * 100,
      active: true,
    });
  };

  return (
    <div
      onMouseMove={onMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0, mx: 50, my: 50, active: false })}
      style={{
        transform: `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transition: tilt.active ? 'transform 90ms ease-out' : 'transform 350ms cubic-bezier(0.22,1,0.36,1)',
        borderColor: tilt.active ? 'rgba(255, 107, 43, 0.35)' : 'rgba(255, 255, 255, 0.08)',
      }}
      className={`relative rounded-[24px] border bg-[#1d1d23]/88 backdrop-blur-2xl overflow-hidden shadow-[0_20px_50px_-24px_rgba(0,0,0,0.65)] transition-colors duration-300 ${className}`}
    >
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: tilt.active ? 1 : 0,
          background: `radial-gradient(320px circle at ${tilt.mx}% ${tilt.my}%, rgba(255,107,43,0.09), rgba(244,63,94,0.05) 45%, transparent 72%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}

/**
 * Refined Animated Line Divider (no snake blobs—just a delicate hairline horizon curve + nodes).
 */
export function AnimatedPlasmaLinesDivider({ label }: { label: string }) {
  return (
    <div className="relative max-w-7xl mx-auto px-6 py-4 select-none">
      <div className="relative flex items-center justify-center">
        <div className="h-px w-full bg-gradient-to-r from-transparent via-white/15 to-transparent" />
        <div className="absolute inset-x-12 h-px bg-gradient-to-r from-transparent via-[#ff6b2b]/50 to-transparent" />
        <span className="relative px-4 py-1 rounded-full bg-[#16161a] border border-white/10 text-[10px] font-mono uppercase tracking-[0.24em] text-zinc-300">
          {label}
        </span>
      </div>
    </div>
  );
}

/**
 * Spring Expanding Tabs powered by Framer Motion layoutId.
 */
export function DiscreteExpandingTabs({
  tabs,
  active,
  onChange,
}: {
  tabs: string[];
  active: string;
  onChange: (t: string) => void;
}) {
  return (
    <div className="inline-flex flex-wrap gap-1.5 p-1.5 rounded-full bg-[#1d1d23] border border-white/10">
      {tabs.map((tab) => {
        const isSelected = active === tab;
        return (
          <button
            key={tab}
            type="button"
            onClick={() => onChange(tab)}
            className={`relative px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
              isSelected ? 'text-white' : 'text-zinc-400 hover:text-white'
            }`}
          >
            {isSelected && (
              <motion.span
                layoutId="portfolio-tab-pill"
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="absolute inset-0 rounded-full bg-gradient-to-r from-[#ff6b2b] to-[#f43f5e]"
              />
            )}
            <span className="relative z-10">{tab}</span>
          </button>
        );
      })}
    </div>
  );
}

/**
 * True Scroll-Driven 3D Z-Depth Stage Wrapper (Dora AI / Immersive Studio style):
 * Drives rotateX, translateZ, scale, and opacity smoothly from viewport scroll progress.
 */
export function SpatialScrollStage({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const rotateX = useTransform(scrollYProgress, [0, 0.28, 0.72, 1], [11, 0, 0, -9]);
  const scale = useTransform(scrollYProgress, [0, 0.25, 0.78, 1], [0.91, 1, 1, 0.94]);
  const y = useTransform(scrollYProgress, [0, 0.28, 0.75, 1], [56, 0, 0, -44]);
  const opacity = useTransform(scrollYProgress, [0, 0.16, 0.85, 1], [0.15, 1, 1, 0.25]);

  return (
    <div ref={ref} className={`perspective-stage ${className}`}>
      <motion.div
        style={{
          rotateX,
          scale,
          y,
          opacity,
          transformOrigin: '50% 50% -120px',
        }}
        className="preserve-3d will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Right-Edge 3D Flight Depth Rail & Live Z-Coordinate HUD.
 */
export function SpatialDepthHUD({
  progress,
  chapterLabel,
}: {
  progress: number;
  chapterLabel: string;
}) {
  const depthMeters = (8 - progress * 106).toFixed(1);
  const pct = Math.round(progress * 100);

  return (
    <>
      {/* Fixed Bottom-Left Architectural Telemetry Pill */}
      <div className="hidden sm:flex fixed bottom-5 left-5 z-40 items-center gap-3 px-4 py-2 rounded-full bg-[#191920]/85 border border-white/10 backdrop-blur-2xl shadow-[0_14px_40px_rgba(0,0,0,0.55)] pointer-events-none">
        <span className="w-2 h-2 rounded-sm bg-gradient-to-r from-[#ff6b2b] to-[#f43f5e]" />
        <span className="font-mono text-[11px] tracking-[0.14em] uppercase text-white font-semibold">
          {chapterLabel}
        </span>
        <span className="h-3 w-px bg-white/15" />
        <span className="font-mono text-[11px] text-[#ff6b2b] tabular-nums">Z: {depthMeters}m</span>
        <span className="font-mono text-[11px] text-zinc-400 tabular-nums">{pct}%</span>
      </div>

      {/* Fixed Right-Edge Laser Depth Scrub Rail */}
      <div className="hidden lg:flex fixed right-5 top-1/2 -translate-y-1/2 z-40 flex-col items-center gap-2 pointer-events-none">
        <span className="font-mono text-[9px] text-zinc-500 tracking-widest">00M</span>
        <div className="relative w-1 h-44 rounded-full bg-white/10 overflow-hidden">
          <div
            className="w-full rounded-full bg-gradient-to-b from-[#ff6b2b] to-[#f43f5e] transition-[height] duration-75"
            style={{ height: `${Math.max(6, pct)}%` }}
          />
        </div>
        <span className="font-mono text-[9px] text-[#ff6b2b] tracking-widest">-98M</span>
      </div>
    </>
  );
}

/**
 * Sleek Engineering Stack Marquee.
 */
export function VelocityMarquee({ items }: { items: string[] }) {
  const doubled = [...items, ...items];
  return (
    <div className="w-full overflow-hidden border-y border-white/10 bg-[#1a1a20]/80 py-3.5 backdrop-blur-md">
      <div className="animate-marquee gap-8 items-center">
        {doubled.map((item, idx) => (
          <div key={idx} className="flex items-center gap-8 shrink-0">
            <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-zinc-300">{item}</span>
            <span className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-[#ff6b2b] to-[#f43f5e]" />
          </div>
        ))}
      </div>
    </div>
  );
}
