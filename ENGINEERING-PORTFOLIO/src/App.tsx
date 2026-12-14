import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { AnimatePresence, motion } from 'framer-motion';
import {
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
  VelocityMarquee,
} from './components/AlphenexMotion';
import { ThreeVolcanicFogHero } from './components/ThreeVolcanicFogHero';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [activeCategory, setActiveCategory] = useState<string>('All (15)');
  const [asciiMode, setAsciiMode] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const [selectedProject, setSelectedProject] = useState<EngineeringProject | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    const tickerFn = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tickerFn);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      gsap.from('.hero-reveal', {
        y: 26,
        opacity: 0,
        duration: 0.85,
        stagger: 0.09,
        ease: 'power3.out',
      });

      gsap.utils.toArray<HTMLElement>('.gsap-section').forEach((sec) => {
        gsap.from(sec, {
          y: 32,
          opacity: 0,
          duration: 0.72,
          ease: 'power2.out',
          scrollTrigger: { trigger: sec, start: 'top 85%', once: true },
        });
      });
    }, rootRef);

    return () => {
      ctx.revert();
      gsap.ticker.remove(tickerFn);
      lenis.destroy();
    };
  }, []);

  const filteredProjects =
    activeCategory === 'All (15)'
      ? ENGINEERING_PROJECTS
      : ENGINEERING_PROJECTS.filter((p) => p.category === activeCategory);

  useEffect(() => {
    setActiveSlide(0);
    if (trackRef.current) trackRef.current.scrollTo({ left: 0, behavior: 'smooth' });
  }, [activeCategory]);

  const scrollToSlide = (idx: number) => {
    const clamped = Math.max(0, Math.min(filteredProjects.length - 1, idx));
    setActiveSlide(clamped);
    const track = trackRef.current;
    if (!track) return;
    const card = track.children[clamped] as HTMLElement | undefined;
    if (card) {
      track.scrollTo({ left: card.offsetLeft - 16, behavior: 'smooth' });
    }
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
    <div ref={rootRef} className="relative min-h-screen bg-[#16161a] text-white">
      {/* Subtle Drifting Neutral-Charcoal Mist Fog */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute inset-0 fog-veil-a" />
        <div className="absolute inset-0 fog-veil-b" />
      </div>

      {/* Minimal Top Glass Navbar */}
      <header className="fixed top-4 inset-x-0 z-40 px-4 pointer-events-none">
        <div className="max-w-7xl mx-auto px-5 py-3 rounded-full bg-[#1d1d23]/80 border border-white/10 backdrop-blur-2xl shadow-[0_20px_50px_rgba(0,0,0,0.45)] flex flex-wrap items-center justify-between gap-4 pointer-events-auto">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-[#ff6b2b] to-[#f43f5e]" />
            <span className="font-mono text-xs tracking-[0.16em] uppercase text-white font-semibold">
              G Chandravardhan Reddy
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-7 text-xs font-medium text-zinc-300">
            <a href="#skills" className="hover:text-white transition">Expertise</a>
            <a href="#projects" className="hover:text-white transition">Projects Deck</a>
            <a href="#contact" className="hover:text-[#ff6b2b] transition">About &amp; Contact</a>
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
              {asciiMode ? 'ASCII Shader: ON' : 'ASCII Shader: OFF'}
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

      {/* Clean Unobstructed Light-Black Hero with Right-Aligned 3D Fog Sculpture */}
      <section className="relative min-h-[92vh] flex items-center pt-24 pb-12 overflow-hidden">
        <ThreeVolcanicFogHero asciiMode={asciiMode} />

        <div className="relative z-10 max-w-7xl mx-auto px-6 w-full">
          <div className="max-w-2xl space-y-6">
            <div className="hero-reveal inline-flex flex-wrap items-center gap-2 px-4 py-1.5 rounded-full bg-[#1e1e24]/90 border border-white/10 backdrop-blur-xl text-xs font-mono text-zinc-200">
              <Sparkles className="w-3.5 h-3.5 text-[#ff6b2b]" />
              <span>3RD YEAR STUDENT · SAVEETHA SCHOOL OF ENGINEERING · DEPT OF AI &amp; ML</span>
            </div>

            <h1 className="hero-reveal font-display text-5xl sm:text-6xl lg:text-7xl font-extrabold leading-[1.03] text-white">
              G Chandravardhan{' '}
              <span className="bg-gradient-to-r from-[#ff6b2b] to-[#f43f5e] bg-clip-text text-transparent">
                Reddy
              </span>
            </h1>

            <p className="hero-reveal text-base sm:text-lg text-zinc-300 leading-relaxed max-w-xl">
              Artificial Intelligence &amp; Machine Learning Engineer at{' '}
              <span className="text-white font-medium">Saveetha School of Engineering (SIMATS)</span>, building
              end-to-end Deep Learning, Computer Vision, Cloud FinOps, and 3D Interactive AI products.
            </p>

            <div className="hero-reveal flex flex-wrap items-center gap-4 pt-2">
              <MagneticButton href="#projects">
                Explore Project Slides <ArrowUpRight className="w-4 h-4" />
              </MagneticButton>
              <MagneticButton href="#contact" variant="ghost">
                <Mail className="w-4 h-4 text-[#ff6b2b]" /> About &amp; Contact
              </MagneticButton>
            </div>
          </div>

          <div className="hero-reveal mt-14 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl">
            {[
              { label: 'AI & Full-Stack Builds', value: 15, suffix: '' },
              { label: '3D WebGL Digital Twins', value: 13, suffix: '+' },
              { label: 'End-to-End Pipelines', value: 16, suffix: '' },
              { label: 'Automated Pytest Checks', value: 82, suffix: '+' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="p-5 rounded-3xl bg-[#1d1d23]/80 border border-white/10 backdrop-blur-xl"
              >
                <div className="text-3xl font-extrabold bg-gradient-to-r from-[#ff6b2b] to-[#f43f5e] bg-clip-text text-transparent">
                  <OdometerCounter target={stat.value} suffix={stat.suffix} />
                </div>
                <div className="text-xs text-zinc-300 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <VelocityMarquee
        items={[
          'Saveetha School of Engineering',
          'Department of AI & ML · 3rd Year',
          'PyTorch & DistilBERT',
          'scikit-learn & SHAP',
          'Computer Vision INT8 Edge',
          'Three.js PBR + WebGL',
          'FastAPI & React TypeScript',
          'GSAP + Lenis + Framer Motion',
          'Multi-Region Cloud FinOps',
        ]}
      />

      {/* Core AI & Engineering Expertise */}
      <section id="skills" className="relative z-10 gsap-section max-w-7xl mx-auto px-6 py-20 space-y-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#ff6b2b]">Technical Focus</div>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold mt-2 text-white">AI &amp; ML Capabilities</h2>
          </div>
          <p className="text-sm text-zinc-400 max-w-md">
            Practical engineering skills built across neural modeling, computer vision, cloud orchestration, and spatial web systems.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {SKILLS_GROUPS.map((grp, i) => (
            <HolographicCard key={grp.group} className="h-full">
              <div className="p-7 space-y-5">
                <div className="flex items-center gap-3 text-base font-bold text-white">
                  <span className="p-2.5 rounded-2xl bg-[#272730] border border-white/10 text-[#ff6b2b]">
                    {i === 0 ? <Cpu className="w-4 h-4" /> : i === 1 ? <Shield className="w-4 h-4" /> : <Terminal className="w-4 h-4" />}
                  </span>
                  {grp.group}
                </div>
                <ul className="space-y-3 text-sm text-zinc-300">
                  {grp.items.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-gradient-to-r from-[#ff6b2b] to-[#f43f5e] shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </HolographicCard>
          ))}
        </div>
      </section>

      <AnimatedPlasmaLinesDivider label="Interactive Project Slide Deck · Click Any Slide For Details" />

      {/* Interactive Horizontal Project Slide Carousel */}
      <section id="projects" className="relative z-10 gsap-section max-w-7xl mx-auto px-6 py-16 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div>
            <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#ff6b2b]">Interactive Case Studies</div>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold mt-2 text-white">Featured Projects</h2>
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
                onClick={() => scrollToSlide(activeSlide - 1)}
                aria-label="Previous slide"
                className="p-2.5 rounded-full bg-[#1e1e24] border border-white/10 hover:border-[#ff6b2b] text-white transition"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollToSlide(activeSlide + 1)}
                aria-label="Next slide"
                className="p-2.5 rounded-full bg-[#1e1e24] border border-white/10 hover:border-[#ff6b2b] text-white transition"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Horizontal Snap Slide Track */}
        <div
          ref={trackRef}
          className="flex gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-4 no-scrollbar"
        >
          {filteredProjects.map((proj, idx) => (
            <div
              key={proj.id}
              onClick={() => setSelectedProject(proj)}
              className="snap-start shrink-0 w-[86vw] sm:w-[410px] cursor-pointer"
            >
              <HolographicCard className="h-full">
                {/* Sleek top accent line */}
                <div
                  className="h-1 w-full"
                  style={{ background: `linear-gradient(90deg, ${proj.accentFrom}, ${proj.accentTo})` }}
                />
                <div className="p-7 flex flex-col justify-between min-h-[340px] gap-5">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-zinc-400">
                        SLIDE {String(idx + 1).padStart(2, '0')} / {String(filteredProjects.length).padStart(2, '0')}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-[#26262e] text-zinc-200 border border-white/10 text-[11px]">
                        {proj.category}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-display text-2xl font-bold text-white">{proj.title}</h3>
                      <p className="text-xs font-mono text-[#ff6b2b] mt-1">{proj.tagline}</p>
                    </div>

                    <p className="text-sm text-zinc-300 leading-relaxed line-clamp-3">{proj.whatItIs}</p>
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
                        Open Case Study &amp; Demo <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                      <span className="text-zinc-400 font-mono text-[11px]">{proj.metricBadge}</span>
                    </div>
                  </div>
                </div>
              </HolographicCard>
            </div>
          ))}
        </div>

        {/* Slide Index Pill Indicators */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 pt-2">
          {filteredProjects.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              onClick={() => scrollToSlide(idx)}
              title={p.title}
              className={`h-2 rounded-full transition-all duration-300 ${
                activeSlide === idx
                  ? 'w-7 bg-gradient-to-r from-[#ff6b2b] to-[#f43f5e]'
                  : 'w-2 bg-zinc-600 hover:bg-zinc-400'
              }`}
            />
          ))}
        </div>
      </section>

      <AnimatedPlasmaLinesDivider label="Engineer Profile · Saveetha School of Engineering" />

      {/* Clean Editorial About & Contact Card with Framed GitHub Photo */}
      <section id="contact" className="relative z-10 gsap-section max-w-7xl mx-auto px-6 py-16">
        <div className="rounded-[30px] bg-[#1c1c22] border border-white/10 p-8 md:p-12 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.75)]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Editorial Clean Framed Portrait (Zero wreath/ceremony rings) */}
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

            {/* Clean Credentials & Direct Contact */}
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
                <div className="p-5 rounded-2xl bg-[#16161a] border border-white/10 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-mono text-[#ff6b2b]">
                    <GraduationCap className="w-4 h-4" /> Institution
                  </div>
                  <div className="text-sm font-bold text-white">{PORTFOLIO_PROFILE.institution}</div>
                  <div className="text-xs text-zinc-300">{PORTFOLIO_PROFILE.year} · {PORTFOLIO_PROFILE.department}</div>
                  <div className="text-xs text-zinc-400 flex items-center gap-1 pt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-zinc-400" /> {PORTFOLIO_PROFILE.location}
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-[#16161a] border border-white/10 space-y-2">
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

      {/* Case-Study Modal when any Project Slide is Clicked */}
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
