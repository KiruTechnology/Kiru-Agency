import { useEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { MagneticButton } from '@/components/site/MagneticButton';
import { processSteps } from '@/data/process';

export const Process = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const updateProgress = () => {
      if (!sectionRef.current || !fillRef.current) return;
      const bounds = sectionRef.current.getBoundingClientRect();
      const progress = Math.min(
        100,
        Math.max(
          0,
          ((window.innerHeight * 0.4 - bounds.top) / sectionRef.current.offsetHeight) * 130,
        ),
      );
      fillRef.current.style.height = `${progress}%`;
    };

    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
    return () => window.removeEventListener('scroll', updateProgress);
  }, []);

  useEffect(() => {
    const steps = timelineRef.current?.querySelectorAll('.process-step');
    if (!steps?.length) return;
    if (!('IntersectionObserver' in window)) {
      steps.forEach((step) => step.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -24px 0px' },
    );
    steps.forEach((step) => observer.observe(step));
    return () => observer.disconnect();
  }, []);

  return (
    <section id="process" ref={sectionRef} className="scroll-mt-20 bg-card py-24 md:py-32">
      <div className="container-kiru">
        <header className="mx-auto mb-16 max-w-2xl text-center md:mb-20">
          <span className="eyebrow">How we work</span>
          <h2 className="mt-5 font-display text-4xl font-bold text-navy md:text-6xl">
            Six steps from
            <br /> idea to launch
          </h2>
          <p className="mt-4 text-base text-foreground/65">
            A clear, repeatable process that keeps you in the loop at every stage.
          </p>
        </header>

        <div ref={timelineRef} className="process-timeline relative mx-auto max-w-4xl">
          <div
            className="process-spine absolute bottom-0 left-1/2 top-0 w-px -translate-x-1/2 bg-border"
            aria-hidden="true"
          >
            <div
              ref={fillRef}
              className="process-spine-fill absolute left-0 right-0 top-0 bg-gold"
            />
          </div>

          {processSteps.map((step, index) => {
            const left = index % 2 === 0;
            return (
              <article
                key={step.title}
                className={`process-step process-step-${left ? 'left' : 'right'} relative mb-12 grid grid-cols-[1fr_48px_1fr] items-start gap-0 last:mb-0 md:mb-14`}
              >
                <div
                  className={`process-copy row-start-1 ${left ? 'col-start-1 pr-5 text-right sm:pr-8' : 'col-start-3 pl-5 text-left sm:pl-8'}`}
                >
                  <div
                    className={`process-icon-row mb-3 flex flex-col ${left ? 'items-end' : 'items-start'}`}
                  >
                    <span className="font-mono text-xs font-semibold tracking-[0.18em] text-foreground/45">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="mt-2 grid h-11 w-11 place-items-center bg-navy text-gold">
                      <step.icon className="h-5 w-5" strokeWidth={2.5} />
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-foreground sm:text-2xl">
                    {step.title}
                  </h3>
                  <p
                    className={`mt-2 max-w-sm text-sm leading-relaxed text-foreground/65 ${left ? 'ml-auto' : ''}`}
                  >
                    {step.desc}
                  </p>
                </div>
                <div
                  className="process-node col-start-2 z-10 flex justify-center pt-2"
                  aria-hidden="true"
                >
                  <span className="h-4 w-4 border-[3px] border-gold bg-background outline outline-4 outline-card" />
                </div>
                {left && <div className="col-start-3" aria-hidden="true" />}
                {!left && <div className="col-start-1 row-start-1" aria-hidden="true" />}
              </article>
            );
          })}
        </div>

        <div className="mt-14 flex justify-center">
          <MagneticButton href="#contact">
            Start your project <ArrowRight className="h-4 w-4" />
          </MagneticButton>
        </div>
      </div>
    </section>
  );
};
