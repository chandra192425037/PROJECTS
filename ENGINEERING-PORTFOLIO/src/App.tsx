import React, { useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Github,
  X,
} from 'lucide-react';
import {
  ENGINEERING_PROJECTS,
  EngineeringProject,
  GITHUB_USER,
  PORTFOLIO_PROFILE,
  WHAT_I_WORK_ON,
} from './data/projects';
import {
  BespokeCursor,
  LiquidCloudProjection,
  SplitMaskLine,
  StudioButton,
} from './components/AlphenexMotion';
import { ProjectArtwork } from './components/ProjectArtwork';

const CATEGORIES = [
  'All',
  'Deep Learning',
  'Computer Vision',
  'Cloud & Security',
  'Systems & Simulation',
];

export default function App() {
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [selectedProject, setSelectedProject] = useState<EngineeringProject | null>(null);
  const [clickOrigin, setClickOrigin] = useState<{ x: number; y: number } | null>(null);
  const [copied, setCopied] = useState(false);

  const heroParallaxRef = useRef<HTMLDivElement>(null);
  const slidesTrackRef = useRef<HTMLDivElement>(null);
  const mouseTargetRatio = useRef<number | null>(null);

  // Smooth scrolling via Lenis + gentle hero background parallax
  useEffect(() => {
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    let raf = 0;

    const onScroll = () => {
      if (heroParallaxRef.current) {
        const y = Math.min(window.scrollY, window.innerHeight);
        heroParallaxRef.current.style.transform = `translate3d(0, ${y * 0.18}px, 0) scale(${1 + y * 0.00018})`;
      }
    };

    lenis.on('scroll', onScroll);
    window.addEventListener('scroll', onScroll, { passive: true });

    const loop = (t: number) => {
      lenis.raf(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      lenis.destroy();
    };
  }, []);

  const filteredProjects =
    activeCategory === 'All'
      ? ENGINEERING_PROJECTS
      : ENGINEERING_PROJECTS.filter((p) => p.category === activeCategory);

  // Smooth Mouse-Gliding Horizontal Scroll inside the Project Slides Track
  useEffect(() => {
    const el = slidesTrackRef.current;
    if (!el) return;
    let raf = 0;

    const glide = () => {
      if (mouseTargetRatio.current !== null && el) {
        const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
        const targetLeft = mouseTargetRatio.current * maxScroll;
        const diff = targetLeft - el.scrollLeft;
        if (Math.abs(diff) > 0.5) {
          el.scrollLeft += diff * 0.075;
        }
      }
      raf = requestAnimationFrame(glide);
    };
    raf = requestAnimationFrame(glide);
    return () => cancelAnimationFrame(raf);
  }, [filteredProjects.length]);

  useEffect(() => {
    if (slidesTrackRef.current) {
      slidesTrackRef.current.scrollTo({ left: 0, behavior: 'smooth' });
      mouseTargetRatio.current = null;
    }
  }, [activeCategory]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProject(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleTrackMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.matchMedia('(pointer: coarse)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const raw = (e.clientX - rect.left) / Math.max(1, rect.width);
    // Keep soft dead-zones near the left/right edges so reaching first and last cards feels natural
    const mapped = Math.max(0, Math.min(1, (raw - 0.08) / 0.84));
    mouseTargetRatio.current = mapped;
  };

  const handleSlideClick = (proj: EngineeringProject, e: React.MouseEvent<HTMLElement>) => {
    setClickOrigin({ x: e.clientX, y: e.clientY });
    setSelectedProject(proj);
  };

  const stepSelected = (dir: number) => {
    if (!selectedProject) return;
    const cur = filteredProjects.findIndex((p) => p.id === selectedProject.id);
    if (cur < 0) return;
    const next = (cur + dir + filteredProjects.length) % filteredProjects.length;
    setSelectedProject(filteredProjects[next]);
  };

  const nudgeSlides = (dir: number) => {
    mouseTargetRatio.current = null;
    const el = slidesTrackRef.current;
    if (!el) return;
    const step = Math.min(440, el.clientWidth * 0.78);
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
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

  const heroImageUrl = `${import.meta.env.BASE_URL}images/hero-ai.jpg`;

  return (
    <div id="top" className="relative min-h-screen bg-[#0b0b0d] text-[#f2efe9]">
      <BespokeCursor />

      {/* Minimal Top Navigation */}
      <header className="fixed top-0 inset-x-0 z-40 px-6 sm:px-10 py-5 backdrop-blur-md bg-[#0b0b0d]/55 border-b border-white/[0.06]">
        <div className="max-w-[1380px] mx-auto flex items-center justify-between gap-4 text-xs">
          <a href="#top" className="font-medium tracking-tight text-[#f2efe9] hover:text-[#ff4d00] transition-colors">
            G Chandravardhan Reddy
          </a>

          <nav className="flex items-center gap-6 sm:gap-8 font-mono-tech text-[11px] uppercase tracking-[0.14em]">
            <a href="#projects" className="hover-underline text-[#f2efe9]">
              Projects
            </a>
            <a href="#about" className="hover-underline text-[#ff4d00]">
              About me
            </a>
          </nav>
        </div>
      </header>

      {/* HERO: Immediate Entrance with AI Background Art + Exact Greeting Lines */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        <div
          ref={heroParallaxRef}
          className="absolute inset-0 pointer-events-none will-change-transform"
        >
          <img
            src={heroImageUrl}
            alt=""
            className="w-full h-full object-cover object-center opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0b0b0d] via-[#0b0b0d]/60 to-[#0b0b0d]/25" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b0b0d] via-transparent to-[#0b0b0d]/50" />
        </div>

        <div className="relative z-10 max-w-[1380px] mx-auto w-full px-6 sm:px-10 pt-24 pb-14">
          <div className="max-w-3xl space-y-5">
            <h1 className="text-[clamp(2.5rem,6vw,5.4rem)] font-semibold leading-[1.03] tracking-[-0.03em] text-[#f2efe9]">
              <SplitMaskLine delay={0.04}>
                Hey, I am{' '}
                <span className="font-editorial italic font-normal text-[#ff4d00]">
                  G Chandravardhan Reddy
                </span>
              </SplitMaskLine>
            </h1>

            <div className="text-xl sm:text-3xl font-medium text-[#f2efe9]/90">
              <SplitMaskLine delay={0.14}>
                I am an AI and ML student
              </SplitMaskLine>
            </div>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.24 }}
              className="text-base sm:text-lg text-[#c7c2b9] leading-relaxed max-w-xl pt-2"
            >
              I study Artificial Intelligence and Machine Learning at Saveetha School of Engineering, and I spend my time turning models, vision pipelines, and interactive 3D tools into working software.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.34 }}
              className="flex flex-wrap items-center gap-4 pt-4"
            >
              <StudioButton href="#projects" variant="solid">
                See what I built <ArrowUpRight className="w-3.5 h-3.5" />
              </StudioButton>
              <StudioButton href="#about" variant="outline">
                About me
              </StudioButton>
            </motion.div>
          </div>
        </div>
      </section>

      {/* WHAT I WORK ON (First-Person Active Voice) */}
      <section className="relative z-10 px-6 sm:px-10 py-20 max-w-[1380px] mx-auto border-t border-white/[0.08]">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {WHAT_I_WORK_ON.map((area) => (
            <div key={area.title} className="space-y-3">
              <h2 className="text-xl font-semibold text-[#f2efe9]">{area.title}</h2>
              <p className="text-sm sm:text-base text-[#b8b4ad] leading-relaxed">{area.summary}</p>
            </div>
          ))}
        </div>
      </section>

      {/* MOUSE-GLIDING PROJECT SLIDES (Click Any Slide for Liquid Cloud Expansion) */}
      <section id="projects" className="relative z-10 px-6 sm:px-10 py-24 max-w-[1380px] mx-auto border-t border-white/[0.08] space-y-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2">
            <h2 className="text-3xl sm:text-5xl font-semibold tracking-[-0.025em] text-[#f2efe9]">
              Projects I built
            </h2>
            <p className="text-sm sm:text-base text-[#b8b4ad] max-w-xl">
              Move your mouse across the slides to glide through my work, and click any slide to see how I built it and test the live app.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => nudgeSlides(-1)}
              aria-label="Scroll slides left"
              className="w-10 h-10 border border-white/[0.14] flex items-center justify-center hover:border-[#ff4d00] hover:text-[#ff4d00] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => nudgeSlides(1)}
              aria-label="Scroll slides right"
              className="w-10 h-10 border border-white/[0.14] flex items-center justify-center hover:border-[#ff4d00] hover:text-[#ff4d00] transition-colors"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Clean Category Filter Strip */}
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
                    layoutId="proj-cat-underline"
                    className="absolute left-0 right-0 -bottom-[17px] h-[2px] bg-[#ff4d00]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Mouse-Responsive Horizontal Slide Track */}
        <div
          ref={slidesTrackRef}
          onMouseMove={handleTrackMouseMove}
          onMouseLeave={() => {
            mouseTargetRatio.current = null;
          }}
          className="flex gap-7 overflow-x-auto pb-6 no-scrollbar cursor-ew-resize"
        >
          {filteredProjects.map((proj) => (
            <motion.article
              key={proj.id}
              whileHover={{ y: -6 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => handleSlideClick(proj, e)}
              data-cursor="OPEN ↗"
              className="shrink-0 w-[84vw] sm:w-[420px] group cursor-pointer flex flex-col border border-white/[0.1] bg-[#111115] hover:border-[#ff4d00]/70 transition-colors duration-300"
            >
              <div className="h-[230px] border-b border-white/[0.08] overflow-hidden">
                <ProjectArtwork project={proj} />
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                <div className="space-y-2">
                  <div className="flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#8b8882]">
                    <span>{proj.category}</span>
                    <span className="text-[#ff4d00]">{proj.highlight}</span>
                  </div>
                  <h3 className="text-2xl font-semibold tracking-tight text-[#f2efe9] group-hover:text-[#ff4d00] transition-colors">
                    {proj.title}
                  </h3>
                  <p className="text-xs font-mono-tech text-[#8b8882]">{proj.tagline}</p>
                  <p className="text-sm text-[#c7c2b9] leading-relaxed line-clamp-3 pt-1">
                    {proj.story}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 pt-4 border-t border-white/[0.07]">
                  {proj.stack.slice(0, 4).map((tech) => (
                    <span
                      key={tech}
                      className="font-mono-tech text-[10px] uppercase tracking-wider text-[#b8b4ad]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      {/* ABOUT ME & DIRECT REACH OUT (Full-Color Portrait, Active First-Person Voice) */}
      <section id="about" className="relative z-10 px-6 sm:px-10 py-24 max-w-[1380px] mx-auto border-t border-white/[0.08]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Natural Full-Color Portrait (zero grayscale filter, zero badges) */}
          <div className="lg:col-span-4 flex justify-center lg:justify-start">
            <div className="w-64 sm:w-72 rounded-2xl overflow-hidden border border-white/[0.14] bg-[#141418] p-2.5 shadow-2xl">
              <div className="overflow-hidden rounded-xl bg-white">
                <img
                  src={PORTFOLIO_PROFILE.avatarUrl}
                  alt={PORTFOLIO_PROFILE.fullName}
                  className="w-full aspect-[4/5] object-cover object-top"
                />
              </div>
              <div className="pt-2.5 px-1 flex items-center justify-between font-mono-tech text-[11px] text-[#b8b4ad]">
                <span>@{GITHUB_USER}</span>
                <span className="text-[#ff4d00]">AI &amp; ML</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-8 space-y-8">
            <div className="space-y-4">
              <h2 className="text-3xl sm:text-5xl font-semibold tracking-[-0.025em] text-[#f2efe9]">
                Hey, I&apos;m{' '}
                <span className="font-editorial italic font-normal text-[#ff4d00]">
                  {PORTFOLIO_PROFILE.fullName}
                </span>
              </h2>
              <p className="text-base sm:text-lg text-[#c7c2b9] leading-relaxed max-w-2xl">
                I am a {PORTFOLIO_PROFILE.degreeLine}. I enjoy building end-to-end machine learning tools, training computer vision and NLP models, and pairing them with fast interactive web interfaces that anyone can test live.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 border-y border-white/[0.1] py-6">
              <div className="space-y-2">
                <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#8b8882]">
                  Write to me
                </span>
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={`mailto:${PORTFOLIO_PROFILE.email}`}
                    className="text-base sm:text-lg font-medium text-[#f2efe9] hover:text-[#ff4d00] transition-colors break-all"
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

              <div className="space-y-2">
                <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#8b8882]">
                  Where my code lives
                </span>
                <div className="flex flex-wrap items-center gap-6 text-sm font-medium">
                  <a
                    href={PORTFOLIO_PROFILE.projectsRepoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="hover-underline inline-flex items-center gap-1.5 text-[#f2efe9]"
                  >
                    All Projects Repo <ArrowUpRight className="w-3.5 h-3.5 text-[#ff4d00]" />
                  </a>
                  <a
                    href={PORTFOLIO_PROFILE.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="hover-underline inline-flex items-center gap-1.5 text-[#f2efe9]"
                  >
                    GitHub Profile <ArrowUpRight className="w-3.5 h-3.5 text-[#ff4d00]" />
                  </a>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <StudioButton href={`mailto:${PORTFOLIO_PROFILE.email}`} variant="solid">
                Email me <ArrowUpRight className="w-3.5 h-3.5" />
              </StudioButton>
              <StudioButton href={PORTFOLIO_PROFILE.projectsRepoUrl} variant="outline">
                Browse GitHub <Github className="w-3.5 h-3.5" />
              </StudioButton>
            </div>
          </div>
        </div>
      </section>

      <footer className="relative z-10 px-6 sm:px-10 py-6 border-t border-white/[0.08]">
        <div className="max-w-[1380px] mx-auto flex flex-wrap items-center justify-between gap-4 font-mono-tech text-[11px] text-[#8b8882]">
          <span>{PORTFOLIO_PROFILE.fullName}</span>
          <span>Saveetha School of Engineering · AI &amp; ML</span>
        </div>
      </footer>

      {/* LIQUID CLOUD PROJECTION MODAL WHEN ANY SLIDE IS CLICKED */}
      <LiquidCloudProjection
        open={Boolean(selectedProject)}
        origin={clickOrigin}
        onClose={() => setSelectedProject(null)}
      >
        {selectedProject && (
          <>
            <div className="px-6 sm:px-8 py-4 border-b border-white/[0.08] flex items-center justify-between">
              <div className="flex items-center gap-3 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#8b8882]">
                <span className="text-[#ff4d00]">{selectedProject.category}</span>
                <span>·</span>
                <span>{selectedProject.highlight}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => stepSelected(-1)}
                  aria-label="Previous project"
                  className="p-2 border border-white/[0.12] hover:border-[#ff4d00] transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => stepSelected(1)}
                  aria-label="Next project"
                  className="p-2 border border-white/[0.12] hover:border-[#ff4d00] transition-colors"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  aria-label="Close project view"
                  className="p-2 border border-white/[0.12] hover:border-[#ff4d00] transition-colors ml-1"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6">
              <div className="h-[220px] rounded-2xl overflow-hidden border border-white/[0.08]">
                <ProjectArtwork project={selectedProject} />
              </div>

              <div>
                <h3 className="text-3xl font-semibold tracking-tight text-[#f2efe9]">
                  {selectedProject.title}
                </h3>
                <p className="font-mono-tech text-xs text-[#ff4d00] mt-1">{selectedProject.tagline}</p>
              </div>

              <div className="space-y-1.5 border-t border-white/[0.08] pt-5">
                <div className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#8b8882]">
                  What I built
                </div>
                <p className="text-sm sm:text-base text-[#e0dcd4] leading-relaxed">
                  {selectedProject.story}
                </p>
              </div>

              <div className="space-y-1.5 border-t border-white/[0.08] pt-5">
                <div className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#8b8882]">
                  How I wired it
                </div>
                <p className="font-mono-tech text-xs text-[#f2efe9] bg-[#17171d] border border-white/[0.08] rounded-xl p-4 leading-relaxed">
                  {selectedProject.pipeline}
                </p>
              </div>

              <div className="space-y-3 border-t border-white/[0.08] pt-5">
                <div className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#ff4d00]">
                  What I worked on
                </div>
                <ul className="space-y-2.5">
                  {selectedProject.whatIDid.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-sm text-[#e0dcd4] leading-relaxed">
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
                    className="px-3 py-1 rounded-full bg-[#191920] border border-white/[0.1] font-mono-tech text-[11px] text-[#f2efe9]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="px-6 sm:px-8 py-4 border-t border-white/[0.08] bg-[#0b0b0d] flex flex-wrap items-center gap-3">
              {selectedProject.liveUrl && (
                <a
                  href={selectedProject.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#ff4d00] text-[#0b0b0d] font-mono-tech text-xs font-semibold uppercase tracking-[0.12em] hover:bg-[#f2efe9] transition-colors"
                >
                  Open Live App <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
              <a
                href={selectedProject.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/[0.18] font-mono-tech text-xs uppercase tracking-[0.12em] text-[#f2efe9] hover:border-[#ff4d00] hover:text-[#ff4d00] transition-colors"
              >
                <Github className="w-3.5 h-3.5" /> View Code
              </a>
            </div>
          </>
        )}
      </LiquidCloudProjection>
    </div>
  );
}
