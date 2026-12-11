import { Globe, Network, Paintbrush, Rocket, Server, Smartphone } from "lucide-react";

export const services = [
  {
    icon: Globe,
    title: "Web Application Development",
    homeTitle: "Web Application Development",
    desc: "Production-grade web apps with modern stacks and clean architecture.",
    description: "Fast, accessible web products built around your users, workflows, and long-term product goals.",
    deliverables: ["SaaS platforms", "Internal tools", "Customer portals"],
  },
  {
    icon: Smartphone,
    title: "Mobile App Development",
    homeTitle: "Mobile App Development",
    desc: "Native-feeling iOS & Android experiences from a single codebase.",
    description: "Thoughtful iOS and Android experiences that feel natural to use and stay reliable as your audience grows.",
    deliverables: ["Cross-platform apps", "Native integrations", "Release support"],
  },
  {
    icon: Paintbrush,
    title: "UI/UX Design",
    homeTitle: "UI/UX Design",
    desc: "Research-driven interfaces that turn intent into intuitive flows.",
    description: "Research-led UX and a distinct visual system that make complex products feel straightforward and coherent.",
    deliverables: ["User flows", "Prototypes", "Design systems"],
  },
  {
    icon: Server,
    title: "Backend & APIs",
    homeTitle: "Backend & APIs",
    desc: "Reliable APIs, data models, and infrastructure that scale predictably.",
    description: "Secure application foundations, useful integrations, and maintainable services that support your product.",
    deliverables: ["API design", "Data modelling", "Third-party integrations"],
  },
  {
    icon: Rocket,
    title: "MVP Development",
    homeTitle: "MVP Development",
    desc: "Ship a focused, fundable v1 in weeks — not quarters.",
    description: "Turn an early idea into a focused product plan, a clear first release, and a path to learn from real users.",
    deliverables: ["Product discovery", "MVP scope", "Technical roadmap"],
  },
  {
    icon: Network,
    title: "System Architecture",
    homeTitle: "Architecture & scale",
    desc: "Designs that hold up under load, audits, and team growth.",
    description: "Practical system design that keeps performance, resilience, and future team needs in view.",
    deliverables: ["Architecture reviews", "Cloud foundations", "Performance planning"],
  },
] as const;

export const technologyStack = [
  "React",
  "TypeScript",
  "Node.js",
  "PostgreSQL",
  "React Native",
  "Figma",
  "Cloud platforms",
] as const;
