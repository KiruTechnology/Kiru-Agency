import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { LogoLockup } from "@/components/site/Logo";
import { setPageMetadata } from "@/lib/metadata";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
    setPageMetadata({
      title: "Page Not Found — Kiru Tech",
      description: "The page you requested could not be found.",
      robots: "noindex, nofollow",
    });
  }, [location.pathname]);

  return (
    <>
    <a className="skip-link" href="#not-found-main">Skip to page content</a>
    <main id="not-found-main" tabIndex={-1} className="flex min-h-screen items-center bg-background px-6 py-12">
      <div className="mx-auto w-full max-w-2xl">
        <Link to="/" aria-label="Kiru Tech home" className="inline-flex">
          <LogoLockup />
        </Link>
        <section className="mt-12 border-y border-border py-10 sm:py-14">
          <p className="font-mono text-sm font-semibold tracking-[0.2em] text-gold-deep">404 · PAGE NOT FOUND</p>
          <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-navy sm:text-5xl">
            Looks like a wrong turn.
          </h1>
          <p className="mt-4 max-w-lg text-base leading-relaxed text-muted-foreground">
            The page may have moved, or the link may be out of date.
          </p>
          <Button asChild variant="gold" className="mt-7">
            <Link to="/">Back to the home page</Link>
          </Button>
        </section>
      </div>
    </main>
    </>
  );
};

export default NotFound;
