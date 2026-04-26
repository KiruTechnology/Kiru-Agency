import { Boxes, Rocket, Layers, Heart } from "lucide-react";

const stats = [
  { icon: Boxes, value: "10+", label: "Products Built" },
  { icon: Rocket, value: "Fast", label: "Delivery Cycles" },
  { icon: Layers, value: "Scalable", label: "Architectures" },
  { icon: Heart, value: "99%", label: "Client Satisfaction" },
];

export const Stats = () => {
  return (
    <section className="relative -mt-12 pb-20 md:-mt-16">
      <div className="container-kiru">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
          {stats.map((s, i) => (
            <div
              key={s.label}
              className="glass-card group rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-elegant md:p-7"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <div className="mb-4 grid h-11 w-11 place-items-center rounded-lg bg-navy/5 text-navy transition-colors group-hover:bg-gold/15 group-hover:text-gold-deep">
                <s.icon className="h-5 w-5" />
              </div>
              <div className="font-display text-3xl font-semibold text-navy md:text-4xl">
                {s.value}
              </div>
              <div className="mt-1 text-sm text-navy/60">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
