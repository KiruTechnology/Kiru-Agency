export const pricingTiers = [
  {
    name: "Starter",
    price: "$8k",
    period: "MVP",
    desc: "For founders validating a focused v1.",
    features: ["Discovery & scope", "Core feature set", "Polished UI", "4–6 week delivery", "Launch support"],
    highlight: false,
  },
  {
    name: "Growth",
    price: "$24k",
    period: "/ engagement",
    desc: "For teams scaling a live product.",
    features: ["Everything in Starter", "Dedicated team", "Weekly releases", "Architecture review", "Performance & QA", "Slack + Loom updates"],
    highlight: true,
  },
  {
    name: "Custom",
    price: "Let's talk",
    period: "",
    desc: "For complex systems and long-term partnerships.",
    features: ["Tailored team composition", "Multi-quarter roadmap", "On-call support", "Security & compliance", "Custom SLAs"],
    highlight: false,
  },
] as const;
