import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { faqs } from "@/data/faqs";

export const FAQ = () => {
  return (
    <section id="faq" aria-labelledby="faq-title" className="py-24 md:py-32">
      <div className="container-kiru grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <span className="eyebrow">FAQ</span>
          <h2 id="faq-title" className="mt-5 font-display text-4xl font-semibold text-navy md:text-5xl">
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
                  {f.question}
                </AccordionTrigger>
                <AccordionContent className="text-navy/70 leading-relaxed">
                  {f.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
};
