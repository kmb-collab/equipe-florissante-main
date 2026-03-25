import { cn } from "@/lib/utils";

export function ProgressBar({ value, size = "md", showLabel = false }: { value: number; size?: "sm" | "md"; showLabel?: boolean }) {
  const height = size === "sm" ? "h-1.5" : "h-2";
  const color = value < 30 ? "from-destructive to-destructive" : value < 60 ? "from-warning to-warning" : "from-primary to-accent";

  return (
    <div className="flex items-center gap-2">
      <div className={cn("w-full rounded-full bg-border", height)}>
        <div
          className={cn("rounded-full bg-gradient-to-r animate-progress", height, color)}
          style={{ width: `${Math.min(value, 100)}%` }}
        />
      </div>
      {showLabel && <span className="text-xs font-medium text-muted-foreground tabular-nums w-8 text-right">{value}%</span>}
    </div>
  );
}