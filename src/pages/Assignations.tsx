import { useState } from "react";
import { motion } from "framer-motion";
import { Plus, LayoutList, Grid3X3, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/shared/Avatar";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { useStagiaires, useProjets, useAssignations, useCreateAssignation, useDeleteAssignation } from "@/hooks/use-supabase-data";
import { useAuth } from "@/contexts/AuthContext";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/hooks/use-toast";

export default function Assignations() {
  const [view, setView] = useState<"matrix" | "list">("matrix");
  const { data: stagiaires, isLoading: loadStag } = useStagiaires();
  const { data: projets, isLoading: loadProj } = useProjets();
  const { data: assignations, isLoading: loadAssign } = useAssignations();
  const createAssignation = useCreateAssignation();
  const deleteAssignation = useDeleteAssignation();
  const { user } = useAuth();

  const isLoading = loadStag || loadProj || loadAssign;

  const activeStagiaires = (stagiaires || []).filter(s => s.statut !== "termine");
  const activeProjets = (projets || []).filter(p => p.statut !== "termine");
  const assignList = assignations || [];

  const isAssigned = (stagId: string, projId: string) =>
    assignList.some(a => a.stagiaire_id === stagId && a.projet_id === projId);

  const getAssignation = (stagId: string, projId: string) =>
    assignList.find(a => a.stagiaire_id === stagId && a.projet_id === projId);

  const toggleAssign = (stagId: string, projId: string) => {
    const existing = getAssignation(stagId, projId);
    if (existing) {
      deleteAssignation.mutate(existing.id);
    } else {
      createAssignation.mutate({
        stagiaire_id: stagId,
        projet_id: projId,
        assigne_par: user?.id || null,
      });
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6 animate-fade-in-up">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex items-center justify-between">
        <div>
          <h1>Assignations</h1>
          <p className="text-sm text-muted-foreground mt-1">Gérez les affectations stagiaires-projets</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 rounded-lg border border-border p-0.5">
            <button onClick={() => setView("matrix")} className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${view === "matrix" ? "bg-primary/15 text-primary" : "text-muted-foreground"}`}>
              <Grid3X3 className="h-4 w-4 inline mr-1" />Matrice
            </button>
            <button onClick={() => setView("list")} className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${view === "list" ? "bg-primary/15 text-primary" : "text-muted-foreground"}`}>
              <LayoutList className="h-4 w-4 inline mr-1" />Liste
            </button>
          </div>
        </div>
      </div>

      {view === "matrix" ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-xl border border-border overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-surface">
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-muted-foreground sticky left-0 bg-surface z-10 min-w-[200px]">Stagiaire</th>
                {activeProjets.map(p => (
                  <th key={p.id} className="px-3 py-3 text-center text-xs font-semibold text-muted-foreground min-w-[120px]">
                    <span className="truncate block max-w-[100px]">{p.titre.length > 15 ? p.titre.slice(0, 15) + "…" : p.titre}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {activeStagiaires.map(s => {
                const assignCount = assignList.filter(a => a.stagiaire_id === s.id).length;
                const rowColor = assignCount >= 3 ? "bg-destructive/5" : assignCount >= 2 ? "bg-warning/5" : "";
                return (
                  <tr key={s.id} className={`border-b border-border/50 hover:bg-card-hover transition-colors ${rowColor}`}>
                    <td className="px-4 py-2.5 sticky left-0 bg-card z-10">
                      <div className="flex items-center gap-2">
                        <UserAvatar name={s.nom_complet} size="sm" />
                        <span className="text-sm font-medium">{s.nom_complet}</span>
                      </div>
                    </td>
                    {activeProjets.map(p => {
                      const assigned = isAssigned(s.id, p.id);
                      return (
                        <td key={p.id} className="px-3 py-2.5 text-center">
                          <button
                            onClick={() => toggleAssign(s.id, p.id)}
                            disabled={createAssignation.isPending || deleteAssignation.isPending}
                            className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-all ${
                              assigned
                                ? "bg-success/15 text-success border border-success/30 hover:bg-destructive/15 hover:text-destructive hover:border-destructive/30"
                                : "bg-muted text-muted-foreground/50 hover:bg-primary/10 hover:text-primary"
                            }`}
                          >
                            {assigned ? <Check className="h-4 w-4" /> : <Plus className="h-3.5 w-3.5" />}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </motion.div>
      ) : (
        <div className="space-y-3">
          {assignList.map((a, i) => (
            <motion.div key={a.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
              className="flex items-center justify-between rounded-xl border border-border bg-card p-4 shadow-card hover:border-border-active transition-all">
              <div className="flex items-center gap-4">
                <UserAvatar name={a.stagiaires?.nom_complet || "?"} size="md" />
                <div>
                  <p className="font-medium">{a.stagiaires?.nom_complet || "—"}</p>
                  <p className="text-xs text-muted-foreground">{a.stagiaires?.universite || ""}</p>
                </div>
              </div>
              <div className="text-center">
                <p className="text-sm font-medium">{a.projets?.titre || "—"}</p>
                <StatusBadge status={a.projets?.statut || "a_faire"} />
              </div>
              <Button variant="destructive" size="sm" onClick={() => deleteAssignation.mutate(a.id)} disabled={deleteAssignation.isPending}>
                <X className="h-3.5 w-3.5" /> Retirer
              </Button>
            </motion.div>
          ))}
          {assignList.length === 0 && (
            <p className="text-center text-muted-foreground py-8">Aucune assignation pour le moment.</p>
          )}
        </div>
      )}
    </div>
  );
}
