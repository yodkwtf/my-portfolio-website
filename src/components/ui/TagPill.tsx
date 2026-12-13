import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface TagPillProps {
  label: string;
  active?: boolean;
  onClick?: () => void;
  href?: string;
  showRemove?: boolean;
  className?: string;
}

export function TagPill({
  label,
  active,
  onClick,
  showRemove,
  className,
}: TagPillProps) {
  if (onClick) {
    return (
      <button
        onClick={onClick}
        aria-pressed={active}
        className={cn(
          "tag-pill cursor-pointer",
          active && "active",
          active && showRemove && "inline-flex items-center gap-1",
          className,
        )}
      >
        {label}
        {active && showRemove && (
          <X size={12} aria-hidden className="-mr-0.5 shrink-0 opacity-80" />
        )}
      </button>
    );
  }
  return (
    <span className={cn("tag-pill", active && "active", className)}>
      {label}
    </span>
  );
}
