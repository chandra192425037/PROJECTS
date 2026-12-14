import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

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
