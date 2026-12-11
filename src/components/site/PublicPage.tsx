import type { ReactNode } from "react";
import { Footer } from "@/components/site/Footer";
import { Navbar } from "@/components/site/Navbar";

export const PublicPage = ({ children }: { children: ReactNode }) => (
  <>
    <a className="skip-link" href="#main-content">Skip to main content</a>
    <Navbar />
    <main id="main-content" tabIndex={-1} className="min-h-screen bg-background pt-16">{children}</main>
    <Footer />
  </>
);
