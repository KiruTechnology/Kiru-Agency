import { Globe, Smartphone, Paintbrush, Server, Rocket, Network, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const services = [
  { icon: Globe, title: "Web Application Development", desc: "Production-grade web apps with modern stacks and clean architecture." },
  { icon: Smartphone, title: "Mobile App Development", desc: "Native-feeling iOS & Android experiences from a single codebase." },
  { icon: Paintbrush, title: "UI/UX Design", desc: "Research-driven interfaces that turn intent into intuitive flows." },
  { icon: Server, title: "Backend & APIs", desc: "Reliable APIs, data models, and infrastructure that scale predictably." },
  { icon: Rocket, title: "MVP Development", desc: "Ship a focused, fundable v1 in weeks — not quarters." },
  { icon: Network, title: "System Architecture", desc: "Designs that hold up under load, audits, and team growth." },
];

export const Services = () => {
  return (
    <section id="services" className="bg-secondary/60 py-24 md:py-32">
      <div className="container-kiru">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
          <div className="max-w-xl">
            <span className="eyebrow">What we do</span>
            <h2 className="mt-5 font-display text-4xl font-semibold text-navy md:text-5xl">
              Services Offered
            </h2>
            <p className="mt-4 text-navy/65">
              Full-stack product engineering — from the first wireframe to the
              hundredth deploy.
            </p>
          </div>
          <Button variant="outlineNavy" asChild>
            <a href="#contact">
              Explore Services <ArrowUpRight className="h-4 w-4" />
            </a>
          </Button>
        </div>

        <div className="mt-14 grid gap-px overflow-hidden rounded-2xl bg-border md:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <a
              key={s.title}
              href="#contact"
              className="group relative bg-card p-8 transition-colors duration-300 hover:bg-navy"
            >
              <div className="mb-6 grid h-12 w-12 place-items-center rounded-lg bg-navy/5 text-navy transition-all duration-300 group-hover:bg-gold/20 group-hover:text-gold">
                <s.icon className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-semibold text-navy transition-colors group-hover:text-white">
                {s.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-navy/60 transition-colors group-hover:text-white/70">
                {s.desc}
              </p>
              <ArrowUpRight className="absolute right-6 top-6 h-5 w-5 text-navy/30 transition-all duration-300 group-hover:right-5 group-hover:top-5 group-hover:text-gold" />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};
