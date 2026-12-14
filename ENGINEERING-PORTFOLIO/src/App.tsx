import { useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowDown,
  ArrowUpRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Cpu,
  ExternalLink,
  FolderGit2,
  Github,
  GraduationCap,
  Layers,
  Mail,
  MapPin,
  Shield,
  Sparkles,
  Terminal,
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
  AnimatedPlasmaLinesDivider,
  DiscreteExpandingTabs,
  HolographicCard,
  MagneticButton,
  OdometerCounter,
  SpatialDepthHUD,
  SpatialScrollStage,
  VelocityMarquee,
} from './components/AlphenexMotion';
import { ThreeSpatialCorridor } from './components/ThreeVolcanicFogHero';

function getChapterLabel(progress: number): string {
  if (progress < 0.22) return '01 / CORRIDOR ENTRY';
  if (progress < 0.48) return '02 / AI STACK MONOLITHS';
  if (progress < 0.78) return '03 / 3D PROJECT VAULT';
  return '04 / ARCHITECT CHAMBER';
}

export default function App() {
  const [activeCategory, setActiveCategory] = useState<string>('All (15)');
  const [asciiMode, setAsciiMode] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const [scrollPct, setScrollPct] = useState(0);
  const [selectedProject, setSelectedProject] = useState<EngineeringProject | null>(null);

  const heroWrapRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef(0);
  const touchStartX = useRef<number | null>(null);

  // Smooth Lenis Scroll + Sync Global 3D Camera Flight Progress
  useEffect(() => {
    const lenis = new Lenis({ duration: 1.25, smoothWheel: true });

    const syncProgress = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const p = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      scrollProgressRef.current = p;
      setScrollPct(p);
    };

    lenis.on('scroll', syncProgress);
    window.addEventListener('scroll', syncProgress, { passive: true });
    syncProgress();

    let raf = 0;
    const rafLoop = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(rafLoop);
    };
    raf = requestAnimationFrame(rafLoop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', syncProgress);
      lenis.destroy();
    };
  }, []);

  // Scroll-Driven 3D Hero Exit Transforms (Hero pitches cleanly into Z-depth as camera flies forward)
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroWrapRef,
    offset: ['start start', 'end start'],
  });
  const heroScale = useTransform(heroScroll, [0, 0.75, 1], [1, 0.88, 0.78]);
  const heroRotateX = useTransform(heroScroll, [0, 0.8, 1], [0, 14, 22]);
  const heroY = useTransform(heroScroll, [0, 1], [0, -70]);
  const heroOpacity = useTransform(heroScroll, [0, 0.65, 0.95], [1, 0.35, 0]);

  const filteredProjects =
    activeCategory === 'All (15)'
      ? ENGINEERING_PROJECTS
      : ENGINEERING_PROJECTS.filter((p) => p.category === activeCategory);

  useEffect(() => {
    setActiveSlide(0);
  }, [activeCategory]);

  // Keyboard arrow support for 3D Coverflow
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (selectedProject) {
        if (e.key === 'Escape') setSelectedProject(null);
        return;
      }
      if (e.key === 'ArrowRight') {
        setActiveSlide((prev) => Math.min(filteredProjects.length - 1, prev + 1));
      } else if (e.key === 'ArrowLeft') {
        setActiveSlide((prev) => Math.max(0, prev - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [filteredProjects.length, selectedProject]);

  const stepSlide = (idx: number) => {
    setActiveSlide(Math.max(0, Math.min(filteredProjects.length - 1, idx)));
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

  return (
    <div className="relative min-h-screen bg-[#16161a] text-white selection:bg-[#ff6b2b]/40">
      {/* Continuous Scroll-Driven 3D Obsidian Corridor Background (Zero Globes / Zero Circles) */}
      <ThreeSpatialCorridor asciiMode={asciiMode} scrollProgressRef={scrollProgressRef} />

      {/* Subtle Neutral-Charcoal Mist Overlays */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute inset-0 fog-veil-a" />
        <div className="absolute inset-0 fog-veil-b" />
      </div>

      {/* Live 3D Scroll Telemetry & Right-Edge Laser Depth Scrub */}
      <SpatialDepthHUD progress={scrollPct} chapterLabel={getChapterLabel(scrollPct)} />

      {/* Minimal Floating Obsidian Glass Navbar */}
      <header className="fixed top-4 inset-x-0 z-40 px-4 pointer-events-none">
        <div className="max-w-7xl mx-auto px-5 py-3 rounded-full bg-[#191920]/80 border border-white/10 backdrop-blur-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex flex-wrap items-center justify-between gap-4 pointer-events-auto">
          <a href="#top" className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-sm bg-gradient-to-r from-[#ff6b2b] to-[#f43f5e]" />
            <span className="font-mono text-xs tracking-[0.16em] uppercase text-white font-semibold">
              G Chandravardhan Reddy
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-xs font-medium text-zinc-300">
            <a href="#skills" className="hover:text-white transition">02 Architecture</a>
            <a href="#projects" className="hover:text-white transition">03 3D Vault</a>
            <a href="#contact" className="hover:text-[#ff6b2b] transition">04 Engineer</a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setAsciiMode((v) => !v)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-mono border transition ${
                asciiMode
                  ? 'bg-gradient-to-r from-[#ff6b2b] to-[#f43f5e] text-white border-transparent'
                  : 'bg-[#25252d] text-zinc-200 border-white/10 hover:border-white/25'
              }`}
            >
              {asciiMode ? 'ASCII Corridor: ON' : 'ASCII Corridor: OFF'}
            </button>
            <a
              href={PORTFOLIO_PROFILE.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold bg-white text-[#16161a] hover:bg-[#ff6b2b] hover:text-white transition"
            >
              <Github className="w-3.5 h-3.5" /> GitHub
            </a>
          </div>
        </div>
      </header>

      {/* CHAPTER 01: Sticky Spatial Scroll Entry (Camera Flies Straight Down Obsidian Corridor) */}
      <section id="top" ref={heroWrapRef} className="relative z-10 min-h-[115vh]">
        <div className="sticky top-0 min-h-screen flex items-center pt-20 pb-10 perspective-stage">
          <motion.div
            style={{
              scale: heroScale,
              rotateX: heroRotateX,
              y: heroY,
              opacity: heroOpacity,
              transformOrigin: '50% 45% -160px',
            }}
            className="max-w-7xl mx-auto px-6 w-full preserve-3d will-change-transform"
          >
            <div className="max-w-3xl space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7 }}
                className="inline-flex flex-wrap items-center gap-2 px-4 py-1.5 rounded-full bg-[#1e1e24]/85 border border-white/10 backdrop-blur-xl text-xs font-mono text-zinc-200"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#ff6b2b]" />
                <span>3RD YEAR STUDENT · SAVEETHA SCHOOL OF ENGINEERING · DEPT OF AI &amp; ML</span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.85, delay: 0.08 }}
                className="font-display text-5xl sm:text-7xl lg:text-[5.25rem] font-extrabold leading-[0.98] text-white tracking-tight"
              >
                G Chandravardhan{' '}
                <span className="bg-gradient-to-r from-[#ff6b2b] to-[#f43f5e] bg-clip-text text-transparent">
                  Reddy
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.85, delay: 0.16 }}
                className="text-base sm:text-xl text-zinc-300 leading-relaxed max-w-2xl"
              >
                AI &amp; Machine Learning Engineer at{' '}
                <span className="text-white font-medium">Saveetha School of Engineering (SIMATS)</span> — scrolling into
                applied Deep Learning, Computer Vision, Cloud FinOps, and Spatial 3D Systems.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.24 }}
                className="flex flex-wrap items-center gap-4 pt-2"
              >
                <MagneticButton href="#projects">
                  Enter 3D Project Vault <ArrowUpRight className="w-4 h-4" />
                </MagneticButton>
                <MagneticButton href="#contact" variant="ghost">
                  <Mail className="w-4 h-4 text-[#ff6b2b]" /> Engineer Profile
                </MagneticButton>
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.32 }}
              className="mt-14 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl"
            >
              {[
                { label: 'AI & Full-Stack Builds', value: 15, suffix: '' },
                { label: '3D WebGL Digital Twins', value: 13, suffix: '+' },
                { label: 'End-to-End Pipelines', value: 16, suffix: '' },
                { label: 'Automated Pytest Checks', value: 82, suffix: '+' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="p-5 rounded-2xl bg-[#1a1a21]/80 border border-white/10 backdrop-blur-xl shadow-[0_20px_50px_-25px_rgba(0,0,0,0.8)]"
                >
                  <div className="text-3xl font-extrabold bg-gradient-to-r from-[#ff6b2b] to-[#f43f5e] bg-clip-text text-transparent">
                    <OdometerCounter target={stat.value} suffix={stat.suffix} />
                  </div>
                  <div className="text-xs text-zinc-300 mt-1">{stat.label}</div>
                </div>
              ))}
            </motion.div>

            <div className="mt-10 flex items-center gap-2.5 text-xs font-mono uppercase tracking-[0.22em] text-zinc-400">
              <ArrowDown className="w-4 h-4 text-[#ff6b2b] animate-bounce" />
              <span>Scroll to navigate the 3D corridor</span>
            </div>
          </motion.div>
        </div>
      </section>

      <div className="relative z-10">
        <VelocityMarquee
          items={[
            'Saveetha School of Engineering',
            'Department of AI & ML · 3rd Year',
            'PyTorch & DistilBERT',
            'scikit-learn & SHAP',
            'Computer Vision INT8 Edge',
            'Three.js PBR + WebGL',
            'FastAPI & React TypeScript',
            'Spatial Scroll Choreography',
            'Multi-Region Cloud FinOps',
          ]}
        />
      </div>

      {/* CHAPTER 02: Scroll-Driven 3D Capabilities Stage */}
      <section id="skills" className="relative z-10 max-w-7xl mx-auto px-6 py-24">
        <SpatialScrollStage className="space-y-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="text-xs font-mono uppercase tracking-[0.22em] text-[#ff6b2b]">Chapter 02 · Technical Focus</div>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold mt-2 text-white">AI &amp; ML Capabilities</h2>
            </div>
            <p className="text-sm text-zinc-400 max-w-md">
              Architectural engineering disciplines built across neural modeling, quantized computer vision, cloud FinOps, and spatial 3D software.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {SKILLS_GROUPS.map((grp, i) => (
              <HolographicCard key={grp.group} className="h-full architectural-grid-bg">
                <div className="p-7 space-y-5">
                  <div className="flex items-center gap-3 text-base font-bold text-white">
                    <span className="p-2.5 rounded-xl bg-[#272730] border border-white/10 text-[#ff6b2b]">
                      {i === 0 ? <Cpu className="w-4 h-4" /> : i === 1 ? <Shield className="w-4 h-4" /> : <Terminal className="w-4 h-4" />}
                    </span>
                    {grp.group}
                  </div>
                  <ul className="space-y-3 text-sm text-zinc-300">
                    {grp.items.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span className="mt-1.5 w-1.5 h-1.5 rounded-sm bg-gradient-to-r from-[#ff6b2b] to-[#f43f5e] shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </HolographicCard>
            ))}
          </div>
        </SpatialScrollStage>
      </section>

      <AnimatedPlasmaLinesDivider label="Chapter 03 · Interactive 3D Spatial Project Vault" />

      {/* CHAPTER 03: True 3D Perspective Coverflow Stage (RotateY + TranslateZ Depth Monoliths) */}
      <section id="projects" className="relative z-10 max-w-7xl mx-auto px-6 py-20 overflow-hidden">
        <SpatialScrollStage className="space-y-10">
          <div className="flex flex-wrap items-center justify-between gap-5">
            <div>
              <div className="text-xs font-mono uppercase tracking-[0.22em] text-[#ff6b2b]">
                Spatial Coverflow · Click Front Monolith For Full Case Study
              </div>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold mt-2 text-white">3D Project Vault</h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <DiscreteExpandingTabs
                tabs={['All (15)', 'AI & Deep Learning', 'Computer Vision & Data', 'Cloud & Security', 'Systems & Simulation']}
                active={activeCategory}
                onChange={setActiveCategory}
              />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => stepSlide(activeSlide - 1)}
                  disabled={activeSlide === 0}
                  aria-label="Previous 3D slide"
                  className="p-2.5 rounded-full bg-[#1e1e24] border border-white/10 hover:border-[#ff6b2b] disabled:opacity-35 text-white transition"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => stepSlide(activeSlide + 1)}
                  disabled={activeSlide >= filteredProjects.length - 1}
                  aria-label="Next 3D slide"
                  className="p-2.5 rounded-full bg-[#1e1e24] border border-white/10 hover:border-[#ff6b2b] disabled:opacity-35 text-white transition"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* 3D Perspective Coverflow Deck */}
          <div
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0].clientX;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null) return;
              const delta = e.changedTouches[0].clientX - touchStartX.current;
              if (Math.abs(delta) > 40) stepSlide(activeSlide + (delta < 0 ? 1 : -1));
              touchStartX.current = null;
            }}
            className="relative h-[435px] sm:h-[450px] w-full flex items-center justify-center perspective-stage select-none"
          >
            {filteredProjects.map((proj, idx) => {
              const offset = idx - activeSlide;
              const abs = Math.abs(offset);
              if (abs > 3) return null;

              const isActive = offset === 0;
              const translateX = offset * 305;
              const translateZ = isActive ? 70 : -110 - abs * 85;
              const rotateY = offset === 0 ? 0 : offset > 0 ? -24 - abs * 5 : 24 + abs * 5;
              const scale = isActive ? 1 : Math.max(0.72, 0.88 - abs * 0.06);
              const opacity = isActive ? 1 : Math.max(0.28, 0.85 - abs * 0.24);
              const zIndex = 30 - abs * 5;

              return (
                <motion.div
                  key={proj.id}
                  initial={false}
                  animate={{
                    x: translateX,
                    z: translateZ,
                    rotateY,
                    scale,
                    opacity,
                  }}
                  transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                  style={{ zIndex, transformStyle: 'preserve-3d' }}
                  onClick={() => (isActive ? setSelectedProject(proj) : stepSlide(idx))}
                  className={`absolute w-[86vw] sm:w-[410px] cursor-pointer ${
                    isActive ? 'pointer-events-auto' : 'pointer-events-auto'
                  }`}
                >
                  <HolographicCard className={`h-full ${isActive ? 'ring-1 ring-[#ff6b2b]/50' : ''}`}>
                    {/* Top Architectural Accent Strip */}
                    <div
                      className="h-1.5 w-full"
                      style={{ background: `linear-gradient(90deg, ${proj.accentFrom}, ${proj.accentTo})` }}
                    />
                    <div className="p-7 flex flex-col justify-between min-h-[375px] gap-5 architectural-grid-bg">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-xs font-mono">
                          <span className="text-zinc-400">
                            MONOLITH {String(idx + 1).padStart(2, '0')} / {String(filteredProjects.length).padStart(2, '0')}
                          </span>
                          <span className="px-3 py-1 rounded-full bg-[#26262e] text-zinc-200 border border-white/10 text-[11px]">
                            {proj.category}
                          </span>
                        </div>

                        <div>
                          <h3 className="font-display text-2xl font-bold text-white">{proj.title}</h3>
                          <p className="text-xs font-mono text-[#ff6b2b] mt-1">{proj.tagline}</p>
                        </div>

                        <p className="text-sm text-zinc-300 leading-relaxed line-clamp-4">{proj.whatItIs}</p>
                      </div>

                      <div className="space-y-4 pt-3 border-t border-white/10">
                        <div className="flex flex-wrap gap-1.5">
                          {proj.stack.slice(0, 4).map((tech) => (
                            <span
                              key={tech}
                              className="px-2.5 py-0.5 rounded-full bg-[#25252d] border border-white/10 text-[11px] font-mono text-zinc-200"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>

                        <div className="flex items-center justify-between text-xs font-semibold">
                          <span className="text-[#ff6b2b] inline-flex items-center gap-1">
                            {isActive ? 'Open Case Study & Demo' : 'Bring Into 3D Focus'} <ArrowUpRight className="w-3.5 h-3.5" />
                          </span>
                          <span className="text-zinc-400 font-mono text-[11px]">{proj.metricBadge}</span>
                        </div>
                      </div>
                    </div>
                  </HolographicCard>
                </motion.div>
              );
            })}
          </div>

          {/* Interactive Slide Thumbnails + Quick Navigation Rail */}
          <div className="flex flex-col items-center gap-4 pt-2">
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {filteredProjects.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => stepSlide(idx)}
                  title={p.title}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    activeSlide === idx
                      ? 'w-8 bg-gradient-to-r from-[#ff6b2b] to-[#f43f5e]'
                      : 'w-2 bg-zinc-600 hover:bg-zinc-400'
                  }`}
                />
              ))}
            </div>
            <p className="text-[11px] font-mono text-zinc-400 uppercase tracking-widest">
              Click side monoliths or use Arrow keys (← / →) · Active: {filteredProjects[activeSlide]?.title}
            </p>
          </div>
        </SpatialScrollStage>
      </section>

      <AnimatedPlasmaLinesDivider label="Chapter 04 · Architect Profile · Saveetha School of Engineering" />

      {/* CHAPTER 04: Final Illuminated Profile Chamber */}
      <section id="contact" className="relative z-10 max-w-7xl mx-auto px-6 py-20">
        <SpatialScrollStage>
          <div className="rounded-[30px] bg-[#1a1a22]/90 border border-white/10 backdrop-blur-2xl p-8 md:p-12 shadow-[0_28px_70px_-24px_rgba(0,0,0,0.85)] architectural-grid-bg">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              {/* Clean Rounded-Rectangle Portrait Frame */}
              <div className="lg:col-span-4 flex justify-center lg:justify-start">
                <div className="w-60 rounded-3xl bg-[#25252d] border border-white/10 p-3 shadow-2xl">
                  <div className="overflow-hidden rounded-2xl bg-white">
                    <img
                      src={PORTFOLIO_PROFILE.avatarUrl}
                      alt={PORTFOLIO_PROFILE.fullName}
                      className="w-full aspect-[4/5] object-cover object-top"
                    />
                  </div>
                  <div className="pt-3 px-1 flex items-center justify-between text-xs font-mono text-zinc-300">
                    <span>@{GITHUB_USER}</span>
                    <span className="text-[#ff6b2b] font-semibold">AI &amp; ML</span>
                  </div>
                </div>
              </div>

              {/* Clean Credentials & Contact */}
              <div className="lg:col-span-8 space-y-6">
                <div>
                  <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#ff6b2b]">Engineer Profile &amp; Contact</div>
                  <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white mt-1.5">
                    {PORTFOLIO_PROFILE.fullName}
                  </h2>
                  <p className="text-sm text-zinc-300 mt-2 leading-relaxed max-w-2xl">
                    {PORTFOLIO_PROFILE.year} in the <span className="text-white font-medium">{PORTFOLIO_PROFILE.department}</span> at{' '}
                    <span className="text-white font-medium">{PORTFOLIO_PROFILE.institution}</span>. Focused on building practical machine
                    learning models, autonomous vision tools, and interactive 3D engineering software.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-5 rounded-2xl bg-[#141418]/90 border border-white/10 space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-mono text-[#ff6b2b]">
                      <GraduationCap className="w-4 h-4" /> Institution
                    </div>
                    <div className="text-sm font-bold text-white">{PORTFOLIO_PROFILE.institution}</div>
                    <div className="text-xs text-zinc-300">{PORTFOLIO_PROFILE.year} · {PORTFOLIO_PROFILE.department}</div>
                    <div className="text-xs text-zinc-400 flex items-center gap-1 pt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-zinc-400" /> {PORTFOLIO_PROFILE.location}
                    </div>
                  </div>

                  <div className="p-5 rounded-2xl bg-[#141418]/90 border border-white/10 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-mono text-[#f43f5e]">
                      <Mail className="w-4 h-4" /> Email Contact
                    </div>
                    <a
                      href={`mailto:${PORTFOLIO_PROFILE.email}`}
                      className="block text-sm font-bold text-white hover:text-[#ff6b2b] transition font-mono break-all"
                    >
                      {PORTFOLIO_PROFILE.email}
                    </a>
                    <button
                      type="button"
                      onClick={copyEmail}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono bg-[#25252d] hover:bg-[#ff6b2b] text-white border border-white/10 transition"
                    >
                      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copied ? 'Copied!' : 'Copy Email'}
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <MagneticButton href={`mailto:${PORTFOLIO_PROFILE.email}`}>
                    <Mail className="w-4 h-4" /> Contact Me
                  </MagneticButton>
                  <a
                    href={PORTFOLIO_PROFILE.projectsRepoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-xs font-mono font-semibold bg-[#25252d] border border-white/10 hover:border-[#ff6b2b] text-white transition"
                  >
                    <FolderGit2 className="w-4 h-4 text-[#ff6b2b]" /> PROJECTS Repo
                  </a>
                  <a
                    href={PORTFOLIO_PROFILE.subjectsRepoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-xs font-mono font-semibold bg-[#25252d] border border-white/10 hover:border-[#f43f5e] text-white transition"
                  >
                    <BookOpen className="w-4 h-4 text-[#f43f5e]" /> SUBJECTS Archive
                  </a>
                </div>
              </div>
            </div>
          </div>
        </SpatialScrollStage>
      </section>

      <footer className="relative z-10 border-t border-white/10 py-8 px-6">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 text-xs text-zinc-400">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#ff6b2b]" />
            <span>
              {PORTFOLIO_PROFILE.fullName} · Saveetha School of Engineering (SIMATS) · Dept. of AI &amp; ML
            </span>
          </div>
          <a href={`mailto:${PORTFOLIO_PROFILE.email}`} className="font-mono text-zinc-200 hover:text-[#ff6b2b] transition">
            {PORTFOLIO_PROFILE.email}
          </a>
        </div>
      </footer>

      {/* Case-Study Modal when Active 3D Project Monolith is Clicked */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedProject(null)}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 10 }}
              transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl rounded-[28px] bg-[#1c1c22] border border-white/15 overflow-hidden shadow-2xl"
            >
              <div
                className="h-1.5 w-full"
                style={{ background: `linear-gradient(90deg, ${selectedProject.accentFrom}, ${selectedProject.accentTo})` }}
              />
              <div className="p-7 md:p-8 space-y-5 max-h-[86vh] overflow-y-auto">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="text-[11px] font-mono uppercase tracking-widest text-[#ff6b2b]">
                      {selectedProject.category} · {selectedProject.metricBadge}
                    </span>
                    <h3 className="font-display text-3xl font-extrabold text-white mt-1">{selectedProject.title}</h3>
                    <p className="text-xs font-mono text-zinc-400 mt-0.5">{selectedProject.tagline}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedProject(null)}
                    className="p-2 rounded-full bg-[#26262e] hover:bg-white/15 text-zinc-200 transition"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-4 rounded-2xl bg-[#16161a] border border-white/10 space-y-1.5">
                  <div className="text-xs font-mono uppercase tracking-wider text-zinc-400">What It Is</div>
                  <p className="text-sm text-zinc-200 leading-relaxed">{selectedProject.whatItIs}</p>
                </div>

                <div className="p-4 rounded-2xl bg-[#16161a] border border-white/10 space-y-1.5">
                  <div className="text-xs font-mono uppercase tracking-wider text-zinc-400">System Architecture</div>
                  <p className="text-xs font-mono text-zinc-300 leading-relaxed">{selectedProject.architecture}</p>
                </div>

                <div className="space-y-2.5">
                  <div className="text-xs font-mono uppercase tracking-wider text-[#ff6b2b]">What I Did &amp; Implemented</div>
                  <ul className="space-y-2">
                    {selectedProject.contributions.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-zinc-200">
                        <CheckCircle2 className="w-4 h-4 text-[#ff6b2b] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {selectedProject.stack.map((tech) => (
                    <span key={tech} className="px-3 py-1 rounded-full bg-[#25252d] border border-white/10 text-xs font-mono text-zinc-200">
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-white/10">
                  {selectedProject.liveUrl && (
                    <a
                      href={selectedProject.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold bg-gradient-to-r from-[#ff6b2b] to-[#f43f5e] text-white hover:opacity-95 transition"
                    >
                      Launch Live Demo <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                  <a
                    href={selectedProject.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold bg-[#25252d] border border-white/15 hover:border-white text-white transition"
                  >
                    <Github className="w-3.5 h-3.5" /> Source Code on GitHub
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
