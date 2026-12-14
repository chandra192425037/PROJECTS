import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

/**
 * Alphenex Lab-inspired Magnetic Button:
 * Tracks pointer offset within the button bounds and applies smooth magnetic drift.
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
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.28;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.28;
    setPos({ x: dx, y: dy });
  };

  const reset = () => setPos({ x: 0, y: 0 });

  const baseClass =
    variant === 'primary'
      ? 'bg-[#c8ff32] text-black hover:bg-[#d7ff66] border border-[#c8ff32]'
      : 'bg-zinc-900/80 text-zinc-100 hover:border-[#c8ff32]/60 border border-zinc-700';

  const content = (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={reset}
      style={{ transform: `translate3d(${pos.x}px, ${pos.y}px, 0)` }}
      className={`inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-semibold transition-transform duration-200 ease-out cursor-pointer ${baseClass}`}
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
 * Alphenex Lab-inspired Odometer Rolling Counter:
 * Smoothly animates numerical metrics when scrolled into view.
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
 * Alphenex Lab-inspired Holographic 3D Tilt Card:
 * Tracks cursor position to tilt in 3D and project a dynamic iridescent sheen.
 */
export function HolographicCard({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, mx: 50, my: 50, active: false });

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 10,
      ry: (px - 0.5) * 10,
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
        transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transition: tilt.active ? 'transform 80ms ease-out' : 'transform 320ms ease-out',
      }}
      className={`relative rounded-2xl border border-zinc-800 bg-zinc-900/75 backdrop-blur-md overflow-hidden ${className}`}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300"
        style={{
          opacity: tilt.active ? 1 : 0,
          background: `radial-gradient(420px circle at ${tilt.mx}% ${tilt.my}%, rgba(200,255,50,0.14), rgba(56,189,248,0.08) 40%, transparent 70%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}

/**
 * Discrete Expanding Tabs powered by Framer Motion shared layoutId.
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
    <div className="inline-flex flex-wrap gap-1.5 p-1.5 rounded-full bg-zinc-900/90 border border-zinc-800">
      {tabs.map((tab) => {
        const isSelected = active === tab;
        return (
          <button
            key={tab}
            type="button"
            onClick={() => onChange(tab)}
            className={`relative px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
              isSelected ? 'text-black' : 'text-zinc-400 hover:text-zinc-100'
            }`}
          >
            {isSelected && (
              <motion.span
                layoutId="alphenex-active-pill"
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="absolute inset-0 rounded-full bg-[#c8ff32]"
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
 * Scroll-Velocity Marquee ticker.
 */
export function VelocityMarquee({ items }: { items: string[] }) {
  const doubled = [...items, ...items];
  return (
    <div className="w-full overflow-hidden border-y border-zinc-800/80 bg-zinc-950/80 py-3.5">
      <div className="animate-marquee gap-8 items-center">
        {doubled.map((item, idx) => (
          <div key={idx} className="flex items-center gap-8 shrink-0">
            <span className="text-xs font-mono uppercase tracking-[0.2em] text-zinc-300">{item}</span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#c8ff32]" />
          </div>
        ))}
      </div>
    </div>
  );
}
