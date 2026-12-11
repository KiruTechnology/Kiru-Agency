import { ArrowDownRight, ArrowRight, Blocks, LogIn } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import heroVideo from '@/assets/CodeCompany.mp4';
import { LogoMark } from '@/components/site/Logo';
import { MagneticButton } from '@/components/site/MagneticButton';

export const Hero = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => setPrefersReducedMotion(mediaQuery.matches);
    mediaQuery.addEventListener('change', updatePreference);
    return () => mediaQuery.removeEventListener('change', updatePreference);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) videoRef.current?.pause();
  }, [prefersReducedMotion]);

  return (
    <section className="relative overflow-hidden bg-background px-3 pb-5 pt-12 sm:px-5 sm:pt-14 lg:px-8 lg:pb-8 mt-0">
      <div className="grid min-h-[min(760px,calc(100svh-7rem))] overflow-hidden bg-navy lg:grid-cols-[1.08fr_0.92fr]">
        <div className="hero-grid-panel relative flex min-h-[530px] flex-col justify-between overflow-hidden px-6 pb-8 pt-7 sm:px-10 sm:pb-10 sm:pt-9 lg:min-h-[680px] lg:px-12 lg:pb-12">
          <div className="relative z-10 flex items-center gap-3 text-white">
            <LogoMark variant="light" className="h-10 w-10" />
            <div className="leading-tight">
              <p className="font-display text-lg font-bold tracking-tight">
                Kiru<span className="text-gold">.</span>tech
              </p>
              <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-white/65">
                Software Product engineering
              </p>
            </div>
          </div>

          <div className="hero-grid-copy relative z-10 mt-20 max-w-3xl">
            <p className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-white/75 sm:text-sm">
              <Blocks className="h-4 w-4 text-gold" strokeWidth={2.5} />
              Built for what comes next
            </p>
            <h1 className="font-display text-[clamp(3.4rem,9vw,8.5rem)] font-bold uppercase leading-[0.82] tracking-[-0.075em] text-white">
              Build
              <br />
              What&apos;s
              <br />
              Next<span className="text-gold">.</span>
            </h1>
          </div>

          <div className="relative z-10 mt-10 flex flex-wrap items-end justify-between gap-5 border-t border-white/35 pt-4 text-xs font-semibold uppercase tracking-[0.16em] text-white/75">
            <span>Ideas into enduring products</span>
            <ArrowDownRight className="h-6 w-6 text-gold" />
          </div>

          <div className="hero-grid-lines pointer-events-none absolute inset-0" aria-hidden="true">
            <span className="hero-grid-line hero-grid-line-x hero-grid-line-one" />
            <span className="hero-grid-line hero-grid-line-x hero-grid-line-two" />
            <span className="hero-grid-line hero-grid-line-y hero-grid-line-three" />
            <span className="hero-grid-line hero-grid-line-y hero-grid-line-four" />
            <span className="hero-grid-node hero-grid-node-one" />
            <span className="hero-grid-node hero-grid-node-two" />
            <span className="hero-grid-node hero-grid-node-three" />
            <span className="hero-grid-node hero-grid-node-four" />
          </div>
        </div>

        <div className="relative m-2 flex min-h-[510px] flex-col justify-between overflow-hidden bg-black px-6 py-6 text-background sm:m-4 sm:px-9 sm:py-8 lg:m-6 lg:min-h-0 lg:px-10 lg:py-9">
          <video
            ref={videoRef}
            className="absolute inset-0 h-full w-full object-cover"
            src={heroVideo}
            autoPlay={!prefersReducedMotion}
            muted
            loop
            playsInline
            preload="metadata"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-slate-900/35"
            aria-hidden="true"
          />
          <div className="relative z-10 flex items-center justify-end gap-2">
            <Link
              to="/auth"
              className="inline-flex h-9 items-center gap-2 border border-white/25 px-4 text-xs font-semibold text-white transition-colors hover:border-white hover:bg-white hover:text-black"
            >
              <LogIn className="h-3.5 w-3.5" /> Log in
            </Link>
            <Link
              to="/auth?mode=signup"
              className="inline-flex h-9 items-center border border-gold bg-gold px-4 text-xs font-bold text-black transition-colors hover:bg-gold-soft"
            >
              Sign up
            </Link>
          </div>

          <div className="relative z-10 max-w-lg py-12 lg:py-0">
            <p className="mb-5 text-xs font-bold uppercase tracking-[0.24em] text-gold">
              Kiru Tech / Product studio
            </p>
            <h2 className="font-display text-4xl font-semibold leading-[1.08] tracking-[-0.045em] text-white sm:text-5xl lg:text-6xl">
              We build software
              <br className="hidden sm:block" /> that scales<span className="text-gold">.</span>
            </h2>
            <p className="mt-6 max-w-md text-base leading-relaxed text-white/65 sm:text-lg">
              From first idea to trusted product — we design, develop, and launch the systems your
              next stage depends on.
            </p>
          </div>

          <div className="relative z-10 flex flex-wrap items-center gap-5 border-t border-white/20 pt-5">
            <MagneticButton href="#contact">
              Start your project <ArrowRight className="h-4 w-4" />
            </MagneticButton>
            <a
              href="#work"
              className="group inline-flex items-center gap-2 py-3 text-sm font-semibold text-white/80 transition-colors hover:text-gold"
            >
              View our work{' '}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
