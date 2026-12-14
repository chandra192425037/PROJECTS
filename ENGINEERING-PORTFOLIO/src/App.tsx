import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { ArrowUpRight, Code2, Cpu, ExternalLink, Github, Layers, Shield, Sparkles, Terminal } from 'lucide-react';
import { ENGINEERING_PROJECTS, GITHUB_USER, SKILLS_GROUPS } from './data/projects';
import {
  DiscreteExpandingTabs,
  HolographicCard,
  MagneticButton,
  OdometerCounter,
  VelocityMarquee,
} from './components/AlphenexMotion';
import { ThreeAsciiHero } from './components/ThreeAsciiHero';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [activeCategory, setActiveCategory] = useState<string>('All (15)');
  const [asciiMode, setAsciiMode] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    const tickerFn = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tickerFn);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      gsap.from('.hero-reveal', {
        y: 28,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: 'power3.out',
      });

      gsap.utils.toArray<HTMLElement>('.gsap-section').forEach((sec) => {
        gsap.from(sec, {
          y: 36,
          opacity: 0,
          duration: 0.75,
          ease: 'power2.out',
          scrollTrigger: { trigger: sec, start: 'top 84%', once: true },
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

  return (
    <div ref={rootRef} className="min-h-screen bg-[#050507] text-zinc-100">
      {/* Top Floating Nav */}
      <header className="fixed top-0 inset-x-0 z-40 border-b border-zinc-800/70 bg-[#050507]/75 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#c8ff32] animate-pulse" />
            <span className="font-mono text-xs tracking-widest uppercase text-zinc-200">
              chandra192425037 // AI & ML Engineer
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setAsciiMode((v) => !v)}
              className={`px-3 py-1.5 rounded-full text-xs font-mono border transition ${
                asciiMode
                  ? 'bg-[#c8ff32] text-black border-[#c8ff32]'
                  : 'bg-zinc-900 text-zinc-300 border-zinc-700 hover:border-zinc-500'
              }`}
            >
              {asciiMode ? 'ASCII Shader: ON' : 'ASCII Shader: OFF'}
            </button>
            <a
              href={`https://github.com/${GITHUB_USER}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-zinc-900 border border-zinc-700 hover:border-[#c8ff32] transition"
            >
              <Github className="w-3.5 h-3.5" /> GitHub
            </a>
          </div>
        </div>
      </header>

      {/* Hero Section with Three.js + ASCII Shader Canvas */}
      <section className="relative min-h-[92vh] flex items-center pt-20 overflow-hidden">
        <ThreeAsciiHero asciiMode={asciiMode} />
        <div className="relative z-10 max-w-7xl mx-auto px-6 py-16 w-full">
          <div className="max-w-3xl space-y-6">
            <div className="hero-reveal inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-zinc-900/90 border border-zinc-800 text-xs font-mono text-[#c8ff32]">
              <Sparkles className="w-3.5 h-3.5" /> SIMATS Engineering · Reg. 192425037 · B.Tech AI & ML
            </div>
            <h1 className="hero-reveal text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.03]">
              G Chandravardhan <span className="text-[#c8ff32]">Reddy</span>
            </h1>
            <p className="hero-reveal text-base sm:text-lg text-zinc-300 leading-relaxed max-w-2xl">
              AI & Machine Learning Systems Engineer building full-stack, bug-verified platforms across{' '}
              <span className="text-white font-medium">NLP, Computer Vision, Cybersecurity, Cloud FinOps,</span> and{' '}
              <span className="text-white font-medium">Core CS Systems</span>—engineered to solve real-world 2025 problems.
            </p>
            <div className="hero-reveal flex flex-wrap items-center gap-4 pt-2">
              <MagneticButton href="#projects">
                Explore 15 Engineering Systems <ArrowUpRight className="w-4 h-4" />
              </MagneticButton>
              <MagneticButton href={`https://github.com/${GITHUB_USER}?tab=repositories`} variant="ghost">
                <Github className="w-4 h-4" /> View GitHub Repositories
              </MagneticButton>
            </div>
          </div>

          {/* Odometer Telemetry Bar */}
          <div className="hero-reveal mt-14 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl">
            {[
              { label: 'Subject Project Repos', value: 15, suffix: '' },
              { label: '2025 Real-World Builds', value: 14, suffix: '+' },
              { label: 'Automated Checks Passed', value: 82, suffix: '+' },
              { label: 'Engineering Domains', value: 4, suffix: '' },
            ].map((stat) => (
              <div key={stat.label} className="p-4 rounded-2xl bg-zinc-900/75 border border-zinc-800 backdrop-blur-md">
                <div className="text-2xl sm:text-3xl font-bold text-[#c8ff32]">
                  <OdometerCounter target={stat.value} suffix={stat.suffix} />
                </div>
                <div className="text-xs text-zinc-400 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Scroll-Velocity Skills Marquee */}
      <VelocityMarquee
        items={[
          'Python 3.14',
          'FastAPI & Flask',
          'PyTorch & DistilBERT',
          'scikit-learn & SHAP',
          'React + TypeScript',
          'Three.js / WebGL',
          'GSAP + ScrollTrigger',
          'Lenis Smooth Scroll',
          'RSA-2048 & AES-256-GCM',
          'Computer Vision & NMS',
          'Compilers & OS Kernels',
          'Cloud Auto-Scaling',
        ]}
      />

      {/* Skills Matrix Section */}
      <section className="gsap-section max-w-7xl mx-auto px-6 py-20 space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-xs font-mono uppercase tracking-widest text-[#c8ff32]">Verified Capabilities</div>
            <h2 className="text-3xl sm:text-4xl font-bold mt-1">Engineering Skill Stack</h2>
          </div>
          <p className="text-sm text-zinc-400 max-w-md">
            Extracted directly from implemented codebases, security audits, ML benchmarks, and capstone systems.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {SKILLS_GROUPS.map((grp, i) => (
            <HolographicCard key={grp.group} className="p-6">
              <div className="flex items-center gap-2.5 text-sm font-semibold text-[#c8ff32] mb-4">
                {i === 0 ? <Cpu className="w-4 h-4" /> : i === 1 ? <Shield className="w-4 h-4" /> : <Terminal className="w-4 h-4" />}
                {grp.group}
              </div>
              <ul className="space-y-2.5 text-sm text-zinc-300">
                {grp.items.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </HolographicCard>
          ))}
        </div>
      </section>

      {/* Projects Showcase with Discrete Expanding Tabs & Holographic 3D Cards */}
      <section id="projects" className="gsap-section max-w-7xl mx-auto px-6 pb-24 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs font-mono uppercase tracking-widest text-cyan-400">2025 Production Portfolio</div>
            <h2 className="text-3xl sm:text-4xl font-bold mt-1">All Subject Engineering Builds</h2>
          </div>
          <DiscreteExpandingTabs
            tabs={['All (15)', 'AI & ML', 'Security & Cloud', 'Systems & Core']}
            active={activeCategory}
            onChange={setActiveCategory}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((proj) => (
            <HolographicCard key={proj.repo} className="p-6 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono text-[#c8ff32]">{proj.repo}</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-zinc-800 text-zinc-300 border border-zinc-700">
                    {proj.category}
                  </span>
                </div>
                <div>
                  <h3 className="text-xl font-bold">{proj.title}</h3>
                  <div className="text-xs text-zinc-400 mt-0.5">{proj.course}</div>
                </div>
                <p className="text-xs text-zinc-300 leading-relaxed">{proj.problem2025}</p>
                <div className="p-3 rounded-xl bg-zinc-950/80 border border-zinc-800 text-[11px] text-zinc-400 leading-relaxed">
                  <strong className="text-zinc-200">Architecture:</strong> {proj.architecture}
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-zinc-800 space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {proj.stack.map((tech) => (
                    <span
                      key={tech}
                      className="px-2 py-0.5 rounded bg-zinc-950 border border-zinc-800 text-[11px] font-mono text-cyan-300"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-400 font-mono truncate max-w-[155px]">{proj.highlight}</span>
                  <div className="flex items-center gap-3 shrink-0">
                    {proj.liveUrl && (
                      <a
                        href={proj.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-cyan-300 hover:underline"
                      >
                        Live <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    <a
                      href={proj.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-[#c8ff32] hover:underline"
                    >
                      Repo <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            </HolographicCard>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-800/80 py-10 px-6">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 text-xs text-zinc-400">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#c8ff32]" />
            <span>Built by G Chandravardhan Reddy (192425037) · Built with Three.js, GSAP ScrollTrigger, Lenis, Framer Motion & Alphenex Lab Motion Primitives</span>
          </div>
          <div className="flex items-center gap-4">
            <a href="mailto:gcreddy8125@gmail.com" className="hover:text-zinc-200 inline-flex items-center gap-1">
              <Code2 className="w-3.5 h-3.5" /> gcreddy8125@gmail.com
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
