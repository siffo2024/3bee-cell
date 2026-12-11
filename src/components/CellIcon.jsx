import {
  Atom,
  Award,
  BookOpen,
  Briefcase,
  Camera,
  ClipboardList,
  Crown,
  Dna,
  FileText,
  FlaskConical,
  GraduationCap,
  Handshake,
  Leaf,
  Mic,
  Microscope,
  Network,
  Package,
  Palette,
  Smartphone,
  Users,
  Wallet,
} from 'lucide-react';

const ICON_MAP = {
  Microscope,
  Camera,
  Palette,
  ClipboardList,
  Handshake,
  Dna,
  FlaskConical,
  Leaf,
  Atom,
  BookOpen,
  Users,
  GraduationCap,
  Smartphone,
  Mic,
  Crown,
  Award,
  FileText,
  Briefcase,
  Network,
  Wallet,
  Package,
};

export function CellIcon({ name, className = 'h-5 w-5' }) {
  const Icon = ICON_MAP[name] || Dna;
  return <Icon className={className} />;
}
