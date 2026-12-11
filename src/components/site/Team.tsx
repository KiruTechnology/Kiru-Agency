import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { team } from "@/data/team";

export const Team = () => {
  const [active, setActive] = useState(0);

  return (
    <section id="team" aria-labelledby="team-title" className="scroll-mt-20 bg-background py-24 md:py-32">
      <div className="container-kiru">
        <header className="mb-12 flex flex-wrap items-end justify-between gap-5">
          <div>
            <span className="eyebrow">The team</span>
            <h2 id="team-title" className="mt-5 font-display text-4xl font-bold text-navy md:text-6xl">
              People behind
              <br />the product.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-foreground/65">
            A compact team of product thinkers and makers. Choose a profile to see how we work.
          </p>
        </header>

        <div className="team-panels flex min-h-[420px] overflow-hidden border border-border bg-border">
          {team.map((member, index) => {
            const Icon = member.icon;
            const isActive = active === index;
            return (
              <article
                key={member.name}
                className={`team-panel relative min-w-0 border-r border-border last:border-r-0 ${isActive ? "is-active" : ""}`}
                style={{ flexGrow: isActive ? 3.5 : 1 }}
              >
                <button
                  type="button"
                  className="team-collapsed absolute inset-0 flex w-full flex-col items-center justify-between bg-card p-4 text-left transition-colors hover:bg-secondary"
                  onClick={() => setActive(index)}
                  aria-expanded={isActive}
                  aria-label={`Show ${member.name}'s profile`}
                  aria-controls={`team-profile-${index}`}
                  tabIndex={isActive ? -1 : 0}
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center bg-navy text-gold">
                    <Icon className="h-5 w-5" strokeWidth={2.5} />
                  </span>
                  <span className="team-collapsed-copy flex flex-col gap-1">
                    <span className="font-mono text-[10px] font-bold tracking-widest text-gold-deep">/{String(index + 1).padStart(2, "0")}</span>
                    <strong className="whitespace-nowrap text-sm font-bold text-foreground">{member.name}</strong>
                    <span className="team-role whitespace-nowrap text-[10px] font-semibold uppercase tracking-wider text-foreground/55">{member.role}</span>
                  </span>
                  <ArrowUpRight className="team-arrow h-4 w-4 text-foreground/40" />
                </button>

                <div
                  id={`team-profile-${index}`}
                  className="team-expanded absolute inset-0 flex flex-col gap-5 overflow-y-auto bg-card p-6 sm:p-7"
                  aria-hidden={!isActive}
                  role="region"
                  aria-label={`${member.name} profile`}
                >
                  <button
                    type="button"
                    className="team-collapse-toggle absolute right-4 top-4 grid h-8 w-8 place-items-center border border-border text-foreground/70 hover:bg-secondary"
                    onClick={() => setActive(-1)}
                    tabIndex={isActive ? 0 : -1}
                    aria-label={`Collapse ${member.name}'s profile`}
                  >
                    <ArrowUpRight className="h-4 w-4 rotate-45" />
                  </button>
                  <div className="flex items-center gap-3 pr-9">
                    <span className="grid h-12 w-12 shrink-0 place-items-center bg-navy text-gold">
                      <Icon className="h-5 w-5" strokeWidth={2.5} />
                    </span>
                    <span>
                      <strong className="block font-display text-lg font-bold text-foreground">{member.name}</strong>
                      <span className="text-xs font-semibold uppercase tracking-wider text-navy">{member.role}</span>
                    </span>
                  </div>
                  <p className="max-w-xl text-sm leading-relaxed text-foreground/65">{member.bio}</p>
                  <div className="team-mockup border border-border bg-background p-4">
                    <div className="mb-3 flex gap-1.5" aria-hidden="true">
                      <span className="h-2 w-2 bg-gold" />
                      <span className="h-2 w-2 bg-navy/60" />
                      <span className="h-2 w-2 bg-navy/30" />
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {member.tags.map((tag) => (
                        <span key={tag} className="border border-border bg-card px-2.5 py-1 text-[11px] font-medium text-foreground/75">{tag}</span>
                      ))}
                    </div>
                    <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t border-border pt-3 font-mono text-[10px] font-semibold uppercase tracking-wide text-navy">
                      {member.stats.map((stat) => <span key={stat}>{stat}</span>)}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
