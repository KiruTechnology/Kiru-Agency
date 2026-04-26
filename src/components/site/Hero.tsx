import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import heroImg from "@/assets/hero-abstract.jpg";

export const Hero = () => {
  return (
    <section className="relative overflow-hidden bg-gradient-hero pt-28 md:pt-36">
      {/* decorative gold blob */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 right-0 h-[520px] w-[520px] rounded-full opacity-30 blur-3xl"
        style={{ background: "radial-gradient(closest-side, hsl(var(--gold) / 0.5), transparent)" }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-40 -left-20 h-[420px] w-[420px] rounded-full opacity-20 blur-3xl"
        style={{ background: "radial-gradient(closest-side, hsl(var(--navy) / 0.4), transparent)" }}
      />

      <div className="container-kiru grid items-center gap-14 pb-24 lg:grid-cols-12 lg:gap-12 lg:pb-32">
        <div className="lg:col-span-7 animate-fade-in">
          <span className="eyebrow mb-6">
            <Sparkles className="h-3.5 w-3.5" /> Product Engineering Partner
          </span>
          <h1 className="font-display text-5xl font-semibold leading-[1.05] tracking-tight text-navy md:text-6xl lg:text-7xl">
            We Build Software <br className="hidden md:block" />
            <span className="relative inline-block">
              That{" "}
              <span className="bg-gradient-gold bg-clip-text text-transparent">Scales</span>
              <span className="absolute -bottom-2 left-0 h-1 w-full bg-gradient-gold opacity-80" />
            </span>
            .
          </h1>

          <p className="mt-7 max-w-xl text-lg leading-relaxed text-navy/70">
            From idea to product — we design, develop, and launch high-quality
            software built for growth. Engineered with discipline. Delivered
            with care.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Button variant="hero" size="xl" asChild>
              <a href="#contact">
                Start Your Project <ArrowRight className="h-4 w-4" />
              </a>
            </Button>
            <Button variant="outlineNavy" size="xl" asChild>
              <a href="#work">View Our Work</a>
            </Button>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-navy/60">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-gold" />
              Trusted by 10+ teams worldwide
            </div>
            <div className="hidden h-4 w-px bg-border md:block" />
            <div>Avg. project kickoff in &lt; 7 days</div>
          </div>
        </div>

        <div className="relative lg:col-span-5 animate-scale-in">
          <div className="relative">
            <div className="absolute -inset-6 rounded-3xl bg-gradient-gold opacity-10 blur-2xl" />
            <div className="relative overflow-hidden rounded-3xl border border-white/70 shadow-elegant">
              <img
                src={heroImg}
                alt="Abstract network architecture representing scalable software systems"
                width={1280}
                height={1280}
                className="h-full w-full object-cover"
              />
            </div>

            {/* floating glass badge */}
            <div className="glass-card absolute -bottom-6 -left-6 hidden rounded-2xl p-4 sm:flex sm:items-center sm:gap-3 animate-float">
              <div className="grid h-10 w-10 place-items-center rounded-lg bg-gradient-gold text-navy-deep font-bold">
                99%
              </div>
              <div>
                <div className="text-xs uppercase tracking-wider text-navy/60">
                  Client satisfaction
                </div>
                <div className="text-sm font-semibold text-navy">Across all engagements</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
