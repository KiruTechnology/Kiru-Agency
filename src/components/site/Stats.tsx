import { stats } from '@/data/stats';

export const Stats = () => {
  return (
    <section className="pb-10 pt-6 md:pb-14 md:pt-8">
      <div className="container-kiru">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
          {stats.map((s, i) => (
            <div
              key={s.label}
              className="glass-card group border-l-2 border-l-gold p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-elegant md:p-7"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <div className="mb-4 grid h-11 w-11 place-items-center bg-navy text-gold transition-colors group-hover:bg-gold group-hover:text-black">
                <s.icon className="h-5 w-5" strokeWidth={2.5} />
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
