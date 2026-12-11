import { Beaker, ClipboardList, Code2, Paintbrush, Rocket, Search } from "lucide-react";

export const processSteps = [
  {
    icon: Search,
    title: "Discovery",
    desc: "We immerse ourselves in your business — goals, users, and constraints — to build shared understanding before a line of code is written.",
  },
  {
    icon: ClipboardList,
    title: "Planning",
    desc: "Roadmap, milestones, technology, and team structure defined. You see the plan upfront — no surprises, no scope creep.",
  },
  {
    icon: Paintbrush,
    title: "Design",
    desc: "Wireframes, design systems, and interactive prototypes. Your product takes shape before development begins.",
  },
  {
    icon: Code2,
    title: "Development",
    desc: "Focused sprints with regular demos. Real code, visible progress, and clear conversations at every step.",
  },
  {
    icon: Beaker,
    title: "Testing",
    desc: "Automated checks, hands-on QA, performance reviews, and security testing before we call it ready.",
  },
  {
    icon: Rocket,
    title: "Launch",
    desc: "Deployment, monitoring, and hands-on go-live support. We ship with you, then stay close as you grow.",
  },
] as const;
