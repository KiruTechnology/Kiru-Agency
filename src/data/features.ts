import { Brain, MessageCircle, Palette, ShieldCheck, Zap } from "lucide-react";

export const features = [
  { icon: Zap, title: "Fast Iteration Cycles", desc: "Weekly releases. Quick feedback loops. Momentum that compounds." },
  { icon: Brain, title: "Product-First Thinking", desc: "We obsess over outcomes, not deliverables. Every line of code earns its place." },
  { icon: ShieldCheck, title: "Secure & Scalable Systems", desc: "Battle-tested architectures designed to grow from MVP to millions." },
  { icon: Palette, title: "Clean UI/UX Design", desc: "Interfaces that feel inevitable. Beautifully crafted, accessible by default." },
  { icon: MessageCircle, title: "Transparent Communication", desc: "Real updates. Real timelines. Slack, demos, and Loom — never radio silence." },
] as const;
