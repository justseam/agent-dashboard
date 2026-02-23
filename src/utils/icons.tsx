import {
  Globe, Building2, Search, Megaphone, Palette,
  Bot, Code, Database, FileText, Shield, Terminal,
  Zap, Brain, Cpu, Mail, type LucideIcon,
} from 'lucide-react';

const iconMap: Record<string, LucideIcon> = {
  Globe, Building2, Search, Megaphone, Palette,
  Bot, Code, Database, FileText, Shield, Terminal,
  Zap, Brain, Cpu, Mail,
};

export const availableIcons = Object.keys(iconMap);

export function getIcon(name: string): LucideIcon {
  return iconMap[name] || Bot;
}
