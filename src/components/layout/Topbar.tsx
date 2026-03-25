import { useLocation } from "react-router-dom";
import { Search, Bell, Command } from "lucide-react";

const breadcrumbMap: Record<string, string> = {
  "/": "Tableau de bord",
  "/stagiaires": "Stagiaires",
  "/projets": "Projets",
  "/assignations": "Assignations",
  "/evaluations": "Évaluations",
  "/rapports": "Rapports",
  "/analytiques": "Analytiques",
  "/parametres": "Paramètres",
  "/admin/utilisateurs": "Utilisateurs",
};

export function Topbar() {
  const location = useLocation();
  const currentPage = breadcrumbMap[location.pathname] || "Page";

  const openCommandPalette = () => {
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "k", metaKey: true, bubbles: true }));
  };

  return (
    <header className="sticky top-0 z-30 flex h-[60px] items-center justify-between border-b border-border bg-background/80 backdrop-blur-xl px-6">
      <div className="flex items-center gap-2 text-sm">
        <span className="text-muted-foreground">StageFlow</span>
        <span className="text-muted-foreground/40">/</span>
        <span className="font-medium text-foreground">{currentPage}</span>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={openCommandPalette}
          className="flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-1.5 text-sm text-muted-foreground hover:border-border-active hover:text-foreground transition-all"
        >
          <Search className="h-4 w-4" />
          <span className="hidden md:inline">Rechercher...</span>
          <kbd className="hidden md:inline-flex h-5 items-center gap-0.5 rounded border border-border px-1.5 text-[10px] font-medium text-muted-foreground">
            <Command className="h-2.5 w-2.5" />K
          </kbd>
        </button>

        <button className="relative flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
          <Bell className="h-5 w-5" />
          <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[9px] font-bold text-primary-foreground">
            3
          </span>
        </button>
      </div>
    </header>
  );
}
