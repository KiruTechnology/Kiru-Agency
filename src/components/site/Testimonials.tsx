import { ArrowRight, Quote } from "lucide-react";
import { MagneticButton } from "@/components/site/MagneticButton";
import { testimonials } from "@/data/testimonials";

export const Testimonials = () => (
  <section id="stories" aria-labelledby="stories-title" className="overflow-hidden bg-navy-deep py-24 text-background md:py-32">
    <div className="container-kiru">
      <div className="mb-12 flex flex-wrap items-end justify-between gap-6 md:mb-16">
        <div>
          <span className="eyebrow !text-gold">Client stories</span>
          <h2 id="stories-title" className="mt-5 max-w-2xl font-display text-4xl font-bold leading-tight text-background md:text-6xl">
            Good work travels.
            <br />Here&apos;s what clients say.
          </h2>
        </div>
        <p className="max-w-sm text-sm leading-relaxed text-background/75">
          Sample stories for layout preview. Replace these with approved client testimonials before publishing.
        </p>
      </div>

      <div className="testimonials-fade-wrap relative">
        <div className="grid items-start gap-4 md:grid-cols-3 md:gap-5">
        {testimonials.map((testimonial, index) => (
          <figure
            key={testimonial.name}
            className={`story-card flex min-h-64 flex-col border border-white/15 bg-navy p-6 sm:p-7 ${index % 3 === 1 ? "md:mt-10" : index % 3 === 2 ? "md:mt-5" : ""}`}
          >
            <Quote aria-hidden="true" className="h-7 w-7 text-gold" strokeWidth={2.5} />
            <blockquote className="mt-5 flex-1 text-base leading-relaxed text-background sm:text-lg">
              “{testimonial.quote}”
            </blockquote>
            <figcaption className="mt-7 flex items-center gap-3 border-t border-white/15 pt-5">
              <span className="grid h-10 w-10 place-items-center bg-gold text-xs font-bold text-black">{testimonial.initials}</span>
              <span>
                <span className="block text-sm font-bold text-background">{testimonial.name}</span>
                <span className="mt-0.5 block text-xs text-background/75">{testimonial.role}</span>
              </span>
            </figcaption>
          </figure>
        ))}
        </div>
        <div className="testimonials-bottom-fade" aria-hidden="true" />
      </div>

      <div className="mt-12 flex flex-wrap items-center justify-between gap-5 border-t border-white/15 pt-7">
        <p className="font-display text-xl font-semibold text-background sm:text-2xl">Ready to build your next success story?</p>
        <MagneticButton href="#contact">
          Work with us <ArrowRight className="h-4 w-4" />
        </MagneticButton>
      </div>
    </div>
  </section>
);
