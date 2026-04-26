import { Zap, Brain, ShieldCheck, Palette, MessageCircle, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const features = [
  { icon: Zap, title: "Fast Iteration Cycles", desc: "Weekly releases. Quick feedback loops. Momentum that compounds." },
  { icon: Brain, title: "Product-First Thinking", desc: "We obsess over outcomes, not deliverables. Every line of code earns its place." },
  { icon: ShieldCheck, title: "Secure & Scalable Systems", desc: "Battle-tested architectures designed to grow from MVP to millions." },
  { icon: Palette, title: "Clean UI/UX Design", desc: "Interfaces that feel inevitable. Beautifully crafted, accessible by default." },
  { icon: MessageCircle, title: "Transparent Communication", desc: "Real updates. Real timelines. Slack, demos, and Loom — never radio silence." },
];

export const Features = () => {
  return (
    <section id="why" className="py-24 md:py-32">
      <div className="container-kiru">
        <div className="mx-auto max-w-2xl text-center">
          <span className="eyebrow">Why choose us</span>
          <h2 className="mt-5 font-display text-4xl font-semibold text-navy md:text-5xl">
            Engineered with discipline.
            <br />
            <span className="text-navy/50">Delivered with care.</span>
          </h2>
        </div>

        <div className="mt-16 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div
              key={f.title}
              className="group relative overflow-hidden rounded-2xl border border-border bg-card p-7 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-gold/40 hover:shadow-elegant"
            >
              <div
                aria-hidden
                className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-gold/0 blur-2xl transition-all duration-500 group-hover:bg-gold/20"
              />
              <div className="relative mb-5 grid h-12 w-12 place-items-center rounded-xl bg-navy text-gold transition-transform duration-300 group-hover:scale-110">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="relative text-lg font-semibold text-navy">{f.title}</h3>
              <p className="relative mt-2 text-sm leading-relaxed text-navy/60">
                {f.desc}
              </p>
            </div>
          ))}

          {/* CTA card */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-navy p-7 text-white shadow-elegant">
            <div
              aria-hidden
              className="absolute -bottom-10 -right-10 h-40 w-40 rounded-full bg-gold/30 blur-3xl"
            />
            <h3 className="font-display text-2xl font-semibold leading-snug">
              Ready to build something exceptional?
            </h3>
            <p className="mt-2 text-sm text-white/70">
              Let's turn your vision into a product users love.
            </p>
            <Button variant="gold" className="mt-6" asChild>
              <a href="#contact">
                Let's Build Yours <ArrowRight className="h-4 w-4" />
              </a>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};
