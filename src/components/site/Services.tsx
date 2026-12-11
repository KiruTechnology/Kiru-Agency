import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { services } from "@/data/services";

export const Services = () => {
  return (
    <section id="services" aria-labelledby="services-title" className="bg-secondary/60 py-24 md:py-32">
      <div className="container-kiru">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
          <div className="max-w-xl">
            <span className="eyebrow">What we do</span>
            <h2 id="services-title" className="mt-5 font-display text-4xl font-semibold text-navy md:text-5xl">
              Services Offered
            </h2>
            <p className="mt-4 text-navy/65">
              Full-stack product engineering — from the first wireframe to the
              hundredth deploy.
            </p>
          </div>
          <Button variant="outlineNavy" asChild>
            <Link to="/services">
              Explore Services <ArrowUpRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div className="mt-14 grid gap-px overflow-hidden rounded-2xl bg-border md:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <a
              key={s.title}
              href="#contact"
              aria-label={`${s.homeTitle}: ${s.desc}`}
              className="group relative bg-card p-8 transition-colors duration-300 hover:bg-navy"
            >
              <div className="mb-6 grid h-12 w-12 place-items-center rounded-lg bg-navy/5 text-navy transition-all duration-300 group-hover:bg-gold/20 group-hover:text-gold">
                <s.icon className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-semibold text-navy transition-colors group-hover:text-white">
                {s.homeTitle}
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
