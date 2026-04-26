import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    q: "How long does a typical project take?",
    a: "Most MVPs ship in 4–8 weeks. Larger products run as multi-month engagements with weekly releases so you see progress continuously.",
  },
  {
    q: "How much does it cost?",
    a: "MVPs start around $8k. Ongoing product engagements typically run $20k–$40k/month depending on team size. We'll scope precisely after discovery.",
  },
  {
    q: "Do you offer post-launch support?",
    a: "Yes — we offer maintenance, on-call, and continuous improvement plans. Many of our clients stay with us for years after the initial launch.",
  },
  {
    q: "Can you scale with us as we grow?",
    a: "Absolutely. We routinely flex team size, add specialists (DevOps, ML, mobile), and hand off cleanly to in-house teams when the time is right.",
  },
];

export const FAQ = () => {
  return (
    <section id="faq" className="py-24 md:py-32">
      <div className="container-kiru grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <span className="eyebrow">FAQ</span>
          <h2 className="mt-5 font-display text-4xl font-semibold text-navy md:text-5xl">
            Questions, answered.
          </h2>
          <p className="mt-4 text-navy/65">
            Don't see yours?{" "}
            <a href="#contact" className="font-medium text-navy link-underline">
              Just ask
            </a>
            .
          </p>
        </div>

        <div className="lg:col-span-8">
          <Accordion type="single" collapsible className="space-y-3">
            {faqs.map((f, i) => (
              <AccordionItem
                key={i}
                value={`item-${i}`}
                className="rounded-xl border border-border bg-card px-6 shadow-soft data-[state=open]:border-gold/40"
              >
                <AccordionTrigger className="py-5 text-left text-base font-semibold text-navy hover:no-underline">
                  {f.q}
                </AccordionTrigger>
                <AccordionContent className="text-navy/70 leading-relaxed">
                  {f.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
};
