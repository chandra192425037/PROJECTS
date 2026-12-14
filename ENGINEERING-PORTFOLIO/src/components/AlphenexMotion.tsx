import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion';

/**
 * Architectural Opening Curtain Preloader (~0.85s smooth baseline wipe).
 */
export function CurtainPreloader() {
  const [pct, setPct] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const duration = 680;
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setPct(Math.round(eased * 100));
      if (p < 1) {
        raf = requestAnimationFrame(step);
      } else {
        setTimeout(() => setDone(true), 140);
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          initial={{ y: 0 }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.75, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[100] bg-[#09090b] flex flex-col justify-between p-8 sm:p-12 pointer-events-none"
        >
          <div className="flex items-center justify-between font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#8b8882]">
            <span>G. Chandravardhan Reddy</span>
            <span>AI &amp; ML Engineering Folio</span>
          </div>

          <div className="flex items-end justify-between border-b border-white/10 pb-4">
            <span className="font-editorial italic text-3xl sm:text-5xl text-[#f2efe9]">
              Loading Index
            </span>
            <span className="font-mono-tech text-4xl sm:text-6xl font-medium tabular-nums text-[#ff4d00]">
              {String(pct).padStart(3, '0')}
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Custom Physics-Damped Studio Cursor (Desktop pointer only).
 * Morphs cleanly into a concise label badge over [data-cursor] elements.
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
          width: label ? 'auto' : 10,
          height: label ? 32 : 10,
          paddingLeft: label ? 14 : 0,
          paddingRight: label ? 14 : 0,
        }}
        transition={{ type: 'spring', stiffness: 420, damping: 30 }}
        className={`rounded-full flex items-center justify-center whitespace-nowrap ${
          label
            ? 'bg-[#ff4d00] text-[#0b0b0d] font-mono-tech text-[10px] font-semibold uppercase tracking-[0.16em] shadow-xl'
            : 'bg-[#f2efe9] mix-blend-difference'
        }`}
      >
        {label}
      </motion.div>
    </motion.div>
  );
}

/**
 * Baseline Clipped Mask Typography Reveal.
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
        initial={{ y: '108%' }}
        whileInView={{ y: '0%' }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.85, delay, ease: [0.16, 1, 0.3, 1] }}
        className="block"
      >
        {children}
      </motion.span>
    </span>
  );
}

function ManifestoWord({
  word,
  progress,
  range,
  italic = false,
}: {
  word: string;
  progress: ReturnType<typeof useScroll>['scrollYProgress'];
  range: [number, number];
  italic?: boolean;
}) {
  const opacity = useTransform(progress, range, [0.22, 1]);
  return (
    <span className="relative inline-block mr-[0.26em]">
      <motion.span
        style={{ opacity }}
        className={italic ? 'font-editorial italic text-[#ff4d00] font-normal' : ''}
      >
        {word}
      </motion.span>
    </span>
  );
}

/**
 * Scroll-Linked Word-by-Word Illuminated Statement Paragraph.
 */
export function ScrollManifesto({
  text,
  accentWords = [],
}: {
  text: string;
  accentWords?: string[];
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.85', 'end 0.45'],
  });
  const words = text.split(' ');
  const accentSet = new Set(accentWords.map((w) => w.toLowerCase()));

  return (
    <p
      ref={ref}
      className="text-2xl sm:text-4xl lg:text-[2.85rem] font-medium leading-[1.18] tracking-[-0.025em] text-[#f2efe9]"
    >
      {words.map((w, i) => {
        const start = i / words.length;
        const end = Math.min(1, start + 1.4 / words.length);
        const clean = w.replace(/[^a-zA-Z0-9-]/g, '').toLowerCase();
        return (
          <ManifestoWord
            key={`${w}-${i}`}
            word={w}
            progress={scrollYProgress}
            range={[start, end]}
            italic={accentSet.has(clean)}
          />
        );
      })}
    </p>
  );
}

/**
 * Weighted Editorial Action Link / Button with Bottom-to-Top Fill Sweep.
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
      className={`group relative overflow-hidden inline-flex items-center gap-3 px-6 py-3.5 rounded-full text-xs font-mono-tech uppercase tracking-[0.14em] transition-transform duration-300 ease-out cursor-pointer ${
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
      <span
        className={`relative z-10 inline-flex items-center gap-2.5 transition-colors duration-300 ${
          variant === 'solid' ? 'group-hover:text-[#0b0b0d]' : 'group-hover:text-[#0b0b0d]'
        }`}
      >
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
