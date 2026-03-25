import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Users, FolderKanban, FileText, BarChart3, Star, Settings, Search } from "lucide-react";
import { CommandDialog, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem } from "@/components/ui/command";
import { stagiaires, projets } from "@/lib/mock-data";

const pages = [
  { label: "Tableau de bord", path: "/", icon: BarChart3, group: "Pages" },
  { label: "Stagiaires", path: "/stagiaires", icon: Users, group: "Pages" },
  { label: "Projets", path: "/projets", icon: FolderKanban, group: "Pages" },
  { label: "Évaluations", path: "/evaluations", icon: Star, group: "Pages" },
  { label: "Rapports", path: "/rapports", icon: FileText, group: "Pages" },
  { label: "Analytiques", path: "/analytiques", icon: BarChart3, group: "Pages" },
  { label: "Paramètres", path: "/parametres", icon: Settings, group: "Pages" },
];

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const handleSelect = (path: string) => {
    setOpen(false);
    navigate(path);
  };

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="Rechercher stagiaires, projets, pages..." />
      <CommandList>
        <CommandEmpty>Aucun résultat trouvé.</CommandEmpty>
        <CommandGroup heading="Pages">
          {pages.map((p) => (
            <CommandItem key={p.path} onSelect={() => handleSelect(p.path)} className="gap-3">
              <p.icon className="h-4 w-4 text-muted-foreground" />
              <span>{p.label}</span>
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading="Stagiaires">
          {stagiaires.map((s) => (
            <CommandItem key={s.id} onSelect={() => handleSelect(`/stagiaires/${s.id}`)} className="gap-3">
              <Users className="h-4 w-4 text-muted-foreground" />
              <div>
                <span className="font-medium">{s.nom_complet}</span>
                <span className="ml-2 text-xs text-muted-foreground">{s.universite}</span>
              </div>
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading="Projets">
          {projets.map((p) => (
            <CommandItem key={p.id} onSelect={() => handleSelect(`/projets/${p.id}`)} className="gap-3">
              <FolderKanban className="h-4 w-4 text-muted-foreground" />
              <div>
                <span className="font-medium">{p.titre}</span>
                <span className="ml-2 text-xs text-muted-foreground">{p.departement}</span>
              </div>
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
