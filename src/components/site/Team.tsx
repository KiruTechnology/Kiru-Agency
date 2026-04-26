import { Linkedin, Twitter, Github } from "lucide-react";

const team = [
  { name: "Arjun Mehta", role: "Founder & Product Lead", bio: "10+ years building products for startups and scale-ups." },
  { name: "Sara Lindqvist", role: "Design Lead", bio: "Former design lead at two YC-backed companies." },
  { name: "Diego Alvarez", role: "Backend Engineer", bio: "Distributed systems, payments, and data infrastructure." },
  { name: "Mei Tanaka", role: "UI Designer", bio: "Crafts interfaces with obsessive attention to detail." },
];

export const Team = () => {
  return (
    <section id="team" className="py-24 md:py-32">
      <div className="container-kiru">
        <div className="mx-auto max-w-2xl text-center">
          <span className="eyebrow">The team</span>
          <h2 className="mt-5 font-display text-4xl font-semibold text-navy md:text-5xl">
            Small team. Senior craft.
          </h2>
          <p className="mt-4 text-navy/65">
            The same people who scope your project are the ones who build it.
          </p>
        </div>

        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {team.map((m) => (
            <div
              key={m.name}
              className="group relative overflow-hidden rounded-2xl border border-border bg-card p-7 text-center shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-gold/40 hover:shadow-elegant"
            >
              <div className="relative mx-auto h-24 w-24">
                <div className="absolute inset-0 rounded-full bg-gradient-gold opacity-30 blur-xl transition-opacity group-hover:opacity-60" />
                <div className="relative grid h-24 w-24 place-items-center rounded-full bg-gradient-navy font-display text-2xl font-semibold text-gold shadow-elegant">
                  {m.name.split(" ").map((n) => n[0]).join("")}
                </div>
              </div>
              <h3 className="mt-5 text-base font-semibold text-navy">{m.name}</h3>
              <p className="mt-0.5 text-xs uppercase tracking-wider text-gold-deep">
                {m.role}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-navy/60">{m.bio}</p>

              <div className="mt-5 flex justify-center gap-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <a href="#" aria-label="LinkedIn" className="text-navy/50 hover:text-gold-deep">
                  <Linkedin className="h-4 w-4" />
                </a>
                <a href="#" aria-label="Twitter" className="text-navy/50 hover:text-gold-deep">
                  <Twitter className="h-4 w-4" />
                </a>
                <a href="#" aria-label="GitHub" className="text-navy/50 hover:text-gold-deep">
                  <Github className="h-4 w-4" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
