import { Search, ClipboardList, Paintbrush, Code2, Bug, Rocket, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const steps = [
  { icon: Search, title: "Discovery", desc: "Goals, users, constraints, success metrics." },
  { icon: ClipboardList, title: "Planning", desc: "Roadmap, architecture, scope, timelines." },
  { icon: Paintbrush, title: "Design", desc: "UX flows, prototypes, polished UI." },
  { icon: Code2, title: "Development", desc: "Iterative builds with weekly demos." },
  { icon: Bug, title: "Testing", desc: "QA, performance, security hardening." },
  { icon: Rocket, title: "Launch", desc: "Deploy, monitor, iterate." },
];

export const Process = () => {
  return (
    <section id="process" className="py-24 md:py-32">
      <div className="container-kiru">
        <div className="mx-auto max-w-2xl text-center">
          <span className="eyebrow">How we work</span>
          <h2 className="mt-5 font-display text-4xl font-semibold text-navy md:text-5xl">
            Our Process
          </h2>
          <p className="mt-4 text-navy/65">
            A clear, predictable path from a blank page to production.
          </p>
        </div>

        <div className="relative mt-16">
          {/* connecting line - desktop */}
          <div
            aria-hidden
            className="absolute left-0 right-0 top-7 hidden h-px bg-gradient-to-r from-transparent via-gold/40 to-transparent lg:block"
          />

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-6">
            {steps.map((s, i) => (
              <div key={s.title} className="relative text-center">
                <div className="relative z-10 mx-auto grid h-14 w-14 place-items-center rounded-full bg-gradient-navy text-gold shadow-elegant ring-4 ring-background transition-transform duration-300 hover:scale-110">
                  <s.icon className="h-5 w-5" />
                </div>
                <div className="mt-2 font-display text-xs font-semibold uppercase tracking-widest text-gold-deep">
                  Step {String(i + 1).padStart(2, "0")}
                </div>
                <h3 className="mt-2 text-base font-semibold text-navy">{s.title}</h3>
                <p className="mt-1 text-sm text-navy/60">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 flex justify-center">
          <Button variant="hero" size="lg" asChild>
            <a href="#contact">
              Start Your Project <ArrowRight className="h-4 w-4" />
            </a>
          </Button>
        </div>
      </div>
    </section>
  );
};
