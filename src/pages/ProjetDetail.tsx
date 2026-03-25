import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Edit, Users, FileText, Plus, CheckCircle2, Circle, Clock, MoreHorizontal, Send, Calendar, AlertTriangle, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/shared/Avatar";
import { StatusBadge, PriorityBadge } from "@/components/shared/StatusBadge";
import { ProgressBar } from "@/components/shared/ProgressBar";
import { useProjet, useTaches, useUpdateTache, useCommentaires, useCreateCommentaire, useAssignationsByProjet } from "@/hooks/use-supabase-data";
import { useAuth } from "@/contexts/AuthContext";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function ProjetDetail() {
  const { id } = useParams();
  const { data: projet, isLoading } = useProjet(id);
  const { data: taches } = useTaches(id);
  const { data: commentaires } = useCommentaires(id);
  const { data: assignations } = useAssignationsByProjet(id);
  const updateTache = useUpdateTache();
  const createCommentaire = useCreateCommentaire();
  const { user, profile } = useAuth();
  const [newComment, setNewComment] = useState("");

  if (isLoading) {
    return <div className="space-y-6 animate-fade-in-up"><Skeleton className="h-10 w-64" /><Skeleton className="h-48 w-full" /><Skeleton className="h-64 w-full" /></div>;
  }

  if (!projet) {
    return (
      <div className="flex flex-col items-center justify-center py-20 animate-fade-in-up">
        <h2 className="text-xl font-semibold mb-2">Projet introuvable</h2>
        <p className="text-muted-foreground mb-4">Aucun projet avec cet identifiant.</p>
        <Link to="/projets"><Button variant="outline">Retour aux projets</Button></Link>
      </div>
    );
  }

  const tachesList = taches || [];
  const commentsList = commentaires || [];
  const assignedStagiaires = assignations || [];
  const completedTasks = tachesList.filter(t => t.statut === "termine").length;
  const totalTasks = tachesList.length;
  const taskProgress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const daysLeft = Math.max(0, Math.ceil((new Date(projet.echeance).getTime() - Date.now()) / (1000 * 60 * 60 * 24)));
  const totalDays = Math.ceil((new Date(projet.echeance).getTime() - new Date(projet.date_debut).getTime()) / (1000 * 60 * 60 * 24));
  const elapsedDays = totalDays - daysLeft;

  const toggleTask = (taskId: string, currentStatut: string | null) => {
    updateTache.mutate({
      id: taskId,
      statut: currentStatut === "termine" ? "a_faire" : "termine",
      completed_at: currentStatut === "termine" ? null : new Date().toISOString(),
    });
  };

  const handleComment = () => {
    if (!newComment.trim() || !user?.id || !id) return;
    createCommentaire.mutate({
      contenu: newComment.trim(),
      auteur_id: user.id,
      projet_id: id,
    }, { onSuccess: () => setNewComment("") });
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex items-center gap-2 text-sm">
        <Link to="/projets" className="flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-4 w-4" /> Projets
        </Link>
        <span className="text-muted-foreground/40">/</span>
        <span className="text-foreground font-medium">{projet.titre}</span>
      </div>

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
        className="rounded-xl border border-border bg-card p-6 shadow-card">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div className="flex-1">
            <h1 className="text-2xl font-bold">{projet.titre}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <StatusBadge status={projet.statut || "a_faire"} />
              <PriorityBadge priority={projet.priorite || "moyenne"} />
              {projet.departements && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-0.5 text-[11px] font-medium">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: projet.departements.couleur || undefined }} />
                  {projet.departements.nom}
                </span>
              )}
              {(projet.tags || []).map(t => (
                <span key={t} className="rounded-md bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">{t}</span>
              ))}
            </div>
            <p className="mt-3 text-sm text-muted-foreground">{projet.description}</p>
          </div>
        </div>
        <div className="mt-5">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-muted-foreground">Avancement global</span>
            <span className="font-semibold">{projet.avancement || 0}%</span>
          </div>
          <ProgressBar value={projet.avancement || 0} />
          <div className="mt-2 flex items-center gap-6 text-xs text-muted-foreground">
            <span>Début : {new Date(projet.date_debut).toLocaleDateString("fr-FR")}</span>
            <span>Échéance : {new Date(projet.echeance).toLocaleDateString("fr-FR")}</span>
            <span className={daysLeft < 14 ? "text-warning font-medium" : ""}>{daysLeft > 0 ? `${daysLeft} jours restants` : "Échéance dépassée"}</span>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 space-y-6">
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Tâches / Jalons</h3>
                <p className="text-xs text-muted-foreground mt-1">{completedTasks}/{totalTasks} complétées</p>
              </div>
            </div>
            {totalTasks > 0 && <ProgressBar value={taskProgress} size="sm" showLabel />}
            <div className="mt-4 space-y-2">
              {tachesList.map((t, i) => (
                <motion.div key={t.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                  className="flex items-center gap-3 rounded-lg border border-border/50 p-3 hover:bg-surface transition-colors">
                  <Checkbox checked={t.statut === "termine"} onCheckedChange={() => toggleTask(t.id, t.statut)} />
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm ${t.statut === "termine" ? "line-through text-muted-foreground" : "font-medium"}`}>{t.titre}</p>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-[10px] text-muted-foreground">{t.stagiaires?.nom_complet || "Non assigné"}</span>
                      {t.date_echeance && (
                        <span className="text-[10px] text-muted-foreground flex items-center gap-1"><Calendar className="h-3 w-3" />{new Date(t.date_echeance).toLocaleDateString("fr-FR")}</span>
                      )}
                    </div>
                  </div>
                  <PriorityBadge priority={t.priorite || "moyenne"} />
                  {t.statut === "termine" ? <CheckCircle2 className="h-4 w-4 text-success shrink-0" /> :
                   t.statut === "en_cours" ? <Clock className="h-4 w-4 text-primary shrink-0" /> :
                   <Circle className="h-4 w-4 text-muted-foreground shrink-0" />}
                </motion.div>
              ))}
              {tachesList.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">Aucune tâche pour ce projet.</p>}
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">Équipe Projet</h3>
            {projet.profiles && (
              <div className="flex items-center gap-3 p-3 rounded-lg bg-surface mb-3">
                <UserAvatar name={projet.profiles.nom_complet} size="md" />
                <div>
                  <p className="text-sm font-medium">{projet.profiles.nom_complet}</p>
                  <p className="text-[11px] text-muted-foreground">Superviseur</p>
                </div>
              </div>
            )}
            <div className="space-y-2">
              {assignedStagiaires.map(a => (
                <Link key={a.id} to={`/stagiaires/${a.stagiaire_id}`} className="flex items-center gap-3 p-2 rounded-lg hover:bg-surface transition-colors">
                  <UserAvatar name={a.stagiaires?.nom_complet || "?"} size="sm" online={a.stagiaires?.statut === "actif"} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{a.stagiaires?.nom_complet}</p>
                    <p className="text-[11px] text-muted-foreground">{a.role_dans_projet || "Stagiaire"}</p>
                  </div>
                </Link>
              ))}
              {assignedStagiaires.length === 0 && <p className="text-xs text-muted-foreground text-center py-2">Aucun stagiaire assigné</p>}
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">Statistiques</h3>
            <div className="space-y-3">
              <div className="flex justify-between text-sm"><span className="text-muted-foreground">Durée prévue</span><span className="font-medium">{totalDays} jours</span></div>
              <div className="flex justify-between text-sm"><span className="text-muted-foreground">Jours écoulés</span><span className="font-medium">{Math.max(0, elapsedDays)} jours</span></div>
              <div className="flex justify-between text-sm"><span className="text-muted-foreground">Tâches complétées</span><span className="font-medium">{completedTasks}/{totalTasks}</span></div>
              {daysLeft <= 14 && daysLeft > 0 && (
                <div className="flex items-center gap-2 rounded-lg bg-warning/10 border border-warning/20 p-3 text-sm">
                  <AlertTriangle className="h-4 w-4 text-warning shrink-0" />
                  <span className="text-warning font-medium">{daysLeft} jours avant l'échéance</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Comments */}
      <div className="rounded-xl border border-border bg-card p-5 space-y-4">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Commentaires</h3>
        <div className="flex gap-3">
          <UserAvatar name={profile?.nom_complet || "?"} size="sm" />
          <div className="flex-1">
            <Textarea
              placeholder="Écrire un commentaire... (Ctrl+Enter pour envoyer)"
              value={newComment}
              onChange={e => setNewComment(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) handleComment(); }}
              className="bg-surface border-border min-h-[60px] resize-none"
            />
            <div className="mt-2 flex justify-end">
              <Button size="sm" onClick={handleComment} disabled={!newComment.trim() || createCommentaire.isPending}>
                <Send className="h-4 w-4" /> Envoyer
              </Button>
            </div>
          </div>
        </div>
        {commentsList.map((c, i) => (
          <motion.div key={c.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="rounded-xl border border-border bg-surface p-4">
            <div className="flex gap-3">
              <UserAvatar name={c.profiles?.nom_complet || "?"} size="sm" />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold">{c.profiles?.nom_complet || "—"}</span>
                  <span className="text-[11px] text-muted-foreground">{c.created_at ? new Date(c.created_at).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) : ""}</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed">{c.contenu}</p>
              </div>
            </div>
          </motion.div>
        ))}
        {commentsList.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">Aucun commentaire.</p>}
      </div>
    </div>
  );
}
