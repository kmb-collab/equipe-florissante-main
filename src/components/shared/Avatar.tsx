import { cn } from "@/lib/utils";

const sizes = { sm: "h-7 w-7 text-[10px]", md: "h-9 w-9 text-xs", lg: "h-12 w-12 text-sm", xl: "h-16 w-16 text-lg" };

function getGradient(name: string) {
  const colors = [
    "from-primary to-accent",
    "from-success to-accent",
    "from-warning to-destructive",
    "from-info to-primary",
    "from-primary to-success",
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return colors[Math.abs(hash) % colors.length];
}

function getInitials(name: string) {
  return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
}

export function UserAvatar({ name, photoUrl, size = "md", online }: { name: string; photoUrl?: string | null; size?: keyof typeof sizes; online?: boolean }) {
  return (
    <div className="relative inline-flex">
      {photoUrl ? (
        <img src={photoUrl} alt={name} className={cn("rounded-full border-2 border-border object-cover", sizes[size])} />
      ) : (
        <div className={cn("rounded-full border-2 border-border bg-gradient-to-br flex items-center justify-center font-semibold text-primary-foreground", sizes[size], getGradient(name))}>
          {getInitials(name)}
        </div>
      )}
      {online && (
        <span className="absolute bottom-0 right-0 h-2 w-2 rounded-full bg-success border-2 border-background" />
      )}
    </div>
  );
}