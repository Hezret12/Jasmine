import { cn, getInitials } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

// Deterministic tint per name, derived from chart tokens so it follows the theme.
const TINTS = [
  "bg-chart-1/15 text-chart-1",
  "bg-chart-2/20 text-[color-mix(in_oklch,var(--chart-2),black_35%)] dark:text-chart-2",
  "bg-chart-3/25 text-warning-foreground",
  "bg-chart-4/20 text-[color-mix(in_oklch,var(--chart-4),black_30%)] dark:text-chart-4",
  "bg-chart-5/15 text-chart-5",
];

function tintFor(name: string) {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return TINTS[hash % TINTS.length];
}

interface UserAvatarProps {
  name: string;
  src?: string;
  className?: string;
}

export function UserAvatar({ name, src, className }: UserAvatarProps) {
  return (
    <Avatar className={className}>
      {src && <AvatarImage src={src} alt={name} />}
      <AvatarFallback className={cn("font-semibold", tintFor(name))}>{getInitials(name)}</AvatarFallback>
    </Avatar>
  );
}
