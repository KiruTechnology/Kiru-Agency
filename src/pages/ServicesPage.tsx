import { useEffect } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { MagneticButton } from "@/components/site/MagneticButton";
import { PublicPage } from "@/components/site/PublicPage";
import { services, technologyStack } from "@/data/services";
import { setPageMetadata } from "@/lib/metadata";

const ServicesPage = () => {
  useEffect(() => {
    setPageMetadata({
      title: "Product Design & Software Development Services — Kiru Tech",
      description: "Explore Kiru Tech services: product strategy, UX design, web and mobile applications, backend APIs, and scalable software architecture.",
    });
  }, []);

  return (
    <PublicPage>
      <section aria-labelledby="services-page-title" className="px-3 pb-10 pt-5 sm:px-5 lg:px-8">
        <div className="grid overflow-hidden bg-navy text-white lg:grid-cols-[1.1fr_0.9fr]">
          <div className="page-hero-grid flex min-h-[350px] flex-col justify-between p-7 sm:p-10 lg:p-14">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-white/75">What we build / Services</p>
            <h1 id="services-page-title" className="max-w-3xl font-display text-5xl font-bold uppercase leading-[0.9] tracking-[-0.06em] sm:text-6xl lg:text-7xl">
              From first
              <br />sketch to
              <br /><span className="text-gold">real product.</span>
            </h1>
          </div>
          <div className="flex flex-col justify-between bg-black p-7 sm:p-10 lg:p-12">
            <span className="text-xs font-bold uppercase tracking-[0.22em] text-gold">Product engineering partner</span>
            <p className="my-10 max-w-lg text-lg leading-relaxed text-white/70 sm:text-xl">
              Design, engineering, and product thinking in one team — working with you from the first decision through launch and beyond.
            </p>
            <div className="flex flex-wrap gap-3">
              <MagneticButton href="/#contact">Book a discovery call <ArrowRight className="h-4 w-4" /></MagneticButton>
              <Link to="/work" className="inline-flex min-h-12 items-center border border-white/25 px-5 text-sm font-semibold text-white hover:bg-white hover:text-black">
                See our work <ArrowUpRight className="ml-2 h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="capabilities-title" className="py-16 md:py-24">
        <div className="container-kiru">
          <header className="mb-10 max-w-2xl md:mb-14">
            <span className="eyebrow">Capabilities</span>
            <h2 id="capabilities-title" className="mt-5 font-display text-4xl font-bold text-navy md:text-5xl">The pieces to build well.</h2>
            <p className="mt-4 leading-relaxed text-foreground/65">
              Bring us a specific challenge or work with us across the full product lifecycle.
            </p>
          </header>

          <div className="divide-y divide-border border-y border-border">
            {services.map((service, index) => (
              <article key={service.title} className="grid gap-5 py-7 md:grid-cols-[72px_1fr_1fr] md:items-start md:gap-8 md:py-9">
                <div className="flex items-center gap-4 md:block">
                  <span className="font-mono text-xs font-bold tracking-widest text-gold-deep">{String(index + 1).padStart(2, "0")}</span>
                  <span className="grid h-11 w-11 place-items-center bg-navy text-gold md:mt-4">
                    <service.icon className="h-5 w-5" strokeWidth={2.5} />
                  </span>
                </div>
                <div>
                  <h3 className="font-display text-2xl font-bold text-foreground">{service.title}</h3>
                  <p className="mt-3 max-w-xl text-sm leading-relaxed text-foreground/65">{service.description}</p>
                </div>
                <ul className="flex flex-wrap gap-2 md:justify-end">
                  {service.deliverables.map((item) => (
                    <li key={item} className="border border-border bg-card px-3 py-2 text-xs font-medium text-foreground/70">{item}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="technology-title" className="bg-card py-16 md:py-24">
        <div className="container-kiru grid gap-10 md:grid-cols-[0.8fr_1.2fr] md:items-center">
          <div>
            <span className="eyebrow">Technology</span>
            <h2 id="technology-title" className="mt-5 font-display text-4xl font-bold text-navy md:text-5xl">Tools chosen for the job.</h2>
          </div>
          <div className="flex flex-wrap gap-3">
            {technologyStack.map((item) => (
              <span key={item} className="border border-border bg-background px-4 py-3 text-sm font-semibold text-foreground">{item}</span>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="container-kiru">
          <div className="flex flex-col gap-6 bg-navy p-7 text-white sm:flex-row sm:items-center sm:justify-between sm:p-10">
            <div>
              <h2 className="font-display text-3xl font-bold sm:text-4xl">Have a product in mind?</h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/65">Tell us what you are trying to build. We’ll help you find a practical next step.</p>
            </div>
            <MagneticButton href="/#contact">Start a conversation <ArrowRight className="h-4 w-4" /></MagneticButton>
          </div>
        </div>
      </section>
    </PublicPage>
  );
};

export default ServicesPage;
