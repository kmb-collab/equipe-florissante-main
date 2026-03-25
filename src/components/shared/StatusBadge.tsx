import { cn } from "@/lib/utils";

export type StatusType = "actif" | "en_attente" | "termine" | "en_cours" | "a_faire" | "en_revision";
export type PriorityType = "critique" | "elevee" | "moyenne" | "faible";

const statusConfig: Record<StatusType, { label: string; className: string; pulse?: boolean }> = {
  actif: { label: "Actif", className: "bg-success/15 text-success border-success/30", pulse: true },
  en_cours: { label: "En cours", className: "bg-primary/15 text-primary border-primary/30", pulse: true },
  en_attente: { label: "En attente", className: "bg-warning/15 text-warning border-warning/30" },
  termine: { label: "Terminé", className: "bg-muted-foreground/10 text-muted-foreground border-muted-foreground/20" },
  a_faire: { label: "À faire", className: "bg-info/15 text-info border-info/30" },
  en_revision: { label: "En révision", className: "bg-warning/15 text-warning border-warning/30" },
};

const priorityConfig: Record<PriorityType, { label: string; className: string }> = {
  critique: { label: "Critique", className: "bg-destructive/15 text-destructive border-destructive/30" },
  elevee: { label: "Élevée", className: "bg-warning/15 text-warning border-warning/30" },
  moyenne: { label: "Moyenne", className: "bg-info/15 text-info border-info/30" },
  faible: { label: "Faible", className: "bg-muted-foreground/10 text-muted-foreground border-muted-foreground/20" },
};

export function StatusBadge({ status }: { status: string }) {
  const config = statusConfig[status as StatusType];
  if (!config) return null;
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.06em]", config.className)}>
      {config.pulse && <span className="h-1.5 w-1.5 rounded-full bg-current animate-pulse-dot" />}
      {config.label}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: string }) {
  const config = priorityConfig[priority as PriorityType];
  if (!config) return null;
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.06em]", config.className)}>
      {config.label}
    </span>
  );
}