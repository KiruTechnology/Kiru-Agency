import { useEffect } from "react";
import { FileText } from "lucide-react";
import { termsSections } from "@/data/legal";
import { PublicPage } from "@/components/site/PublicPage";
import { setPageMetadata } from "@/lib/metadata";
import { useActiveSection } from "@/hooks/useActiveSection";

const sectionIds = termsSections.map((_, index) => `terms-${index}`);

const TermsPage = () => {
  const activeSection = useActiveSection(sectionIds);

  useEffect(() => {
    setPageMetadata({
      title: "Terms of Service — Kiru Tech",
      description: "Review the terms that apply when you access and use the Kiru Tech website.",
    });
  }, []);

  return (
    <PublicPage>
      <section className="px-3 pb-10 pt-5 sm:px-5 lg:px-8">
        <div className="flex flex-col gap-7 bg-navy p-7 text-white sm:flex-row sm:items-end sm:justify-between sm:p-10 lg:p-12">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-gold"><FileText className="h-4 w-4" /> The details</span>
            <h1 className="mt-5 font-display text-4xl font-bold sm:text-5xl">Terms of service</h1>
            <p className="mt-3 text-sm text-white/65">Last updated: May 2026</p>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-white/70">The terms that apply when you access and use the Kiru Tech website.</p>
        </div>
      </section>

      <section className="pb-20 pt-6 md:pb-28">
        <div className="container-kiru grid gap-10 lg:grid-cols-[220px_minmax(0,780px)] lg:justify-between">
          <aside className="h-fit border-l-2 border-gold pl-4 lg:sticky lg:top-24">
            <p className="text-xs font-bold uppercase tracking-widest text-navy">On this page</p>
            <nav aria-label="Terms of service sections" className="mt-4 flex flex-wrap gap-x-4 gap-y-2 lg:flex-col">
              {termsSections.map((section, index) => (
                <a
                  key={section.title}
                  href={`#terms-${index}`}
                  className={`legal-toc-link text-xs text-foreground/60 hover:text-navy ${activeSection === `terms-${index}` ? "is-active" : ""}`}
                  aria-current={activeSection === `terms-${index}` ? "location" : undefined}
                >
                  {section.title}
                </a>
              ))}
            </nav>
          </aside>
          <div className="divide-y divide-border border-y border-border">
            {termsSections.map((section, index) => (
              <article id={`terms-${index}`} key={section.title} className="scroll-mt-24 py-7 sm:py-9">
                <span className="font-mono text-xs font-bold tracking-widest text-gold-deep">{String(index + 1).padStart(2, "0")}</span>
                <h2 className="mt-2 font-display text-2xl font-bold text-navy">{section.title}</h2>
                <p className="mt-3 text-sm leading-7 text-foreground/70">{section.content}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </PublicPage>
  );
};

export default TermsPage;
