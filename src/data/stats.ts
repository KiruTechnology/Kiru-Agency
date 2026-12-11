import { Boxes, Heart, Layers, Rocket } from "lucide-react";

export const stats = [
  { icon: Boxes, value: "10+", label: "Products Built" },
  { icon: Rocket, value: "Fast", label: "Delivery Cycles" },
  { icon: Layers, value: "Scalable", label: "Architectures" },
  { icon: Heart, value: "99%", label: "Client Satisfaction" },
] as const;
