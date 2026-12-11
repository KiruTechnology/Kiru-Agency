import {
  ArrowUpRight,
  Globe,
  Mail,
  Network,
  Paintbrush,
  Rocket,
  Server,
  Smartphone,
} from 'lucide-react';

export const footerTiles = [
  { icon: Globe, label: 'Web Apps', href: '#services', shade: 'bg-[#165C5C]' },
  { icon: Smartphone, label: 'Mobile Apps', href: '#services', shade: 'bg-[#236B6B]' },
  { icon: Paintbrush, label: 'UI/UX Design', href: '#services', shade: 'bg-[#1A6262]' },
  { icon: Server, label: 'Backend & APIs', href: '#services', shade: 'bg-[#2B7474]' },
  { icon: Rocket, label: 'MVP Development', href: '#services', shade: 'bg-[#206666]' },
  { icon: Network, label: 'System Architecture', href: '#services', shade: 'bg-[#165C5C]' },
  { icon: ArrowUpRight, label: 'Selected Work', href: '/work', shade: 'bg-[#236B6B]' },
  { icon: Mail, label: 'Contact', href: '#contact', shade: 'bg-[#1A6262]' },
] as const;
