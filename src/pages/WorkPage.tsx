import { useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, Layers3 } from "lucide-react";
import { Link } from "react-router-dom";
import { MagneticButton } from "@/components/site/MagneticButton";
import { PublicPage } from "@/components/site/PublicPage";
import { featuredProjects } from "@/data/projects";
import { setPageMetadata } from "@/lib/metadata";
import { TiltCard } from "@/components/site/TiltCard";

type Category = "All" | (typeof featuredProjects)[number]["tag"];
const filters: Category[] = ["All", "FinTech", "SaaS", "Marketplace"];

const WorkPage = () => {
  const [activeFilter, setActiveFilter] = useState<Category>("All");
  const projects = activeFilter === "All"
    ? featuredProjects
    : featuredProjects.filter((project) => project.tag === activeFilter);

  useEffect(() => {
    setPageMetadata({
      title: "Selected Software Projects & Case Studies — Kiru Tech",
      description: "Explore Kiru Tech sample software case studies across fintech, SaaS, and marketplaces, with project challenges, approaches, and outcomes.",
    });
  }, []);

  return (
    <PublicPage>
      <section aria-labelledby="work-page-title" className="px-3 pb-10 pt-5 sm:px-5 lg:px-8">
        <div className="grid overflow-hidden bg-navy text-white lg:grid-cols-[1.1fr_0.9fr]">
          <div className="page-hero-grid flex min-h-[350px] flex-col justify-between p-7 sm:p-10 lg:p-14">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-white/75">Selected work / Case studies</p>
            <h1 id="work-page-title" className="max-w-3xl font-display text-5xl font-bold uppercase leading-[0.9] tracking-[-0.06em] sm:text-6xl lg:text-7xl">
              Useful ideas.
              <br />Built to
              <br /><span className="text-gold">go further.</span>
            </h1>
          </div>
          <div className="flex flex-col justify-between bg-black p-7 sm:p-10 lg:p-12">
            <span className="text-xs font-bold uppercase tracking-[0.22em] text-gold">A selection of our work</span>
            <p className="my-10 max-w-lg text-lg leading-relaxed text-white/70 sm:text-xl">
              Product challenges are different. Our work starts with understanding the problem, then building the right solution around it.
            </p>
            <Link to="/services" className="inline-flex items-center gap-2 text-sm font-bold text-white hover:text-gold">
              Explore our services <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="portfolio-title" className="py-12 md:py-16">
        <div className="container-kiru">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
            <div>
              <span className="eyebrow">Portfolio</span>
              <h2 id="portfolio-title" className="mt-4 font-display text-3xl font-bold text-navy sm:text-4xl">Products we’ve helped move forward.</h2>
              <p className="mt-2 text-sm text-foreground/60">Sample case studies shown for demonstration; replace with approved client work before publishing.</p>
            </div>
            <span role="status" aria-live="polite" className="text-xs font-semibold uppercase tracking-widest text-foreground/70">{projects.length} projects shown</span>
          </div>

          <div className="sticky top-16 z-20 mb-8 flex flex-wrap gap-2 border-y border-border bg-background/95 py-3 backdrop-blur">
            {filters.map((filter) => {
              const count = filter === "All"
                ? featuredProjects.length
                : featuredProjects.filter((project) => project.tag === filter).length;
              return (
                <button
                  type="button"
                  key={filter}
                  onClick={() => setActiveFilter(filter)}
                  aria-pressed={activeFilter === filter}
                  className={`inline-flex items-center gap-2 border px-3 py-2 text-xs font-semibold transition-colors ${activeFilter === filter ? "border-navy bg-navy text-white" : "border-border bg-card text-foreground/70 hover:border-navy hover:text-navy"}`}
                >
                  {filter}<span className={activeFilter === filter ? "text-gold" : "text-foreground/45"}>{count}</span>
                </button>
              );
            })}
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            {projects.map((project, index) => (
              <TiltCard as="article" key={project.title} className="group border border-border bg-card transition-colors hover:border-navy/40">
                <div className={`relative flex min-h-48 items-end overflow-hidden bg-gradient-to-br ${project.color} p-6 sm:min-h-56 sm:p-8`}>
                  <div className="work-art-grid absolute inset-0 opacity-30" aria-hidden="true" />
                  <div className="relative flex w-full items-end justify-between gap-4">
                    <div>
                      <span className="mb-3 inline-flex items-center gap-2 bg-black/25 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-white">
                        <Layers3 className="h-3.5 w-3.5" /> Case study {String(index + 1).padStart(2, "0")}
                      </span>
                      <h3 className="font-display text-2xl font-bold text-white sm:text-3xl">{project.title}</h3>
                    </div>
                    <span className="grid h-10 w-10 shrink-0 place-items-center border border-white/40 text-white transition-colors group-hover:border-gold group-hover:bg-gold group-hover:text-black">
                      <ArrowUpRight className="h-5 w-5" />
                    </span>
                  </div>
                </div>
                <div className="p-6 sm:p-8">
                  <span className="inline-flex border border-gold/40 bg-gold/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-gold-deep">{project.tag}</span>
                  <p className="mt-4 text-sm leading-relaxed text-foreground/65">{project.problem}</p>
                  <dl className="mt-6 grid gap-5 border-t border-border pt-5 sm:grid-cols-2">
                    <div>
                      <dt className="text-[10px] font-bold uppercase tracking-widest text-foreground/45">Approach</dt>
                      <dd className="mt-2 text-sm font-medium leading-relaxed text-foreground">{project.solution}</dd>
                    </div>
                    <div>
                      <dt className="text-[10px] font-bold uppercase tracking-widest text-gold-deep">Outcome</dt>
                      <dd className="mt-2 text-sm font-semibold leading-relaxed text-foreground">{project.outcome}</dd>
                    </div>
                  </dl>
                </div>
              </TiltCard>
            ))}
          </div>

          <div className="mt-12 flex flex-col gap-5 border-t border-border pt-8 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold text-navy">Have a challenge like these?</h2>
              <p className="mt-2 text-sm text-foreground/60">Let’s work out what a thoughtful solution could look like.</p>
            </div>
            <MagneticButton href="/#contact">Start a conversation <ArrowRight className="h-4 w-4" /></MagneticButton>
          </div>
        </div>
      </section>
    </PublicPage>
  );
};

export default WorkPage;
