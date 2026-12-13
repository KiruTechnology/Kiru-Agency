import { Navbar } from '@/components/site/Navbar';
import { Hero } from '@/components/site/Hero';
import { Stats } from '@/components/site/Stats';
import { Features } from '@/components/site/Features';
import { Services } from '@/components/site/Services';
import { Process } from '@/components/site/Process';
import { Projects } from '@/components/site/Projects';
import { Testimonials } from '@/components/site/Testimonials';
import { Pricing } from '@/components/site/Pricing';
import { FAQ } from '@/components/site/FAQ';
import { Contact } from '@/components/site/Contact';
import { Team } from '@/components/site/Team';
import { Footer } from '@/components/site/Footer';
import { useEffect, useState } from 'react';
import { LogoLoader } from '@/components/site/Logo';
import { faqs } from '@/data/faqs';
import { setPageMetadata } from '@/lib/metadata';

const pageDescription =
  'Kiru Tech is a product engineering partner that designs, develops, and launches scalable software products from idea to growth.';

const structuredData = [
  {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Kiru Tech',
    description: pageDescription,
    knowsAbout: [
      'Product engineering',
      'Web application development',
      'Mobile app development',
      'Product design',
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: { '@type': 'Answer', text: faq.answer },
    })),
  },
];

const Home = () => {
  const [showLoader, setShowLoader] = useState(
    () => window.sessionStorage.getItem('kiru-home-loader-seen') !== 'true',
  );

  useEffect(() => {
    setPageMetadata({
      title: 'Kiru Tech — We Build Software That Scales',
      description: pageDescription,
    });
  }, []);

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('main section'));
    if (!('IntersectionObserver' in window)) {
      sections.forEach((section) => {
        section.classList.add('scroll-reveal', 'is-visible');
      });
      return;
    }

    sections.forEach((section) => section.classList.add('scroll-reveal'));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!showLoader) return;
    const timer = window.setTimeout(() => {
      window.sessionStorage.setItem('kiru-home-loader-seen', 'true');
      setShowLoader(false);
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [showLoader]);

  return (
    <div className="min-h-screen bg-background">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <Navbar />
      <main id="main-content" tabIndex={-1}>
        <Hero />
        <Stats />
        <Features />
        <Services />
        <Process />
        <Projects />
        <Testimonials />
        <Pricing />
        <Team />
        <FAQ />
        <Contact />
      </main>
      <Footer />
      {showLoader && <LogoLoader />}
    </div>
  );
};

export default Home;
