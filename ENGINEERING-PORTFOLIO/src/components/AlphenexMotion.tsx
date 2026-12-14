import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

/**
 * Magnetic Ember Button with Orange-to-Red Plasma Glow.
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
      x: (e.clientX - (rect.left + rect.width / 2)) * 0.26,
      y: (e.clientY - (rect.top + rect.height / 2)) * 0.26,
    });
  };

  const baseClass =
    variant === 'primary'
      ? 'bg-gradient-to-r from-[#ff6a1a] via-[#ff421c] to-[#ef233c] text-white shadow-[0_12px_36px_-8px_rgba(255,75,28,0.65)] hover:shadow-[0_16px_44px_-6px_rgba(255,75,28,0.85)]'
      : 'bg-[#1a191f]/85 text-white border border-white/15 hover:border-[#ff5e1a]/70 backdrop-blur-xl';

  const content = (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={() => setPos({ x: 0, y: 0 })}
      style={{ transform: `translate3d(${pos.x}px, ${pos.y}px, 0)` }}
      className={`inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full text-sm font-semibold transition-all duration-200 ease-out cursor-pointer ${baseClass}`}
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
        const duration = 950;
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
 * RareUI / Inspora Animated Glowing-Border Holographic Tilt Card:
 * Light-black frosted surface with dynamic cursor orange-red plasma aura & smooth 3D tilt.
 */
export function HolographicCard({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, mx: 50, my: 50, active: false });

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 8,
      ry: (px - 0.5) * 8,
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
        transition: tilt.active ? 'transform 80ms ease-out' : 'transform 350ms cubic-bezier(0.22,1,0.36,1)',
      }}
      className={`group relative rounded-[26px] p-[1px] overflow-hidden bg-gradient-to-br from-white/15 via-white/5 to-[#ff4d1c]/25 hover:from-[#ff6a1a]/65 hover:via-[#ef233c]/45 hover:to-white/15 ${className}`}
    >
      <div className="relative h-full w-full rounded-[25px] bg-[#18181d]/92 backdrop-blur-2xl overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: tilt.active ? 1 : 0,
            background: `radial-gradient(380px circle at ${tilt.mx}% ${tilt.my}%, rgba(255,90,26,0.18), rgba(239,35,60,0.12) 45%, transparent 72%)`,
          }}
        />
        <div className="relative z-10 h-full">{children}</div>
      </div>
    </div>
  );
}

/**
 * Inspora Animated SVG Plasma Lines & Coordinate Place Nodes Section Divider.
 */
export function AnimatedPlasmaLinesDivider({ label }: { label: string }) {
  return (
    <div className="relative max-w-7xl mx-auto px-6 py-4 select-none">
      <svg viewBox="0 0 1200 72" className="w-full h-14 overflow-visible">
        <defs>
          <linearGradient id="plasma-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ff7b1c" stopOpacity="0.1" />
            <stop offset="35%" stopColor="#ff551a" stopOpacity="0.95" />
            <stop offset="65%" stopColor="#ef233c" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#ff2424" stopOpacity="0.1" />
          </linearGradient>
        </defs>
        <path
          d="M 0 36 C 240 6, 360 66, 600 36 C 840 6, 960 66, 1200 36"
          fill="none"
          stroke="url(#plasma-grad)"
          strokeWidth="1.5"
          opacity="0.3"
        />
        <path
          d="M 0 36 C 240 6, 360 66, 600 36 C 840 6, 960 66, 1200 36"
          fill="none"
          stroke="url(#plasma-grad)"
          strokeWidth="2.5"
          className="plasma-stroke-flow"
        />
        <circle cx="300" cy="36" r="4" fill="#ff6a1a" />
        <circle cx="600" cy="36" r="5" fill="#ff2626" />
        <circle cx="900" cy="36" r="4" fill="#ff6a1a" />
      </svg>
      <div className="text-center -mt-4">
        <span className="px-4 py-1 rounded-full bg-[#18181d] border border-[#ff551a]/30 text-[10px] font-mono uppercase tracking-[0.25em] text-zinc-200">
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
    <div className="inline-flex flex-wrap gap-1.5 p-1.5 rounded-full bg-[#19181f]/90 border border-white/10 backdrop-blur-xl">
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
                layoutId="rareui-active-pill"
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="absolute inset-0 rounded-full bg-gradient-to-r from-[#ff6a1a] to-[#ef233c]"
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
 * Scroll-Velocity Orange-Red Ember Ticker.
 */
export function VelocityMarquee({ items }: { items: string[] }) {
  const doubled = [...items, ...items];
  return (
    <div className="w-full overflow-hidden border-y border-white/10 bg-[#151419]/85 py-4 backdrop-blur-md">
      <div className="animate-marquee gap-8 items-center">
        {doubled.map((item, idx) => (
          <div key={idx} className="flex items-center gap-8 shrink-0">
            <span className="text-xs font-mono uppercase tracking-[0.22em] text-zinc-200">{item}</span>
            <span className="w-2 h-2 rounded-full bg-gradient-to-r from-[#ff6a1a] to-[#ef233c] shadow-[0_0_12px_#ff4d1c]" />
          </div>
        ))}
      </div>
    </div>
  );
}
