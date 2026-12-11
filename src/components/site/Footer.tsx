import {
  Linkedin,
  Twitter,
  Github,
  Mail,
  Globe,
  Smartphone,
  Server,
  Rocket,
  Network,
  Brush,
  type LucideProps,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { LogoMark } from '@/components/site/Logo';

type LinkType = {
  icon?: React.ForwardRefExoticComponent<
    Omit<LucideProps, 'ref'> & React.RefAttributes<SVGSVGElement>
  >;
  label: string;
  href: string;
};

type Column = {
  title: string;
  links: LinkType[];
};

const cols: Column[] = [
  {
    title: 'Company',
    links: [
      { label: 'About', href: '#' },
      { label: 'Team', href: '#team' },
      { label: 'Careers', href: '#' },
      { label: 'Contact', href: '#contact' },
    ],
  },
  {
    title: 'Services',
    links: [
      { icon: Globe, label: 'Web Apps', href: '/services' },
      { icon: Smartphone, label: 'Mobile Apps', href: '/services' },
      { icon: Brush, label: 'UI/UX Design', href: '/services' },
      { icon: Server, label: 'Backend & APIs', href: '/services' },
      { icon: Rocket, label: 'MVP Development', href: '/services' },
      { icon: Network, label: 'System Architecture', href: '#services' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Process', href: '#process' },
      { label: 'Case Studies', href: '/work' },
      { label: 'Pricing', href: '#pricing' },
      { label: 'FAQ', href: '#faq' },
    ],
  },
];

/**
 * Logo mosaic, row-major 3x3.
 * navy = logo teal, gold = logo coral.
 * Index 4 is the centre (coral). Index 5 (right of centre) is the transparent box:
 * change the index if the logo's transparent square is a different neighbour.
 */
const MOSAIC = [
  'bg-[#0d3030]/95',
  'bg-[#0d3030]/95',
  'bg-[#0d3030]/90',
  'bg-[#0d3030]/90',
  'bg-gold',
  'bg-transparent',
  'bg-[#0d3030]/95',
  'bg-[#0d3030]/95',
  'bg-[#0d3030]/90',
];

export const Footer = () => {
  return (
    <footer className="kiru-footer relative overflow-hidden bg-background text-[#0d3030]">
      {/* 3x3 logo grid: fills the whole footer, padding included */}
      <div
        className="pointer-events-none absolute inset-0 z-0 grid grid-cols-3 grid-rows-3 gap-0.2 sm:gap-0"
        aria-hidden="true"
      >
        {MOSAIC.map((bg, i) => (
          <div key={i} className={bg} />
        ))}
      </div>

      <div className="container-kiru relative z-10 py-14 sm:py-16">
        <div className="footer-block-layout grid gap-2 lg:grid-cols-12">
          {/* bg-secondary removed */}
          <div className="footer-brand-panel p-6 sm:p-8 lg:col-span-4">
            <div className="flex items-center gap-3">
              <LogoMark variant="navy" className="h-10 w-10" />
              <span className="font-display text-xl font-bold text-gray-300">
                Kiru<span className="">.</span>tech
              </span>
            </div>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#95eeee]">
              A product engineering partner that builds scalable software systems. From idea to
              production — with care.
            </p>
            <div className="mt-6 flex items-center gap-3">
              {[Linkedin, Twitter, Github, Mail].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="grid h-10 w-10 place-items-center text-[#f0f3f3] transition-all hover:bg-gold"
                  aria-label={['LinkedIn', 'Twitter', 'GitHub', 'Email'][i]}
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:col-span-8">
            {cols.map((c) => (
              <div key={c.title} className="footer-link-block p-5 sm:p-7">
                <h4
                  className="pl-3 font-display text-xs font-bold uppercase tracking-[0.18em]
                text-gray-300 sm:text-sm underline decoration-gold"
                >
                  {c.title}
                </h4>
                <ul className="mt-5 space-y-3 text-sm">
                  {c.links.map((l, i) => (
                    <li key={l.label}>
                      {l.href.startsWith('/') ? (
                        <Link
                          to={l.href}
                          className={`${i == 0 ? 'text-gray-300' : 'text-[#0d3030]'} transition-colors hover:bg-slate-50`}
                        >
                          {l.icon ? (
                            <p className="flex gap-2 justify-start items-center hover:bg-slate-50">
                              <l.icon size={14} className="text-[4px]" /> {l.label}
                            </p>
                          ) : (
                            <>{l.label}</>
                          )}
                        </Link>
                      ) : (
                        <a
                          href={l.href}
                          className={`${i == 0 ? 'text-gray-300' : 'text-[#0d3030]'} transition-colors hover:bg-slate-50`}
                        >
                          {l.icon ? (
                            <p className="flex gap-2 justify-start items-center hover:bg-slate-50">
                              <l.icon size={14} /> {l.label}
                            </p>
                          ) : (
                            <>{l.label}</>
                          )}
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* bg-secondary removed */}
        <div className="mt-2 grid text-xs text-gray-200 sm:grid-cols-[1fr_auto]">
          <div className="px-5 py-4">
            © {new Date().getFullYear()} Kiru Tech. All rights reserved.
          </div>
          <div className="flex">
            <Link
              to="/privacy"
              className="flex items-center px-5 py-4 transition-colors hover:bg-gold text-gray-200"
            >
              Privacy
            </Link>
            <Link
              to="/terms"
              className="flex items-center px-5 py-4 transition-colors hover:bg-gold text-gray-200"
            >
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
