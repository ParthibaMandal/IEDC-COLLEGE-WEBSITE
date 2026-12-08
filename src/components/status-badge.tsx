import { Badge } from "@/components/ui/badge";
import type { BuildStatus } from "@/types/project";

export function StatusBadge({ status }: { status: BuildStatus }) {
  if (status === "Award Winner") {
    return (
      <Badge className="border-copper/30 bg-copper/10 font-medium text-copper hover:bg-copper/15">
        Award Winner
      </Badge>
    );
  }
  if (status === "Deployed") {
    return (
      <Badge variant="secondary" className="bg-accent text-accent-foreground">
        Deployed
      </Badge>
    );
  }
  return <Badge variant="outline">Prototype</Badge>;
}
