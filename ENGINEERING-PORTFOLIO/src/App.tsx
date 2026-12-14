import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  BookOpen,
  Check,
  Copy,
  Cpu,
  ExternalLink,
  FolderGit2,
  Github,
  GraduationCap,
  Mail,
  MapPin,
  Shield,
  Sparkles,
  Terminal,
} from 'lucide-react';
import {
  ENGINEERING_PROJECTS,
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
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    const tickerFn = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tickerFn);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      gsap.from('.hero-reveal', {
        y: 30,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: 'power3.out',
      });

      gsap.utils.toArray<HTMLElement>('.gsap-section').forEach((sec) => {
        gsap.from(sec, {
          y: 36,
          opacity: 0,
          duration: 0.78,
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

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PORTFOLIO_PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${PORTFOLIO_PROFILE.email}`;
    }
  };

  const filteredProjects =
    activeCategory === 'All (15)'
      ? ENGINEERING_PROJECTS
      : ENGINEERING_PROJECTS.filter((p) => p.category === activeCategory);

  return (
    <div ref={rootRef} className="relative min-h-screen bg-[#111114] text-white">
      {/* Global Drifting Light-Black Atmospheric Fog Layers */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute inset-0 fog-layer-a" />
        <div className="absolute inset-0 fog-layer-b" />
      </div>

      {/* Floating Spatial Glass Navbar */}
      <header className="fixed top-4 inset-x-0 z-40 px-4 pointer-events-none">
        <div className="max-w-7xl mx-auto px-5 py-3 rounded-full bg-[#18181d]/80 border border-white/10 backdrop-blur-2xl shadow-[0_20px_50px_rgba(0,0,0,0.45)] flex flex-wrap items-center justify-between gap-4 pointer-events-auto">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-[#ff6a1a] to-[#ef233c] shadow-[0_0_12px_#ff4d1c] animate-pulse" />
            <span className="font-mono text-xs tracking-[0.18em] uppercase text-white font-semibold">
              {GITHUB_USER} <span className="text-[#ff6a1a]">//</span> AI &amp; ML
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-zinc-300">
            <a href="#skills" className="hover:text-white transition">Capabilities</a>
            <a href="#projects" className="hover:text-white transition">15 Systems</a>
            <a href="#contact" className="hover:text-[#ff6a1a] transition">Profile &amp; Contact</a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setAsciiMode((v) => !v)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-mono border transition ${
                asciiMode
                  ? 'bg-gradient-to-r from-[#ff6a1a] to-[#ef233c] text-white border-transparent'
                  : 'bg-[#222128] text-zinc-200 border-white/10 hover:border-[#ff5e1a]/60'
              }`}
            >
              {asciiMode ? 'ASCII Fog: ON' : 'ASCII Fog: OFF'}
            </button>
            <a
              href={PORTFOLIO_PROFILE.projectsRepoUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold bg-white text-[#111114] hover:bg-[#ff5e1a] hover:text-white transition"
            >
              <Github className="w-3.5 h-3.5" /> GitHub
            </a>
          </div>
        </div>
      </header>

      {/* Full-Viewport 3D Orange-Red Plasma & Fog Hero Stage */}
      <section className="relative min-h-[95vh] flex items-center pt-24 pb-14 overflow-hidden">
        <ThreeVolcanicFogHero asciiMode={asciiMode} />

        <div className="relative z-10 max-w-7xl mx-auto px-6 w-full">
          <div className="max-w-3xl space-y-6">
            <div className="hero-reveal inline-flex flex-wrap items-center gap-2 px-4 py-1.5 rounded-full bg-[#1a191f]/85 border border-[#ff551a]/35 backdrop-blur-xl text-xs font-mono text-white">
              <Sparkles className="w-3.5 h-3.5 text-[#ff6a1a]" />
              <span>3RD YEAR STUDENT · SAVEETHA SCHOOL OF ENGINEERING · DEPT OF AI &amp; ML</span>
            </div>

            <h1 className="hero-reveal display-syne text-5xl sm:text-6xl lg:text-7xl font-extrabold leading-[0.98] text-white">
              {PORTFOLIO_PROFILE.fullName.split(' ').slice(0, 2).join(' ')}{' '}
              <span className="bg-gradient-to-r from-[#ff7b1c] via-[#ff451a] to-[#ff1e2d] bg-clip-text text-transparent">
                Reddy
              </span>
            </h1>

            <p className="hero-reveal text-base sm:text-lg text-zinc-300 leading-relaxed max-w-2xl">
              Artificial Intelligence &amp; Machine Learning Engineer from{' '}
              <span className="text-white font-semibold">Saveetha School of Engineering (SIMATS)</span> crafting
              production full-stack 3D WebGL systems across{' '}
              <span className="text-white font-medium">NLP, Computer Vision, Cryptography, Cloud FinOps,</span> and{' '}
              <span className="text-white font-medium">Core Systems</span>.
            </p>

            <div className="hero-reveal flex flex-wrap items-center gap-4 pt-2">
              <MagneticButton href="#projects">
                Explore All 15 Live Systems <ArrowUpRight className="w-4 h-4" />
              </MagneticButton>
              <MagneticButton href="#contact" variant="ghost">
                <Mail className="w-4 h-4 text-[#ff6a1a]" /> Contact &amp; Profile
              </MagneticButton>
            </div>
          </div>

          {/* Light-Black Glass Odometer Telemetry Bar */}
          <div className="hero-reveal mt-14 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl">
            {[
              { label: 'Full-Stack Projects Built', value: 15, suffix: '' },
              { label: '3D WebGL Digital Twins', value: 13, suffix: '+' },
              { label: 'Coursework Folders Synced', value: 15, suffix: '' },
              { label: 'Automated Pytest Checks', value: 82, suffix: '+' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="p-5 rounded-3xl bg-[#18181d]/80 border border-white/10 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] hover:border-[#ff551a]/45 transition"
              >
                <div className="text-3xl font-extrabold bg-gradient-to-r from-[#ff7b1c] to-[#ef233c] bg-clip-text text-transparent">
                  <OdometerCounter target={stat.value} suffix={stat.suffix} />
                </div>
                <div className="text-xs text-zinc-300 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Orange-Red Velocity Marquee */}
      <VelocityMarquee
        items={[
          'Saveetha School of Engineering',
          'Dept of AI & ML · 3rd Year',
          'Three.js PBR + UnrealBloom',
          'PyTorch & DistilBERT NLP',
          'FastAPI + Scikit-Learn',
          'RSA-2048 & AES-256-GCM',
          'Computer Vision INT8 Edge',
          'GSAP + Lenis + Framer Motion',
          'Compilers & OS Kernels',
          'Persistent JSON & SQLite DBs',
        ]}
      />

      {/* Skills Matrix Section */}
      <section id="skills" className="relative z-10 gsap-section max-w-7xl mx-auto px-6 py-20 space-y-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-xs font-mono uppercase tracking-[0.22em] text-[#ff6a1a]">Verified Architecture Stack</div>
            <h2 className="display-syne text-3xl sm:text-5xl font-extrabold mt-2 text-white">Engineering Capabilities</h2>
          </div>
          <p className="text-sm text-zinc-300 max-w-md">
            Built directly across verified AI/ML benchmarks, cryptographic pipelines, spatial 3D frontends, and systems software.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {SKILLS_GROUPS.map((grp, i) => (
            <HolographicCard key={grp.group} className="h-full">
              <div className="p-7 space-y-5">
                <div className="flex items-center gap-3 text-base font-bold text-white">
                  <span className="p-2.5 rounded-2xl bg-gradient-to-br from-[#ff6a1a]/25 to-[#ef233c]/25 border border-[#ff551a]/40 text-[#ff6a1a]">
                    {i === 0 ? <Cpu className="w-4 h-4" /> : i === 1 ? <Shield className="w-4 h-4" /> : <Terminal className="w-4 h-4" />}
                  </span>
                  {grp.group}
                </div>
                <ul className="space-y-3 text-sm text-zinc-200">
                  {grp.items.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-gradient-to-r from-[#ff6a1a] to-[#ef233c] shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </HolographicCard>
          ))}
        </div>
      </section>

      <AnimatedPlasmaLinesDivider label="Plasma Coordinate Matrix · 15 Deployed Systems" />

      {/* Projects Showcase */}
      <section id="projects" className="relative z-10 gsap-section max-w-7xl mx-auto px-6 py-16 space-y-10">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div>
            <div className="text-xs font-mono uppercase tracking-[0.22em] text-[#ff551a]">2025–2026 Production Portfolio</div>
            <h2 className="display-syne text-3xl sm:text-5xl font-extrabold mt-2 text-white">Engineering Systems</h2>
          </div>
          <DiscreteExpandingTabs
            tabs={['All (15)', 'AI & ML', 'Security & Cloud', 'Systems & Core']}
            active={activeCategory}
            onChange={setActiveCategory}
          />
        </div>

        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((proj) => (
            <HolographicCard key={proj.repo} className="h-full">
              <div className="p-7 h-full flex flex-col justify-between gap-5">
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-semibold text-[#ff6a1a]">{proj.repo}</span>
                    <span className="px-3 py-1 rounded-full bg-[#24222b] text-zinc-200 border border-white/10 text-[11px]">
                      {proj.category}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-white tracking-tight">{proj.title}</h3>
                    <div className="text-xs text-zinc-400 mt-1 font-mono">{proj.course}</div>
                  </div>
                  <p className="text-xs text-zinc-200 leading-relaxed">{proj.problem2025}</p>
                  <div className="p-3.5 rounded-2xl bg-[#121216]/90 border border-white/10 text-[11px] text-zinc-300 leading-relaxed">
                    <strong className="text-white">Architecture:</strong> {proj.architecture}
                  </div>
                </div>

                <div className="pt-4 border-t border-white/10 space-y-3.5">
                  <div className="flex flex-wrap gap-1.5">
                    {proj.stack.map((tech) => (
                      <span
                        key={tech}
                        className="px-2.5 py-0.5 rounded-full bg-[#222029] border border-white/10 text-[11px] font-mono text-zinc-200"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-zinc-400 font-mono truncate max-w-[165px]">{proj.highlight}</span>
                    <div className="flex items-center gap-3 shrink-0">
                      {proj.liveUrl && (
                        <a
                          href={proj.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-[#ff6a1a] hover:text-white transition"
                        >
                          Live <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                      <a
                        href={proj.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-white hover:text-[#ff4d1c] transition"
                      >
                        Code <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </HolographicCard>
          ))}
        </motion.div>
      </section>

      <AnimatedPlasmaLinesDivider label="Connect · Engineer Profile & Contact" />

      {/* Executive Bottom Profile & Contact Showcase with GitHub Avatar */}
      <section id="contact" className="relative z-10 gsap-section max-w-7xl mx-auto px-6 py-16">
        <div className="relative rounded-[34px] p-[1.5px] bg-gradient-to-br from-[#ff6a1a]/60 via-[#ef233c]/40 to-white/15 overflow-hidden shadow-[0_30px_80px_-20px_rgba(255,65,28,0.28)]">
          <div className="relative rounded-[33px] bg-[#16161b]/95 backdrop-blur-2xl p-8 md:p-12 overflow-hidden">
            {/* Ambient Orange-Red Fog Halo behind avatar */}
            <div className="pointer-events-none absolute -top-24 -left-24 w-80 h-80 rounded-full bg-[#ff551a]/15 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-[#ef233c]/15 blur-3xl" />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* GitHub Profile Photo with Spinning Ember Halo */}
              <div className="lg:col-span-4 flex flex-col items-center lg:items-start text-center lg:text-left space-y-4">
                <div className="relative w-44 h-44 flex items-center justify-center">
                  <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-[#ff6a1a] via-[#ef233c] to-[#ff9a3c] ember-ring-spin blur-[2px] opacity-85" />
                  <div className="relative w-40 h-40 rounded-full p-1 bg-[#16161b]">
                    <img
                      src={PORTFOLIO_PROFILE.avatarUrl}
                      alt={PORTFOLIO_PROFILE.fullName}
                      className="w-full h-full rounded-full object-cover border border-white/20"
                    />
                  </div>
                  <span className="absolute bottom-2 right-3 px-2.5 py-0.5 rounded-full bg-[#111114] border border-[#ff6a1a]/60 text-[10px] font-mono font-bold text-[#ff6a1a]">
                    OPEN TO COLLAB
                  </span>
                </div>

                <div>
                  <h3 className="display-syne text-2xl font-extrabold text-white">{PORTFOLIO_PROFILE.fullName}</h3>
                  <p className="text-xs font-mono text-[#ff6a1a] mt-1">Reg. No: {PORTFOLIO_PROFILE.regNo} · @{GITHUB_USER}</p>
                </div>
              </div>

              {/* Academic Profile, Direct Email & Monorepo Links */}
              <div className="lg:col-span-8 space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-5 rounded-2xl bg-[#1e1d24] border border-white/10 space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-mono text-[#ff6a1a]">
                      <GraduationCap className="w-4 h-4" /> Academic Standing
                    </div>
                    <div className="text-base font-bold text-white">{PORTFOLIO_PROFILE.year}</div>
                    <div className="text-xs text-zinc-300">{PORTFOLIO_PROFILE.department}</div>
                    <div className="text-xs text-zinc-400">{PORTFOLIO_PROFILE.institution}</div>
                  </div>

                  <div className="p-5 rounded-2xl bg-[#1e1d24] border border-white/10 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-mono text-[#ff451a]">
                      <Mail className="w-4 h-4" /> Direct Email Contact
                    </div>
                    <a
                      href={`mailto:${PORTFOLIO_PROFILE.email}`}
                      className="block text-base font-bold text-white hover:text-[#ff6a1a] transition font-mono break-all"
                    >
                      {PORTFOLIO_PROFILE.email}
                    </a>
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={copyEmail}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono bg-[#292730] hover:bg-[#ff551a] text-white border border-white/10 transition"
                      >
                        {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        {copied ? 'Email Copied' : 'Copy Email'}
                      </button>
                      <span className="inline-flex items-center gap-1 text-xs text-zinc-400">
                        <MapPin className="w-3.5 h-3.5 text-[#ff6a1a]" /> {PORTFOLIO_PROFILE.location}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Primary Contact CTAs & Consolidated GitHub Repositories */}
                <div className="flex flex-wrap items-center gap-3">
                  <MagneticButton href={`mailto:${PORTFOLIO_PROFILE.email}`}>
                    <Mail className="w-4 h-4" /> Message {PORTFOLIO_PROFILE.email}
                  </MagneticButton>
                  <a
                    href={PORTFOLIO_PROFILE.projectsRepoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-xs font-mono font-semibold bg-[#222128] border border-white/15 hover:border-[#ff6a1a] text-white transition"
                  >
                    <FolderGit2 className="w-4 h-4 text-[#ff6a1a]" /> PROJECTS Repo (16 Apps)
                  </a>
                  <a
                    href={PORTFOLIO_PROFILE.subjectsRepoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-xs font-mono font-semibold bg-[#222128] border border-white/15 hover:border-[#ef233c] text-white transition"
                  >
                    <BookOpen className="w-4 h-4 text-[#ef233c]" /> SUBJECTS Archive (15 Courses)
                  </a>
                  <a
                    href={PORTFOLIO_PROFILE.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-xs font-mono font-semibold bg-[#222128] border border-white/15 hover:border-white text-white transition"
                  >
                    <Github className="w-4 h-4" /> GitHub Profile
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Clean Light-Black Footer */}
      <footer className="relative z-10 border-t border-white/10 py-8 px-6">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 text-xs text-zinc-400">
          <span>
            © 2026 <strong className="text-white">{PORTFOLIO_PROFILE.fullName}</strong> · 3rd Year AI &amp; ML · Saveetha School of Engineering (SIMATS)
          </span>
          <a href={`mailto:${PORTFOLIO_PROFILE.email}`} className="font-mono text-zinc-200 hover:text-[#ff6a1a] transition">
            {PORTFOLIO_PROFILE.email}
          </a>
        </div>
      </footer>
    </div>
  );
}
