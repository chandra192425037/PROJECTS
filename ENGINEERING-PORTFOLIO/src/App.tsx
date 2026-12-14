import { useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Github,
  Plus,
  X,
} from 'lucide-react';
import {
  ENGINEERING_PROJECTS,
  EngineeringProject,
  GITHUB_USER,
  PORTFOLIO_PROFILE,
  SKILLS_GROUPS,
} from './data/projects';
import {
  BespokeCursor,
  CurtainPreloader,
  ScrollManifesto,
  SplitMaskLine,
  StudioButton,
} from './components/AlphenexMotion';
import { SilkObsidianShader } from './components/ThreeVolcanicFogHero';
import { ProjectArtwork } from './components/ProjectArtwork';

const CATEGORIES = [
  'All (15)',
  'AI & Deep Learning',
  'Computer Vision & Data',
  'Cloud & Security',
  'Systems & Simulation',
];

function useChennaiClock() {
  const [time, setTime] = useState('');
  useEffect(() => {
    const update = () => {
      try {
        const str = new Intl.DateTimeFormat('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        }).format(new Date());
        setTime(str);
      } catch {
        setTime(new Date().toTimeString().slice(0, 8));
      }
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);
  return time;
}

export default function App() {
  const [activeCategory, setActiveCategory] = useState<string>('All (15)');
  const [viewMode, setViewMode] = useState<'slides' | 'index'>('slides');
  const [openSkillIdx, setOpenSkillIdx] = useState<number>(0);
  const [selectedProject, setSelectedProject] = useState<EngineeringProject | null>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  const scrollProgressRef = useRef(0);
  const slidesRef = useRef<HTMLDivElement>(null);
  const istTime = useChennaiClock();

  // Floating Index Preview Tracker (Dennis Snellenberg style)
  const rawPreviewX = useMotionValue(0);
  const rawPreviewY = useMotionValue(0);
  const previewX = useSpring(rawPreviewX, { stiffness: 260, damping: 28, mass: 0.6 });
  const previewY = useSpring(rawPreviewY, { stiffness: 260, damping: 28, mass: 0.6 });

  useEffect(() => {
    const lenis = new Lenis({ duration: 1.2, smoothWheel: true });
    const sync = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollProgressRef.current = Math.max(0, Math.min(1, window.scrollY / max));
    };
    lenis.on('scroll', sync);
    window.addEventListener('scroll', sync, { passive: true });
    sync();

    let raf = 0;
    const loop = (t: number) => {
      lenis.raf(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', sync);
      lenis.destroy();
    };
  }, []);

  const filteredProjects =
    activeCategory === 'All (15)'
      ? ENGINEERING_PROJECTS
      : ENGINEERING_PROJECTS.filter((p) => p.category === activeCategory);

  useEffect(() => {
    if (slidesRef.current) slidesRef.current.scrollTo({ left: 0, behavior: 'smooth' });
  }, [activeCategory]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProject(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const nudgeSlides = (dir: number) => {
    const el = slidesRef.current;
    if (!el) return;
    const step = Math.min(460, el.clientWidth * 0.8);
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  const stepSelected = (dir: number) => {
    if (!selectedProject) return;
    const cur = filteredProjects.findIndex((p) => p.id === selectedProject.id);
    if (cur < 0) return;
    const next = (cur + dir + filteredProjects.length) % filteredProjects.length;
    setSelectedProject(filteredProjects[next]);
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PORTFOLIO_PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${PORTFOLIO_PROFILE.email}`;
    }
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div id="top" className="relative min-h-screen bg-[#0b0b0d] text-[#f2efe9]">
      <CurtainPreloader />
      <BespokeCursor />

      {/* Custom GLSL Dark-Obsidian Silk Wave Background */}
      <SilkObsidianShader scrollProgressRef={scrollProgressRef} />

      {/* Minimal Studio Top Bar (Zero floating capsule) */}
      <header className="fixed top-0 inset-x-0 z-40 px-6 sm:px-10 py-5 backdrop-blur-md bg-[#0b0b0d]/55 border-b border-white/[0.06]">
        <div className="max-w-[1380px] mx-auto flex items-center justify-between gap-4 text-xs">
          <a href="#top" className="flex items-center gap-2.5 font-medium tracking-tight text-[#f2efe9]">
            <span className="w-1.5 h-1.5 bg-[#ff4d00] inline-block" />
            <span>G. Chandravardhan Reddy</span>
          </a>

          <div className="hidden md:flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#8b8882]">
            <span>Chennai, IN</span>
            <span>—</span>
            <span className="tabular-nums text-[#f2efe9]/80">{istTime} IST</span>
          </div>

          <nav className="flex items-center gap-6 sm:gap-8 font-mono-tech text-[11px] uppercase tracking-[0.16em]">
            <a href="#work" className="hover-underline text-[#f2efe9]">
              Work ({ENGINEERING_PROJECTS.length})
            </a>
            <a href="#practice" className="hover-underline text-[#f2efe9]">
              Practice
            </a>
            <a href="#contact" className="hover-underline text-[#ff4d00]">
              Contact
            </a>
          </nav>
        </div>
      </header>

      {/* HERO: Clean Editorial Typographic Staging */}
      <section className="relative z-10 min-h-screen flex flex-col justify-between pt-28 pb-10 px-6 sm:px-10 max-w-[1380px] mx-auto">
        <div className="pt-8 sm:pt-14 flex flex-wrap items-center justify-between gap-4 font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#8b8882]">
          <span>Saveetha School of Engineering · B.Tech AI &amp; ML (Year III)</span>
          <span>Folio Archive · 2024 — 2026</span>
        </div>

        <div className="my-auto py-12">
          <h1 className="text-[clamp(2.8rem,7.2vw,6.8rem)] font-semibold leading-[0.95] tracking-[-0.035em] text-[#f2efe9]">
            <SplitMaskLine delay={0.68}>Designing &amp; engineering</SplitMaskLine>
            <SplitMaskLine delay={0.76}>
              <span className="font-editorial italic font-normal text-[#ff4d00] pr-3">intelligent</span>
              systems from
            </SplitMaskLine>
            <SplitMaskLine delay={0.84}>model weights to webGL.</SplitMaskLine>
          </h1>
        </div>

        <div className="pt-8 border-t border-white/[0.1] flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <p className="max-w-md text-sm sm:text-base text-[#b8b4ad] leading-relaxed">
            Fifteen applied projects across Deep Learning, Computer Vision, Cloud FinOps, and interactive
            3D software — engineered end-to-end by{' '}
            <span className="text-[#f2efe9] font-medium">G Chandravardhan Reddy</span>.
          </p>

          <StudioButton onClick={() => scrollToSection('work')} variant="solid">
            Selected Work <ArrowDown className="w-3.5 h-3.5" />
          </StudioButton>
        </div>
      </section>

      {/* PRACTICE: Scroll-Lit Manifesto & Hairline Spec Accordion */}
      <section id="practice" className="relative z-10 px-6 sm:px-10 py-28 sm:py-36 max-w-[1380px] mx-auto border-t border-white/[0.08]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          <div className="lg:col-span-4 space-y-3">
            <div className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#ff4d00]">
              01 / Engineering Practice
            </div>
            <p className="text-xs text-[#8b8882] max-w-xs leading-relaxed">
              Bridging statistical ML rigor with real-time browser graphics so complex models are observable,
              verifiable, and intuitive to inspect.
            </p>
          </div>

          <div className="lg:col-span-8 space-y-16">
            <ScrollManifesto
              text="I build reproducible AI pipelines, calibrated predictors, and interactive spatial interfaces that turn dense model internals into tangible software."
              accentWords={['reproducible', 'interactive', 'tangible']}
            />

            {/* Editorial Hairline Accordion (Zero bento cards) */}
            <div className="border-t border-white/[0.1]">
              {SKILLS_GROUPS.map((grp, idx) => {
                const isOpen = openSkillIdx === idx;
                return (
                  <div key={grp.group} className="border-b border-white/[0.1]">
                    <button
                      type="button"
                      onClick={() => setOpenSkillIdx(isOpen ? -1 : idx)}
                      className="w-full py-6 flex items-center justify-between gap-4 text-left group"
                    >
                      <div className="flex items-baseline gap-5">
                        <span className="font-mono-tech text-xs text-[#8b8882]">
                          0{idx + 1}
                        </span>
                        <span className="text-lg sm:text-2xl font-medium tracking-tight text-[#f2efe9] group-hover:text-[#ff4d00] transition-colors">
                          {grp.group}
                        </span>
                      </div>
                      <motion.span
                        animate={{ rotate: isOpen ? 45 : 0 }}
                        transition={{ duration: 0.25 }}
                        className="p-1 text-[#8b8882] group-hover:text-[#f2efe9]"
                      >
                        <Plus className="w-4 h-4" />
                      </motion.span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="pb-7 pl-9 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2.5 text-sm text-[#b8b4ad]">
                            {grp.items.map((item) => (
                              <div key={item} className="flex items-start gap-2.5">
                                <span className="mt-2 w-1 h-1 bg-[#ff4d00] shrink-0" />
                                <span>{item}</span>
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* WORK: Interactive Exhibition Slides & Floating-Preview Archive Index */}
      <section id="work" className="relative z-10 px-6 sm:px-10 py-24 sm:py-32 max-w-[1380px] mx-auto border-t border-white/[0.08] space-y-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="space-y-3">
            <div className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#ff4d00]">
              02 / Selected Work
            </div>
            <h2 className="text-4xl sm:text-6xl font-semibold tracking-[-0.03em] text-[#f2efe9]">
              Project <span className="font-editorial italic font-normal text-[#ff4d00]">Exhibition</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            {/* Editorial View Switcher */}
            <div className="inline-flex border border-white/[0.12] p-0.5 font-mono-tech text-[11px] uppercase tracking-[0.14em]">
              <button
                type="button"
                onClick={() => setViewMode('slides')}
                className={`px-3.5 py-1.5 transition-colors ${
                  viewMode === 'slides' ? 'bg-[#f2efe9] text-[#0b0b0d]' : 'text-[#8b8882] hover:text-[#f2efe9]'
                }`}
              >
                Gallery Slides
              </button>
              <button
                type="button"
                onClick={() => setViewMode('index')}
                className={`px-3.5 py-1.5 transition-colors ${
                  viewMode === 'index' ? 'bg-[#f2efe9] text-[#0b0b0d]' : 'text-[#8b8882] hover:text-[#f2efe9]'
                }`}
              >
                Index List
              </button>
            </div>

            {viewMode === 'slides' && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => nudgeSlides(-1)}
                  aria-label="Previous project slides"
                  className="w-10 h-10 border border-white/[0.14] flex items-center justify-center hover:border-[#ff4d00] hover:text-[#ff4d00] transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => nudgeSlides(1)}
                  aria-label="Next project slides"
                  className="w-10 h-10 border border-white/[0.14] flex items-center justify-center hover:border-[#ff4d00] hover:text-[#ff4d00] transition-colors"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Category Hairline Filter Strip */}
        <div className="flex flex-wrap items-center gap-x-7 gap-y-3 border-b border-white/[0.08] pb-4 font-mono-tech text-xs">
          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`relative pb-1 transition-colors ${
                  active ? 'text-[#ff4d00]' : 'text-[#8b8882] hover:text-[#f2efe9]'
                }`}
              >
                {cat}
                {active && (
                  <motion.span
                    layoutId="category-rule"
                    className="absolute left-0 right-0 -bottom-[17px] h-[2px] bg-[#ff4d00]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* VIEW MODE A: Interactive Horizontal Exhibition Plates */}
        {viewMode === 'slides' ? (
          <div
            ref={slidesRef}
            className="flex gap-7 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-6 no-scrollbar"
          >
            {filteredProjects.map((proj, idx) => (
              <motion.article
                key={proj.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.55, delay: Math.min(idx * 0.05, 0.25) }}
                onClick={() => setSelectedProject(proj)}
                data-cursor="VIEW CASE ↗"
                className="snap-start shrink-0 w-[85vw] sm:w-[440px] group cursor-pointer flex flex-col border border-white/[0.1] bg-[#101014]/90 hover:border-[#ff4d00]/60 transition-colors duration-300"
              >
                <div className="h-[250px] overflow-hidden border-b border-white/[0.08]">
                  <div className="w-full h-full transform group-hover:scale-[1.045] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]">
                    <ProjectArtwork project={proj} index={idx} />
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#8b8882]">
                      <span>{proj.category}</span>
                      <span className="text-[#ff4d00]">Case Study ↗</span>
                    </div>
                    <h3 className="text-2xl font-semibold tracking-tight text-[#f2efe9] group-hover:text-[#ff4d00] transition-colors">
                      {proj.title}
                    </h3>
                    <p className="text-xs font-mono-tech text-[#8b8882]">{proj.tagline}</p>
                    <p className="text-sm text-[#b8b4ad] leading-relaxed line-clamp-3 pt-1">
                      {proj.whatItIs}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-4 border-t border-white/[0.07]">
                    {proj.stack.slice(0, 4).map((tech) => (
                      <span
                        key={tech}
                        className="font-mono-tech text-[10px] uppercase tracking-wider text-[#b8b4ad]"
                      >
                        #{tech}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        ) : (
          /* VIEW MODE B: Full Editorial Archive Index + Floating Cursor Artwork Preview */
          <div
            onMouseMove={(e) => {
              rawPreviewX.set(e.clientX + 28);
              rawPreviewY.set(e.clientY - 120);
            }}
            onMouseLeave={() => setHoveredIdx(null)}
            className="relative border-t border-white/[0.1]"
          >
            {filteredProjects.map((proj, idx) => (
              <div
                key={proj.id}
                onMouseEnter={() => setHoveredIdx(idx)}
                onClick={() => setSelectedProject(proj)}
                data-cursor="OPEN ↗"
                className="group border-b border-white/[0.1] py-6 grid grid-cols-12 items-center gap-4 cursor-pointer hover:px-3 transition-all duration-300"
              >
                <span className="col-span-2 sm:col-span-1 font-mono-tech text-xs text-[#8b8882] group-hover:text-[#ff4d00]">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div className="col-span-10 sm:col-span-5">
                  <h3 className="text-xl sm:text-2xl font-medium text-[#f2efe9] group-hover:text-[#ff4d00] transition-colors">
                    {proj.title}
                  </h3>
                  <p className="text-xs text-[#8b8882] sm:hidden mt-1">{proj.tagline}</p>
                </div>
                <span className="hidden md:block sm:col-span-3 font-mono-tech text-xs text-[#8b8882]">
                  {proj.category}
                </span>
                <span className="hidden sm:block sm:col-span-2 font-mono-tech text-[11px] text-[#b8b4ad]">
                  {proj.metricBadge}
                </span>
                <span className="hidden sm:flex sm:col-span-1 justify-end text-[#8b8882] group-hover:text-[#ff4d00] transition-transform group-hover:translate-x-1">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>
            ))}

            {/* Floating Artwork Preview Card following Cursor on Index Hover */}
            <AnimatePresence>
              {hoveredIdx !== null && filteredProjects[hoveredIdx] && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.88 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.88 }}
                  transition={{ duration: 0.2 }}
                  style={{ x: previewX, y: previewY }}
                  className="fixed top-0 left-0 z-50 w-[300px] h-[195px] border border-white/20 bg-[#0b0b0d] shadow-2xl pointer-events-none hidden lg:block overflow-hidden"
                >
                  <ProjectArtwork project={filteredProjects[hoveredIdx]} index={hoveredIdx} compact />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </section>

      {/* PROFILE & CONTACT: Editorial Academic Colophon */}
      <section id="contact" className="relative z-10 px-6 sm:px-10 py-28 max-w-[1380px] mx-auto border-t border-white/[0.08]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Clean Portrait Frame (Subtle monochrome -> color on hover, zero fake rings/badges) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#ff4d00]">
              03 / Architect &amp; Contact
            </div>
            <div className="w-64 sm:w-72 border border-white/[0.12] bg-[#121216] p-2.5 group">
              <div className="overflow-hidden bg-[#1a1a20]">
                <img
                  src={PORTFOLIO_PROFILE.avatarUrl}
                  alt={PORTFOLIO_PROFILE.fullName}
                  className="w-full aspect-[4/5] object-cover object-top grayscale contrast-110 group-hover:grayscale-0 group-hover:scale-[1.02] transition-all duration-700 ease-out"
                />
              </div>
              <div className="pt-2.5 px-1 flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#8b8882]">
                <span>@{GITHUB_USER}</span>
                <span>Year III · AI &amp; ML</span>
              </div>
            </div>
          </div>

          {/* Direct Inquiry & Academic Credentials */}
          <div className="lg:col-span-8 space-y-10">
            <div className="space-y-4">
              <h2 className="text-4xl sm:text-6xl font-semibold tracking-[-0.03em] leading-[1.02] text-[#f2efe9]">
                Let&apos;s build something{' '}
                <span className="font-editorial italic font-normal text-[#ff4d00]">remarkable.</span>
              </h2>
              <p className="text-base sm:text-lg text-[#b8b4ad] leading-relaxed max-w-2xl">
                {PORTFOLIO_PROFILE.fullName} — {PORTFOLIO_PROFILE.year} in the{' '}
                <span className="text-[#f2efe9]">{PORTFOLIO_PROFILE.department}</span> at{' '}
                <span className="text-[#f2efe9]">{PORTFOLIO_PROFILE.institution}</span>, {PORTFOLIO_PROFILE.location}.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 border-y border-white/[0.1]">
              <div className="py-6 sm:pr-8 sm:border-r border-white/[0.1] space-y-2">
                <span className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#8b8882]">
                  Direct Email
                </span>
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={`mailto:${PORTFOLIO_PROFILE.email}`}
                    className="text-lg font-medium text-[#f2efe9] hover:text-[#ff4d00] transition-colors break-all"
                  >
                    {PORTFOLIO_PROFILE.email}
                  </a>
                  <button
                    type="button"
                    onClick={copyEmail}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-white/[0.15] font-mono-tech text-[10px] uppercase tracking-wider text-[#b8b4ad] hover:border-[#ff4d00] hover:text-[#ff4d00] transition-colors"
                  >
                    {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>

              <div className="py-6 sm:pl-8 space-y-2">
                <span className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#8b8882]">
                  Repositories &amp; Course Archive
                </span>
                <div className="flex flex-wrap items-center gap-5 text-sm font-medium">
                  <a
                    href={PORTFOLIO_PROFILE.projectsRepoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="hover-underline inline-flex items-center gap-1.5 text-[#f2efe9]"
                  >
                    PROJECTS (16) <ArrowUpRight className="w-3.5 h-3.5 text-[#ff4d00]" />
                  </a>
                  <a
                    href={PORTFOLIO_PROFILE.subjectsRepoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="hover-underline inline-flex items-center gap-1.5 text-[#f2efe9]"
                  >
                    SUBJECTS <ArrowUpRight className="w-3.5 h-3.5 text-[#ff4d00]" />
                  </a>
                  <a
                    href={PORTFOLIO_PROFILE.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="hover-underline inline-flex items-center gap-1.5 text-[#f2efe9]"
                  >
                    GitHub <ArrowUpRight className="w-3.5 h-3.5 text-[#ff4d00]" />
                  </a>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <StudioButton href={`mailto:${PORTFOLIO_PROFILE.email}`} variant="solid">
                Send Email <ArrowUpRight className="w-3.5 h-3.5" />
              </StudioButton>
              <StudioButton onClick={() => scrollToSection('top')} variant="outline">
                Back To Top ↑
              </StudioButton>
            </div>
          </div>
        </div>
      </section>

      <footer className="relative z-10 px-6 sm:px-10 py-6 border-t border-white/[0.08]">
        <div className="max-w-[1380px] mx-auto flex flex-wrap items-center justify-between gap-4 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#8b8882]">
          <span>© 2026 {PORTFOLIO_PROFILE.fullName}</span>
          <span>Saveetha School of Engineering · AI &amp; ML</span>
        </div>
      </footer>

      {/* ARCHITECTURAL SLIDE-OVER CASE STUDY SHEET */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedProject(null)}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex justify-end"
          >
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl h-full bg-[#101014] border-l border-white/[0.12] flex flex-col"
            >
              <div className="px-7 py-5 border-b border-white/[0.08] flex items-center justify-between">
                <div className="flex items-center gap-3 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#8b8882]">
                  <span className="text-[#ff4d00]">{selectedProject.category}</span>
                  <span>/</span>
                  <span>{selectedProject.metricBadge}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => stepSelected(-1)}
                    aria-label="Previous project case study"
                    className="p-2 border border-white/[0.12] hover:border-[#ff4d00] transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepSelected(1)}
                    aria-label="Next project case study"
                    className="p-2 border border-white/[0.12] hover:border-[#ff4d00] transition-colors"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedProject(null)}
                    aria-label="Close drawer"
                    className="p-2 border border-white/[0.12] hover:border-[#ff4d00] transition-colors ml-1"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-7 sm:p-9 space-y-7">
                <div className="h-[220px] border border-white/[0.08] overflow-hidden">
                  <ProjectArtwork
                    project={selectedProject}
                    index={Math.max(0, ENGINEERING_PROJECTS.findIndex((p) => p.id === selectedProject.id))}
                  />
                </div>

                <div>
                  <h3 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#f2efe9]">
                    {selectedProject.title}
                  </h3>
                  <p className="font-mono-tech text-xs text-[#ff4d00] mt-1.5">{selectedProject.tagline}</p>
                </div>

                <div className="space-y-2 border-t border-white/[0.08] pt-5">
                  <div className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#8b8882]">Overview</div>
                  <p className="text-sm sm:text-base text-[#d4d0c8] leading-relaxed">{selectedProject.whatItIs}</p>
                </div>

                <div className="space-y-2 border-t border-white/[0.08] pt-5">
                  <div className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#8b8882]">
                    System Architecture
                  </div>
                  <p className="font-mono-tech text-xs text-[#f2efe9] bg-[#16161b] border border-white/[0.08] p-4 leading-relaxed">
                    {selectedProject.architecture}
                  </p>
                </div>

                <div className="space-y-3 border-t border-white/[0.08] pt-5">
                  <div className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#ff4d00]">
                    Key Contributions
                  </div>
                  <ul className="space-y-2.5">
                    {selectedProject.contributions.map((item) => (
                      <li key={item} className="flex items-start gap-3 text-sm text-[#d4d0c8] leading-relaxed">
                        <CheckCircle2 className="w-4 h-4 text-[#ff4d00] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap gap-2 border-t border-white/[0.08] pt-5">
                  {selectedProject.stack.map((tech) => (
                    <span
                      key={tech}
                      className="px-3 py-1 border border-white/[0.12] font-mono-tech text-[11px] text-[#f2efe9]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="px-7 py-5 border-t border-white/[0.08] bg-[#0b0b0d] flex flex-wrap items-center gap-3">
                {selectedProject.liveUrl && (
                  <a
                    href={selectedProject.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#ff4d00] text-[#0b0b0d] font-mono-tech text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#f2efe9] transition-colors"
                  >
                    Launch Live Demo <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                <a
                  href={selectedProject.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 border border-white/[0.18] font-mono-tech text-xs uppercase tracking-[0.14em] text-[#f2efe9] hover:border-[#ff4d00] hover:text-[#ff4d00] transition-colors"
                >
                  <Github className="w-3.5 h-3.5" /> Source Code
                </a>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
