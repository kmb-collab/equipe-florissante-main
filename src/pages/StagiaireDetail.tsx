import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Edit, Star, FileText, Plus, Calendar, Mail, Phone, GraduationCap, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UserAvatar } from "@/components/shared/Avatar";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { ProgressBar } from "@/components/shared/ProgressBar";
import { useStagiaire, useEvaluationsByStagiaire, useAssignationsByStagiaire } from "@/hooks/use-supabase-data";
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import { Skeleton } from "@/components/ui/skeleton";

const recommandationLabels: Record<string, { label: string; color: string }> = {
  embaucher: { label: "À embaucher", color: "bg-success/15 text-success" },
  recommander: { label: "À recommander", color: "bg-primary/15 text-primary" },
  neutre: { label: "Neutre", color: "bg-muted text-muted-foreground" },
  non_recommande: { label: "Non recommandé", color: "bg-destructive/15 text-destructive" },
};

export default function StagiaireDetail() {
  const { id } = useParams();
  const { data: stagiaire, isLoading } = useStagiaire(id);
  const { data: evaluations } = useEvaluationsByStagiaire(id);
  const { data: assignations } = useAssignationsByStagiaire(id);

  if (isLoading) {
    return <div className="space-y-6 animate-fade-in-up"><Skeleton className="h-10 w-64" /><Skeleton className="h-48 w-full" /></div>;
  }

  if (!stagiaire) {
    return (
      <div className="flex flex-col items-center justify-center py-20 animate-fade-in-up">
        <h2 className="text-xl font-semibold mb-2">Stagiaire introuvable</h2>
        <p className="text-muted-foreground mb-4">Aucun stagiaire avec cet identifiant.</p>
        <Link to="/stagiaires"><Button variant="outline">Retour aux stagiaires</Button></Link>
      </div>
    );
  }

  const evalList = evaluations || [];
  const assignList = assignations || [];

  const getDuration = (start: string, end: string) => {
    const weeks = Math.round((new Date(end).getTime() - new Date(start).getTime()) / (7 * 24 * 60 * 60 * 1000));
    return `${weeks} semaines`;
  };
  const getProgress = (start: string, end: string) => {
    const total = new Date(end).getTime() - new Date(start).getTime();
    const elapsed = Date.now() - new Date(start).getTime();
    return Math.min(100, Math.max(0, Math.round((elapsed / total) * 100)));
  };

  const latestEval = evalList[0];
  const radarData = latestEval ? [
    { critere: "Technique", score: Number(latestEval.score_technique) || 0 },
    { critere: "Qualité", score: Number(latestEval.score_qualite) || 0 },
    { critere: "Délais", score: Number(latestEval.score_delais) || 0 },
    { critere: "Communication", score: Number(latestEval.score_communication) || 0 },
    { critere: "Initiative", score: Number(latestEval.score_initiative) || 0 },
    { critere: "Équipe", score: Number(latestEval.score_equipe) || 0 },
    { critere: "Assiduité", score: Number(latestEval.score_assiduite) || 0 },
    { critere: "Progression", score: Number(latestEval.score_progression) || 0 },
  ] : [];

  const evolutionData = evalList.slice().reverse().map(e => ({
    date: e.created_at ? new Date(e.created_at).toLocaleDateString("fr-FR", { month: "short" }) : "?",
    score: Number(e.score_global) || 0,
  }));

  const avgScore = evalList.length > 0
    ? evalList.reduce((sum, e) => sum + (Number(e.score_global) || 0), 0) / evalList.length
    : 0;

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex items-center gap-2 text-sm">
        <Link to="/stagiaires" className="flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-4 w-4" /> Stagiaires
        </Link>
        <span className="text-muted-foreground/40">/</span>
        <span className="text-foreground font-medium">{stagiaire.nom_complet}</span>
      </div>

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
        className="rounded-xl border border-border bg-card p-6 shadow-card">
        <div className="flex flex-col md:flex-row gap-6">
          <UserAvatar name={stagiaire.nom_complet} size="xl" online={stagiaire.statut === "actif"} />
          <div className="flex-1">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-2xl font-bold">{stagiaire.nom_complet}</h1>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <StatusBadge status={stagiaire.statut || "actif"} />
                  {stagiaire.departements && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-0.5 text-[11px] font-medium">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: stagiaire.departements.couleur || undefined }} />
                      {stagiaire.departements.nom}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div className="flex items-center gap-2 text-muted-foreground"><Mail className="h-4 w-4" />{stagiaire.email}</div>
              {stagiaire.telephone && <div className="flex items-center gap-2 text-muted-foreground"><Phone className="h-4 w-4" />{stagiaire.telephone}</div>}
              {stagiaire.universite && <div className="flex items-center gap-2 text-muted-foreground"><GraduationCap className="h-4 w-4" />{stagiaire.universite}</div>}
              {stagiaire.profiles && <div className="flex items-center gap-2 text-muted-foreground"><Building2 className="h-4 w-4" />{stagiaire.profiles.nom_complet}</div>}
            </div>
            <div className="mt-4 flex items-center gap-6">
              <div className="text-sm">
                <span className="text-muted-foreground">Période : </span>
                <span>{new Date(stagiaire.date_debut).toLocaleDateString("fr-FR")} → {new Date(stagiaire.date_fin).toLocaleDateString("fr-FR")}</span>
                <span className="ml-2 text-xs text-muted-foreground">({getDuration(stagiaire.date_debut, stagiaire.date_fin)})</span>
              </div>
              {avgScore > 0 && (
                <div className="flex items-center gap-1.5">
                  <Star className="h-5 w-5 fill-warning text-warning" />
                  <span className="text-xl font-bold">{avgScore.toFixed(1)}</span>
                  <span className="text-sm text-muted-foreground">/10</span>
                </div>
              )}
            </div>
            <div className="mt-3 max-w-md">
              <ProgressBar value={getProgress(stagiaire.date_debut, stagiaire.date_fin)} size="sm" showLabel />
            </div>
          </div>
        </div>
      </motion.div>

      <Tabs defaultValue="general" className="w-full">
        <TabsList className="bg-surface border border-border">
          <TabsTrigger value="general">Vue Générale</TabsTrigger>
          <TabsTrigger value="projets">Projets ({assignList.length})</TabsTrigger>
          <TabsTrigger value="evaluations">Évaluations ({evalList.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="general">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-xl border border-border bg-card p-5">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">Informations personnelles</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Filière</span><span className="font-medium">{stagiaire.filiere || "—"}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Niveau</span><span className="font-medium">{stagiaire.niveau_etudes || "—"}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Sujet de stage</span><span className="font-medium text-right max-w-[60%]">{stagiaire.sujet_stage || "—"}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Encadrant</span><span className="font-medium">{stagiaire.profiles?.nom_complet || "—"}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Département</span><span className="font-medium">{stagiaire.departements?.nom || "—"}</span></div>
              </div>
            </div>
            {radarData.length > 0 && (
              <div className="rounded-xl border border-border bg-card p-5">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">Compétences</h3>
                <ResponsiveContainer width="100%" height={280}>
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="hsl(var(--border))" />
                    <PolarAngleAxis dataKey="critere" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
                    <PolarRadiusAxis domain={[0, 10]} tick={false} axisLine={false} />
                    <Radar name="Score" dataKey="score" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.2} strokeWidth={2} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="projets">
          <div className="space-y-4">
            {assignList.length > 0 ? (
              <div className="relative border-l-2 border-border pl-6 space-y-6 ml-4">
                {assignList.map((a, i) => (
                  <motion.div key={a.id} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                    className="relative">
                    <div className="absolute -left-[31px] top-1 h-4 w-4 rounded-full border-2 border-primary bg-background" />
                    <Link to={`/projets/${a.projet_id}`} className="block rounded-xl border border-border bg-card p-4 hover:border-border-active transition-colors">
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-semibold">{a.projets?.titre || "—"}</h4>
                          <p className="text-xs text-muted-foreground mt-1">{a.projets?.description || ""}</p>
                        </div>
                        <StatusBadge status={a.projets?.statut || "a_faire"} />
                      </div>
                      {a.projets && (
                        <>
                          <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
                            <span>{new Date(a.projets.date_debut).toLocaleDateString("fr-FR")} → {new Date(a.projets.echeance).toLocaleDateString("fr-FR")}</span>
                            {a.role_dans_projet && <span>Rôle : {a.role_dans_projet}</span>}
                          </div>
                          <div className="mt-2"><ProgressBar value={a.projets.avancement || 0} size="sm" showLabel /></div>
                        </>
                      )}
                    </Link>
                  </motion.div>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">Aucun projet assigné.</p>
            )}
          </div>
        </TabsContent>

        <TabsContent value="evaluations">
          <div className="space-y-6">
            {evolutionData.length > 1 && (
              <div className="rounded-xl border border-border bg-card p-5">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">Évolution du score</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={evolutionData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="date" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
                    <YAxis domain={[0, 10]} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
                    <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, color: "hsl(var(--foreground))" }} />
                    <Line type="monotone" dataKey="score" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ fill: "hsl(var(--primary))", r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
            <div className="space-y-3">
              {evalList.map((ev, i) => {
                const scores = {
                  technique: Number(ev.score_technique) || 0,
                  qualite: Number(ev.score_qualite) || 0,
                  delais: Number(ev.score_delais) || 0,
                  communication: Number(ev.score_communication) || 0,
                  initiative: Number(ev.score_initiative) || 0,
                  equipe: Number(ev.score_equipe) || 0,
                  assiduite: Number(ev.score_assiduite) || 0,
                  progression: Number(ev.score_progression) || 0,
                };
                return (
                  <motion.div key={ev.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                    className="rounded-xl border border-border bg-card p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-semibold text-sm">{ev.projets?.titre || "—"}</h4>
                        <p className="text-xs text-muted-foreground mt-0.5">Par {ev.profiles?.nom_complet || "—"} — {ev.created_at ? new Date(ev.created_at).toLocaleDateString("fr-FR") : ""}</p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Star className="h-4 w-4 fill-warning text-warning" />
                        <span className="font-bold">{Number(ev.score_global || 0).toFixed(1)}</span>
                        <span className="text-xs text-muted-foreground">/10</span>
                      </div>
                    </div>
                    <div className="mt-3 grid grid-cols-4 gap-2">
                      {Object.entries(scores).map(([key, val]) => (
                        <div key={key} className="text-center">
                          <div className="text-[10px] text-muted-foreground capitalize">{key}</div>
                          <div className="text-sm font-semibold">{val}</div>
                        </div>
                      ))}
                    </div>
                    {ev.commentaires && <p className="mt-3 text-sm text-muted-foreground">{ev.commentaires}</p>}
                    {ev.recommandation && (
                      <div className="mt-2">
                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${recommandationLabels[ev.recommandation]?.color || "bg-muted text-muted-foreground"}`}>
                          {recommandationLabels[ev.recommandation]?.label || ev.recommandation}
                        </span>
                      </div>
                    )}
                  </motion.div>
                );
              })}
              {evalList.length === 0 && <p className="text-center text-muted-foreground py-8">Aucune évaluation pour ce stagiaire.</p>}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
