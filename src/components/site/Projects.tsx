import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const projects = [
  {
    tag: "FinTech",
    title: "Lendly — Lending Platform",
    problem: "Manual loan workflows slowed approvals to weeks.",
    solution: "Automated underwriting platform with real-time risk scoring.",
    outcome: "10x faster approvals · $40M originated in year one",
    color: "from-navy-deep to-navy",
  },
  {
    tag: "SaaS",
    title: "Northlake CRM",
    problem: "Sales teams juggled 6 disconnected tools daily.",
    solution: "Unified CRM with custom pipelines and AI summaries.",
    outcome: "3x rep productivity · 98% adoption in 60 days",
    color: "from-gold-deep to-gold",
  },
  {
    tag: "Marketplace",
    title: "Atlas Studios",
    problem: "Booking creators required 50+ emails per project.",
    solution: "Two-sided marketplace with built-in escrow and chat.",
    outcome: "12k+ creators onboarded · 4.9★ avg rating",
    color: "from-navy-soft to-navy-deep",
  },
];

export const Projects = () => {
  return (
    <section id="work" className="bg-navy-deep py-24 text-white md:py-32">
      <div className="container-kiru">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
          <div className="max-w-xl">
            <span className="eyebrow !text-gold">Proof of work</span>
            <h2 className="mt-5 font-display text-4xl font-semibold md:text-5xl">
              Real products. Real outcomes.
            </h2>
          </div>
          <Button variant="gold" asChild>
            <a href="#contact">
              View All Projects <ArrowUpRight className="h-4 w-4" />
            </a>
          </Button>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => (
            <article
              key={p.title}
              className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-7 transition-all duration-500 hover:-translate-y-1 hover:border-gold/40 hover:bg-white/[0.06]"
            >
              <div
                aria-hidden
                className={`absolute -right-16 -top-16 h-44 w-44 rounded-full bg-gradient-to-br ${p.color} opacity-30 blur-3xl transition-opacity duration-500 group-hover:opacity-60`}
              />
              <div className="relative">
                <span className="inline-flex rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-xs font-medium uppercase tracking-wider text-gold">
                  {p.tag}
                </span>
                <h3 className="mt-5 font-display text-2xl font-semibold">{p.title}</h3>

                <dl className="mt-6 space-y-4 text-sm">
                  <div>
                    <dt className="text-xs uppercase tracking-wider text-white/40">Problem</dt>
                    <dd className="mt-1 text-white/80">{p.problem}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-wider text-white/40">Solution</dt>
                    <dd className="mt-1 text-white/80">{p.solution}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-wider text-gold/80">Outcome</dt>
                    <dd className="mt-1 font-medium text-white">{p.outcome}</dd>
                  </div>
                </dl>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
