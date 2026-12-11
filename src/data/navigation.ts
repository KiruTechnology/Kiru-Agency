import { Boxes, Braces, Code2, Layers3, Paintbrush, ShieldCheck, Smartphone } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type MenuItem = {
  label: string;
  description: string;
  to: string;
  icon: LucideIcon;
  detail: string;
};

type MenuGroup = { title: string; items: MenuItem[] };
export type DropdownMenu = {
  label: string;
  groups: MenuGroup[];
  feature: { eyebrow: string; title: string; description: string; to: string; linkLabel: string };
};

export const dropdowns: DropdownMenu[] = [
  {
    label: "Services",
    groups: [
      {
        title: "Product & design",
        items: [
          { icon: Boxes, label: "Product strategy", description: "Shape the right first release", detail: "Align on the problem, users, and first release before investing in a build.", to: "/services" },
          { icon: Paintbrush, label: "Product design", description: "Research-led digital experiences", detail: "Map user journeys, prototype the experience, and build a visual system for the product.", to: "/services" },
          { icon: Layers3, label: "System architecture", description: "Foundations built to scale", detail: "Choose an architecture that supports reliability today and growth later.", to: "/services" },
        ],
      },
      {
        title: "Engineering",
        items: [
          { icon: Code2, label: "Web applications", description: "Useful, production-ready products", detail: "Build fast, accessible web products around the way your customers and teams work.", to: "/services" },
          { icon: Smartphone, label: "Mobile applications", description: "iOS and Android experiences", detail: "Deliver polished mobile experiences, with platform integrations and release support.", to: "/services" },
          { icon: Braces, label: "Backend & APIs", description: "Reliable services and integrations", detail: "Connect your product with secure APIs, dependable data models, and integrations.", to: "/services" },
        ],
      },
    ],
    feature: {
      eyebrow: "How we work",
      title: "One team from idea to launch.",
      description: "Strategy, design, and engineering moving together from the first conversation.",
      to: "/services",
      linkLabel: "Explore services",
    },
  },
  {
    label: "Work",
    groups: [
      {
        title: "Featured projects",
        items: [
          { icon: Layers3, label: "Lendly", description: "FinTech · Lending platform", detail: "A lending platform that streamlined underwriting and made approvals ten times faster.", to: "/work" },
          { icon: Boxes, label: "Northlake CRM", description: "SaaS · Sales operations", detail: "A unified CRM that brought disconnected sales workflows into one adaptable system.", to: "/work" },
          { icon: Code2, label: "Atlas Studios", description: "Marketplace · Creator bookings", detail: "A two-sided marketplace connecting creators and clients with booking and payments.", to: "/work" },
        ],
      },
      {
        title: "Explore",
        items: [
          { icon: Code2, label: "SaaS products", description: "Software for growing teams", detail: "Explore software products designed to simplify workflows and help teams scale.", to: "/work" },
          { icon: Smartphone, label: "Mobile products", description: "Experiences made for everyday use", detail: "See mobile experiences built for real-world use across devices and platforms.", to: "/work" },
          { icon: Braces, label: "Platforms & APIs", description: "Systems that connect products", detail: "Browse the platform work connecting customers, teams, and existing services.", to: "/work" },
        ],
      },
    ],
    feature: {
      eyebrow: "Selected work",
      title: "Useful ideas. Real outcomes.",
      description: "See how clear product thinking turns into software people rely on.",
      to: "/work",
      linkLabel: "View all work",
    },
  },
  {
    label: "Rights & Terms",
    groups: [
      {
        title: "Legal",
        items: [
          { icon: ShieldCheck, label: "Privacy policy", description: "How we handle personal information", detail: "Learn what information we collect, how we use it, and how to exercise your privacy rights.", to: "/privacy" },
          { icon: ShieldCheck, label: "Terms of service", description: "Terms for using this website", detail: "Review the terms that apply when you access and use this website.", to: "/terms" },
        ],
      },
    ],
    feature: {
      eyebrow: "Questions?",
      title: "Your information matters.",
      description: "Read about your rights and how to get in touch with the Kiru team.",
      to: "/privacy",
      linkLabel: "Your privacy",
    },
  },
];

export const sectionLinks = [
  { label: "Process", id: "process" },
  { label: "Pricing", id: "pricing" },
  { label: "Team", id: "team" },
] as const;
