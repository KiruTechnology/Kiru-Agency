import { Check, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const tiers = [
  {
    name: "Starter",
    price: "$8k",
    period: "MVP",
    desc: "For founders validating a focused v1.",
    features: ["Discovery & scope", "Core feature set", "Polished UI", "4–6 week delivery", "Launch support"],
    highlight: false,
  },
  {
    name: "Growth",
    price: "$24k",
    period: "/ engagement",
    desc: "For teams scaling a live product.",
    features: ["Everything in Starter", "Dedicated team", "Weekly releases", "Architecture review", "Performance & QA", "Slack + Loom updates"],
    highlight: true,
  },
  {
    name: "Custom",
    price: "Let's talk",
    period: "",
    desc: "For complex systems and long-term partnerships.",
    features: ["Tailored team composition", "Multi-quarter roadmap", "On-call support", "Security & compliance", "Custom SLAs"],
    highlight: false,
  },
];

export const Pricing = () => {
  return (
    <section id="pricing" className="bg-secondary/60 py-24 md:py-32">
      <div className="container-kiru">
        <div className="mx-auto max-w-2xl text-center">
          <span className="eyebrow">Pricing</span>
          <h2 className="mt-5 font-display text-4xl font-semibold text-navy md:text-5xl">
            Simple, transparent engagements
          </h2>
          <p className="mt-4 text-navy/65">
            Pick a starting point. We'll tailor the rest to your goals.
          </p>
        </div>

        <div className="mt-16 grid gap-6 lg:grid-cols-3">
          {tiers.map((t) => (
            <div
              key={t.name}
              className={`relative flex flex-col rounded-2xl p-8 transition-all duration-300 ${
                t.highlight
                  ? "bg-gradient-navy text-white shadow-elegant lg:-translate-y-4 lg:scale-[1.02]"
                  : "border border-border bg-card text-navy shadow-card hover:-translate-y-1 hover:shadow-elegant"
              }`}
            >
              {t.highlight && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-gold px-4 py-1 text-xs font-semibold uppercase tracking-wider text-navy-deep shadow-gold">
                  Most popular
                </span>
              )}

              <div className={t.highlight ? "text-gold" : "text-gold-deep"}>
                <span className="text-xs font-semibold uppercase tracking-widest">
                  {t.name}
                </span>
              </div>

              <div className="mt-3 flex items-baseline gap-2">
                <span className="font-display text-5xl font-semibold">{t.price}</span>
                {t.period && (
                  <span className={`text-sm ${t.highlight ? "text-white/60" : "text-navy/55"}`}>
                    {t.period}
                  </span>
                )}
              </div>

              <p className={`mt-3 text-sm ${t.highlight ? "text-white/70" : "text-navy/60"}`}>
                {t.desc}
              </p>

              <ul className="mt-7 space-y-3 text-sm">
                {t.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5">
                    <Check className={`mt-0.5 h-4 w-4 shrink-0 ${t.highlight ? "text-gold" : "text-gold-deep"}`} />
                    <span className={t.highlight ? "text-white/85" : "text-navy/75"}>{f}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex-1" />
              <Button
                variant={t.highlight ? "gold" : "outlineNavy"}
                className="w-full"
                asChild
              >
                <a href="#contact">
                  Get a Quote <ArrowRight className="h-4 w-4" />
                </a>
              </Button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
