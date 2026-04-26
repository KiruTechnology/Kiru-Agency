import { Quote, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const testimonials = [
  {
    quote:
      "Kiru Tech shipped our MVP in six weeks and it just worked. Their product instincts saved us from building the wrong thing twice.",
    name: "Amelia Chen",
    role: "Founder, Northlake",
  },
  {
    quote:
      "The most thoughtful engineering partner we've worked with. Architecture decisions today still hold up two years later at 50x the load.",
    name: "Marcus Reid",
    role: "CTO, Lendly",
  },
  {
    quote:
      "They communicate like an in-house team and execute like a senior agency. Genuinely rare combination.",
    name: "Priya Anand",
    role: "Head of Product, Atlas",
  },
];

export const Testimonials = () => {
  return (
    <section id="stories" className="py-24 md:py-32">
      <div className="container-kiru">
        <div className="mx-auto max-w-2xl text-center">
          <span className="eyebrow">Stories</span>
          <h2 className="mt-5 font-display text-4xl font-semibold text-navy md:text-5xl">
            What founders say
          </h2>
        </div>

        <div className="mt-16 grid gap-6 md:grid-cols-3">
          {testimonials.map((t) => (
            <figure
              key={t.name}
              className="relative rounded-2xl border border-border bg-card p-8 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-elegant"
            >
              <Quote className="h-8 w-8 text-gold/60" />
              <blockquote className="mt-5 text-base leading-relaxed text-navy/85">
                "{t.quote}"
              </blockquote>
              <figcaption className="mt-7 flex items-center gap-3 border-t border-border pt-5">
                <div className="grid h-10 w-10 place-items-center rounded-full bg-gradient-navy font-display text-sm font-semibold text-gold">
                  {t.name.split(" ").map((n) => n[0]).join("")}
                </div>
                <div>
                  <div className="text-sm font-semibold text-navy">{t.name}</div>
                  <div className="text-xs text-navy/55">{t.role}</div>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>

        <div className="mt-14 flex justify-center">
          <Button variant="hero" size="lg" asChild>
            <a href="#contact">
              Work With Us <ArrowRight className="h-4 w-4" />
            </a>
          </Button>
        </div>
      </div>
    </section>
  );
};
