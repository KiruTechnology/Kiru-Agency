import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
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
    <main id="not-found-main" tabIndex={-1} className="flex min-h-screen items-center justify-center bg-muted">
      <div className="text-center">
        <h1 className="mb-4 text-4xl font-bold">404</h1>
        <p className="mb-4 text-xl text-muted-foreground">Oops! Page not found</p>
        <Link to="/" className="text-primary underline hover:text-primary/90">
          Return to Home
        </Link>
      </div>
    </main>
    </>
  );
};

export default NotFound;
