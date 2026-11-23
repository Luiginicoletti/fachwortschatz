import {
  Activity,
  Atom,
  Boxes,
  BrainCircuit,
  Code2,
  Compass,
  Cpu,
  Database,
  FileCode2,
  GitBranch,
  Globe,
  Layers,
  Mountain,
  Network,
  Sigma,
  Sparkles,
  Sun,
  Terminal,
  Volume2,
  Waves,
  Wrench,
  type LucideIcon,
} from "lucide-react";

const ICON_MAP: Record<string, LucideIcon> = {
  Boxes,
  Mountain,
  Sparkles,
  Sun,
  Atom,
  Waves,
  Activity,
  Cpu,
  BrainCircuit,
  Layers,
  Volume2,
  Network,
  Globe,
  Sigma,
  Code2,
  Compass,
  Database,
  FileCode2,
  GitBranch,
  Terminal,
  Wrench,
};

export interface CategoryIconProps {
  name?: string | null;
  size?: number;
  strokeWidth?: number;
  color?: string;
  className?: string;
}

export function CategoryIcon({
  name,
  size = 15,
  strokeWidth = 1.5,
  color,
  className,
}: CategoryIconProps) {
  const IconComponent = (name && ICON_MAP[name]) || Layers;

  return (
    <IconComponent
      size={size}
      strokeWidth={strokeWidth}
      style={color ? { color } : undefined}
      className={className}
      aria-hidden="true"
    />
  );
}
