import { Braces, Code2, Layers3, Palette } from "lucide-react";

export const team = [
  {
    initials: "KW",
    name: "Kiru Wanjiku",
    role: "Founder & Lead Engineer",
    bio: "Full-stack architect focused on shipping enduring products for startups and growing teams. Brings product thinking and engineering discipline together from day one.",
    icon: Braces,
    tags: ["Product strategy", "Architecture", "Full-stack"],
    stats: ["8+ yrs", "20+ products"],
  },
  {
    initials: "AM",
    name: "Amina Mwangi",
    role: "Head of Design",
    bio: "Product designer who turns complex journeys into clear, considered experiences — grounding every interface in what users actually need.",
    icon: Palette,
    tags: ["User research", "Prototyping", "Design systems"],
    stats: ["5+ yrs", "30+ products"],
  },
  {
    initials: "DO",
    name: "David Omondi",
    role: "Backend Engineer",
    bio: "Systems thinker and API architect, building resilient services and infrastructure that stay reliable as products grow.",
    icon: Code2,
    tags: ["APIs", "Distributed systems", "Cloud"],
    stats: ["6+ yrs", "Platform engineering"],
  },
  {
    initials: "BN",
    name: "Brenda Njoki",
    role: "Mobile Engineer",
    bio: "Mobile specialist building polished, dependable apps that feel at home on every device and keep working in the real world.",
    icon: Layers3,
    tags: ["React Native", "Flutter", "iOS & Android"],
    stats: ["5+ yrs", "Cross-platform"],
  },
] as const;
