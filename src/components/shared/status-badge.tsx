import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { ProjectStatus } from "@/types/project";

interface StatusBadgeProps {
  status: ProjectStatus;
  overlay?: boolean;
}

export function StatusBadge({ status, overlay = false }: StatusBadgeProps) {
  const isAward = status === "Award Winner";
  const isDeployed = status === "Deployed";

  return (
    <Badge
      variant="outline"
      className={cn(
        "rounded-xs px-2 py-0.5 font-sans text-xs font-medium",
        overlay && "bg-card/95 backdrop-blur-xs shadow-2xs",
        isAward &&
          !overlay &&
          "border-copper/30 bg-copper-soft text-copper",
        isAward && overlay && "border-copper/30 text-copper",
        isDeployed && !overlay && "border-lab/30 bg-lab-soft text-lab",
        isDeployed && overlay && "border-lab/30 text-lab",
        !isAward && !isDeployed && "text-muted-foreground"
      )}
    >
      {overlay && (isAward || isDeployed) && (
        <span
          aria-hidden="true"
          className={cn(
            "size-1.5 shrink-0 rounded-full",
            isAward ? "bg-copper" : "bg-lab"
          )}
        />
      )}
      {status}
    </Badge>
  );
}
