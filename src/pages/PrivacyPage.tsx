import { useEffect } from "react";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { privacySections } from "@/data/legal";
import { PublicPage } from "@/components/site/PublicPage";
import { setPageMetadata } from "@/lib/metadata";
import { useActiveSection } from "@/hooks/useActiveSection";

const sectionIds = privacySections.map((_, index) => `privacy-${index}`);

const PrivacyPage = () => {
  const activeSection = useActiveSection(sectionIds);

  useEffect(() => {
    setPageMetadata({
      title: "Privacy Policy — Kiru Tech",
      description: "Read the Kiru Tech privacy policy to understand how information is collected, used, and protected.",
    });
  }, []);

  return (
    <PublicPage>
      <section className="px-3 pb-10 pt-5 sm:px-5 lg:px-8">
        <div className="flex flex-col gap-7 bg-navy p-7 text-white sm:flex-row sm:items-end sm:justify-between sm:p-10 lg:p-12">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-gold"><ShieldCheck className="h-4 w-4" /> Your privacy</span>
            <h1 className="mt-5 font-display text-4xl font-bold sm:text-5xl">Privacy policy</h1>
            <p className="mt-3 text-sm text-white/65">Last updated: May 2026</p>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-white/70">A clear overview of the information we collect, how we use it, and the choices available to you.</p>
        </div>
      </section>

      <section className="pb-20 pt-6 md:pb-28">
        <div className="container-kiru grid gap-10 lg:grid-cols-[220px_minmax(0,780px)] lg:justify-between">
          <aside className="h-fit border-l-2 border-gold pl-4 lg:sticky lg:top-24">
            <p className="text-xs font-bold uppercase tracking-widest text-navy">On this page</p>
            <nav aria-label="Privacy policy sections" className="mt-4 flex flex-wrap gap-x-4 gap-y-2 lg:flex-col">
              {privacySections.map((section, index) => (
                <a
                  key={section.title}
                  href={`#privacy-${index}`}
                  className={`legal-toc-link text-xs text-foreground/60 hover:text-navy ${activeSection === `privacy-${index}` ? "is-active" : ""}`}
                  aria-current={activeSection === `privacy-${index}` ? "location" : undefined}
                >
                  {section.title}
                </a>
              ))}
            </nav>
          </aside>
          <div className="divide-y divide-border border-y border-border">
            {privacySections.map((section, index) => (
              <article id={`privacy-${index}`} key={section.title} className="scroll-mt-24 py-7 sm:py-9">
                <span className="font-mono text-xs font-bold tracking-widest text-gold-deep">{String(index + 1).padStart(2, "0")}</span>
                <h2 className="mt-2 font-display text-2xl font-bold text-navy">{section.title}</h2>
                <p className="mt-3 text-sm leading-7 text-foreground/70">{section.content}</p>
                {section.subsections?.map((subsection) => (
                  <div key={subsection.title} className="mt-5 border-l-2 border-border pl-4">
                    <h3 className="text-sm font-bold text-foreground">{subsection.title}</h3>
                    <ul className="mt-3 space-y-3">
                      {subsection.items.map((item) => (
                        <li key={item.label} className="text-sm leading-7 text-foreground/70">
                          <strong className="text-navy">{item.label}: </strong>{item.content}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
                {section.title === "Contact Us" && (
                  <a href="mailto:hello@kirutech.io" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-navy hover:text-gold-deep">
                    Email Kiru Tech <ArrowUpRight className="h-4 w-4" />
                  </a>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>
    </PublicPage>
  );
};

export default PrivacyPage;
