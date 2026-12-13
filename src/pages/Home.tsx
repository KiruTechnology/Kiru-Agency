// refactored to re-export pattern for easier readability
import { Navbar, Hero, Stats, Features, Services, Process, Footer } from '@/components/site';
import { Projects, Testimonials, Pricing, FAQ, Team, Contact } from '@/components/site';

import { useEffect, useState } from 'react';
import { SkeletonLoader } from '@/components/SkeletonLoader';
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
      {showLoader && <SkeletonLoader label="Loading Kiru Tech" />}
    </div>
  );
};

export default Home;
