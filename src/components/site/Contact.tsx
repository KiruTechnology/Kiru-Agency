import { useState } from "react";
import { Mail, Phone, MapPin, Calendar, ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { contactSlots } from "@/data/contact";
import { supabase } from "@/integrations/supabase/client";

export const Contact = () => {
  const [slot, setSlot] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const form = e.currentTarget as HTMLFormElement;
    const formData = new FormData(form);

    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const description = formData.get("desc") as string;

    try {
      const { error } = await supabase.from("contact_inquiries").insert({
        name,
        email,
        description,
        slot: slot ?? null,
        status: "new",
      });

      if (error) throw error;

      toast.success("Thanks — we'll be in touch within 24 hours.", {
        description: slot ? `Booking requested for ${slot}` : undefined,
      });
      form.reset();
      setSlot(null);
    } catch (err) {
      toast.error("Something went wrong. Please try again or email us directly.", {
        description: err instanceof Error ? err.message : "Unknown error",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" aria-labelledby="contact-title" className="scroll-mt-20 bg-gradient-hero py-24 md:py-32">
      <div className="container-kiru">
        <div className="mx-auto max-w-2xl text-center">
          <span className="eyebrow">Let's talk</span>
          <h2 id="contact-title" className="mt-5 font-display text-4xl font-semibold text-navy md:text-5xl">
            Book a call. Build with us.
          </h2>
          <p className="mt-4 text-navy/65">
            Tell us about your project. We respond within 24 hours.
          </p>
        </div>

        <div className="mt-14 grid gap-6 lg:grid-cols-5">
          {/* Contact form */}
          <form
            aria-label="Project inquiry"
            onSubmit={handleSubmit}
            className="rounded-2xl border border-border bg-card p-8 shadow-card lg:col-span-3"
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input id="name" name="name" required placeholder="Jane Doe" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" required placeholder="jane@company.com" />
              </div>
            </div>
            <div className="mt-5 space-y-2">
              <Label htmlFor="desc">Project description</Label>
              <Textarea
                id="desc"
                name="desc"
                rows={5}
                required
                placeholder="What are you building? Timeline, budget, anything we should know..."
              />
            </div>

            <Button type="submit" variant="hero" size="lg" className="mt-6 w-full sm:w-auto" disabled={submitting}>
              {submitting ? "Sending..." : "Book a Call"} <ArrowRight className="h-4 w-4" />
            </Button>

            <div className="mt-8 grid gap-4 border-t border-border pt-6 text-sm text-navy/70 sm:grid-cols-3">
              <div className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-gold-deep" />
                hello@kiru.tech
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-gold-deep" />
                +1 (415) 555-0142
              </div>
              <div className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 text-gold-deep" />
                Remote · Global
              </div>
            </div>
          </form>

          {/* Scheduler */}
          <div className="rounded-2xl bg-gradient-navy p-8 text-white shadow-elegant lg:col-span-2" aria-labelledby="scheduler-title">
            <div className="flex items-center gap-2 text-gold">
              <Calendar className="h-4 w-4" />
              <span className="text-xs font-semibold uppercase tracking-widest">
                Pick a time
              </span>
            </div>
            <h3 className="mt-3 font-display text-2xl font-semibold">
              <span id="scheduler-title">30-min intro call</span>
            </h3>
            <p className="mt-2 text-sm text-white/65">
              A relaxed conversation about your goals and how we can help.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-2">
              {contactSlots.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSlot(s)}
                  aria-pressed={slot === s}
                  className={`rounded-lg border px-3 py-2.5 text-sm font-medium transition-all ${
                    slot === s
                      ? "border-gold bg-gold text-navy-deep"
                      : "border-white/15 bg-white/5 text-white/85 hover:border-gold/50 hover:bg-white/10"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>

            {slot && (
              <div className="mt-5 flex items-center gap-2 rounded-lg bg-gold/15 px-4 py-3 text-sm text-gold animate-fade-in">
                <Check className="h-4 w-4" />
                Selected: <span className="font-semibold">{slot}</span>
              </div>
            )}

            <p className="mt-6 text-xs text-white/50">
              All times shown in your local timezone. We'll send a calendar
              invite after you submit the form.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
