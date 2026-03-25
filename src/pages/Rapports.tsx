import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { FileText, BarChart3, Trophy, ClipboardList, Download, ZoomIn, ZoomOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useStagiaires, useProjets, useEvaluationsByStagiaire } from "@/hooks/use-supabase-data";
import { UserAvatar } from "@/components/shared/Avatar";
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer } from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import { exportToPDF } from "@/lib/export-utils";

const reportTypes = [
  { id: "individuel", label: "Rapport Individuel", icon: FileText, desc: "Rapport complet d'un stagiaire" },
  { id: "projet", label: "Rapport de Projet", icon: BarChart3, desc: "Synthèse d'un projet" },
  { id: "performance", label: "Rapport de Performance", icon: Trophy, desc: "Classement et analyse" },
  { id: "synthese", label: "Synthèse Globale", icon: ClipboardList, desc: "Vue d'ensemble complète" },
];

export default function Rapports() {
  const [selectedType, setSelectedType] = useState("individuel");
  const [selectedStagiaireId, setSelectedStagiaireId] = useState("");
  const [selectedProjetId, setSelectedProjetId] = useState("");
  const [zoom, setZoom] = useState(100);

  const { data: stagiaires, isLoading: loadingStagiaires } = useStagiaires();
  const { data: projets, isLoading: loadingProjets } = useProjets();
  const { data: evaluations } = useEvaluationsByStagiaire(selectedStagiaireId || undefined);

  const stagiaire = (stagiaires || []).find(s => s.id === selectedStagiaireId);
  const projet = (projets || []).find(p => p.id === selectedProjetId);

  // Build radar data from latest evaluation
  const latestEval = evaluations?.[0];
  const radarData = latestEval ? [
    { critere: "Technique", score: Number(latestEval.score_technique) || 0 },
    { critere: "Qualité", score: Number(latestEval.score_qualite) || 0 },
    { critere: "Délais", score: Number(latestEval.score_delais) || 0 },
    { critere: "Communication", score: Number(latestEval.score_communication) || 0 },
    { critere: "Initiative", score: Number(latestEval.score_initiative) || 0 },
    { critere: "Équipe", score: Number(latestEval.score_equipe) || 0 },
    { critere: "Assiduité", score: Number(latestEval.score_assiduite) || 0 },
    { critere: "Progression", score: Number(latestEval.score_progression) || 0 },
  ] : null;

  const avgScore = evaluations && evaluations.length > 0
    ? evaluations.reduce((sum, e) => sum + (Number(e.score_global) || 0), 0) / evaluations.length
    : 0;

  const handleExportPDF = () => {
    window.print();
  };

  if (loadingStagiaires || loadingProjets) {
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
          <h1>Rapports</h1>
          <p className="text-sm text-muted-foreground mt-1">Générez et exportez vos rapports</p>
        </div>
        <Button onClick={handleExportPDF}><Download className="h-4 w-4" /> Exporter PDF</Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-6">
        {/* Config Panel */}
        <div className="space-y-4">
          <div className="rounded-xl border border-border bg-card p-4 shadow-card">
            <p className="label-upper mb-3">Type de rapport</p>
            <div className="space-y-2">
              {reportTypes.map(rt => (
                <button key={rt.id} onClick={() => setSelectedType(rt.id)}
                  className={`flex w-full items-center gap-3 rounded-lg border p-3 text-left transition-all ${selectedType === rt.id ? "border-primary bg-primary/10" : "border-border hover:border-border-active hover:bg-muted"}`}>
                  <rt.icon className={`h-5 w-5 ${selectedType === rt.id ? "text-primary" : "text-muted-foreground"}`} />
                  <div>
                    <p className="text-sm font-medium">{rt.label}</p>
                    <p className="text-[11px] text-muted-foreground">{rt.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-4 shadow-card">
            <p className="label-upper mb-3">Filtres</p>
            {selectedType === "individuel" && (
              <Select value={selectedStagiaireId} onValueChange={setSelectedStagiaireId}>
                <SelectTrigger className="bg-surface border-border"><SelectValue placeholder="Sélectionner un stagiaire" /></SelectTrigger>
                <SelectContent>{(stagiaires || []).map(s => <SelectItem key={s.id} value={s.id}>{s.nom_complet}</SelectItem>)}</SelectContent>
              </Select>
            )}
            {selectedType === "projet" && (
              <Select value={selectedProjetId} onValueChange={setSelectedProjetId}>
                <SelectTrigger className="bg-surface border-border"><SelectValue placeholder="Sélectionner un projet" /></SelectTrigger>
                <SelectContent>{(projets || []).map(p => <SelectItem key={p.id} value={p.id}>{p.titre}</SelectItem>)}</SelectContent>
              </Select>
            )}
            {(selectedType === "performance" || selectedType === "synthese") && (
              <p className="text-xs text-muted-foreground">Ce rapport est généré automatiquement à partir de toutes les données.</p>
            )}
          </div>
        </div>

        {/* Preview */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-xl border border-border bg-card shadow-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-border px-4 py-2 bg-surface">
            <span className="text-xs text-muted-foreground">Aperçu du rapport</span>
            <div className="flex items-center gap-1">
              <button onClick={() => setZoom(Math.max(50, zoom - 10))} className="p-1 text-muted-foreground hover:text-foreground"><ZoomOut className="h-4 w-4" /></button>
              <span className="text-xs text-muted-foreground w-10 text-center">{zoom}%</span>
              <button onClick={() => setZoom(Math.min(150, zoom + 10))} className="p-1 text-muted-foreground hover:text-foreground"><ZoomIn className="h-4 w-4" /></button>
            </div>
          </div>
          <div className="p-8 overflow-auto max-h-[700px]" style={{ transform: `scale(${zoom / 100})`, transformOrigin: "top left" }}>
            <div className="bg-white text-slate-900 rounded-lg shadow-lg p-10 min-h-[800px] max-w-[700px] mx-auto print:shadow-none">
              {/* Header */}
              <div className="flex items-center justify-between border-b-2 border-indigo-500 pb-4 mb-8">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-400 flex items-center justify-center text-white font-bold">SF</div>
                  <div>
                    <p className="font-bold text-lg">StageFlow</p>
                    <p className="text-xs text-slate-500">Rapport — {new Date().toLocaleDateString("fr-FR")}</p>
                  </div>
                </div>
                <p className="text-xs text-slate-400">Page 1/1</p>
              </div>

              {/* Individuel */}
              {selectedType === "individuel" && stagiaire && (
                <>
                  <div className="flex items-center gap-5 mb-8">
                    <UserAvatar name={stagiaire.nom_complet} size="xl" />
                    <div>
                      <h2 className="text-2xl font-bold text-slate-900">{stagiaire.nom_complet}</h2>
                      <p className="text-slate-500">{stagiaire.universite || ""} — {stagiaire.filiere || ""}</p>
                      <p className="text-sm text-slate-400 mt-1">{stagiaire.sujet_stage}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6 mb-8">
                    <div className="rounded-lg border border-slate-200 p-4">
                      <p className="text-xs font-semibold uppercase text-slate-400 mb-2">Informations</p>
                      <div className="space-y-1.5 text-sm">
                        <p><span className="text-slate-400">Email :</span> {stagiaire.email}</p>
                        <p><span className="text-slate-400">Département :</span> {stagiaire.departements?.nom || "—"}</p>
                        <p><span className="text-slate-400">Niveau :</span> {stagiaire.niveau_etudes || "—"}</p>
                        <p><span className="text-slate-400">Encadrant :</span> {stagiaire.profiles?.nom_complet || "—"}</p>
                      </div>
                    </div>
                    <div className="rounded-lg border border-slate-200 p-4">
                      <p className="text-xs font-semibold uppercase text-slate-400 mb-2">Période & Performance</p>
                      <div className="space-y-1.5 text-sm">
                        <p><span className="text-slate-400">Début :</span> {new Date(stagiaire.date_debut).toLocaleDateString("fr-FR")}</p>
                        <p><span className="text-slate-400">Fin :</span> {new Date(stagiaire.date_fin).toLocaleDateString("fr-FR")}</p>
                        <p><span className="text-slate-400">Score moyen :</span> <strong className="text-indigo-600">{avgScore > 0 ? avgScore.toFixed(1) : "N/A"}/10</strong></p>
                        <p><span className="text-slate-400">Évaluations :</span> {evaluations?.length || 0}</p>
                      </div>
                    </div>
                  </div>

                  {radarData && (
                    <div className="mb-8">
                      <p className="text-xs font-semibold uppercase text-slate-400 mb-4">Radar des Compétences</p>
                      <div className="h-[250px]">
                        <ResponsiveContainer>
                          <RadarChart data={radarData}>
                            <PolarGrid stroke="#e2e8f0" />
                            <PolarAngleAxis dataKey="critere" tick={{ fontSize: 11, fill: "#64748b" }} />
                            <Radar dataKey="score" stroke="#6366f1" fill="#6366f1" fillOpacity={0.2} />
                          </RadarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  )}

                  {!radarData && (
                    <div className="text-center py-10 text-slate-400">
                      <p>Aucune évaluation disponible pour ce stagiaire.</p>
                    </div>
                  )}
                </>
              )}

              {selectedType === "individuel" && !stagiaire && (
                <div className="text-center py-20 text-slate-400">
                  <p className="text-lg font-medium">Sélectionnez un stagiaire pour générer le rapport</p>
                </div>
              )}

              {/* Projet */}
              {selectedType === "projet" && projet && (
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 mb-2">{projet.titre}</h2>
                  <p className="text-slate-500 mb-6">{projet.description}</p>
                  <div className="grid grid-cols-2 gap-6 mb-6">
                    <div className="rounded-lg border border-slate-200 p-4">
                      <p className="text-xs font-semibold uppercase text-slate-400 mb-2">Détails</p>
                      <div className="space-y-1.5 text-sm">
                        <p><span className="text-slate-400">Département :</span> {projet.departements?.nom || "—"}</p>
                        <p><span className="text-slate-400">Superviseur :</span> {projet.profiles?.nom_complet || "—"}</p>
                        <p><span className="text-slate-400">Priorité :</span> {projet.priorite}</p>
                        <p><span className="text-slate-400">Statut :</span> {projet.statut}</p>
                      </div>
                    </div>
                    <div className="rounded-lg border border-slate-200 p-4">
                      <p className="text-xs font-semibold uppercase text-slate-400 mb-2">Progression</p>
                      <div className="space-y-1.5 text-sm">
                        <p><span className="text-slate-400">Début :</span> {new Date(projet.date_debut).toLocaleDateString("fr-FR")}</p>
                        <p><span className="text-slate-400">Échéance :</span> {new Date(projet.echeance).toLocaleDateString("fr-FR")}</p>
                        <p><span className="text-slate-400">Avancement :</span> <strong className="text-indigo-600">{projet.avancement || 0}%</strong></p>
                      </div>
                    </div>
                  </div>
                  {(projet.tags || []).length > 0 && (
                    <div>
                      <p className="text-xs font-semibold uppercase text-slate-400 mb-2">Technologies</p>
                      <div className="flex flex-wrap gap-2">
                        {(projet.tags || []).map(t => (
                          <span key={t} className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">{t}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {selectedType === "projet" && !projet && (
                <div className="text-center py-20 text-slate-400">
                  <p className="text-lg font-medium">Sélectionnez un projet pour générer le rapport</p>
                </div>
              )}

              {/* Performance */}
              {selectedType === "performance" && (
                <div>
                  <h2 className="text-xl font-bold text-slate-900 mb-6">Classement des stagiaires</h2>
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-200">
                        <th className="text-left py-2 text-slate-400 text-xs uppercase">#</th>
                        <th className="text-left py-2 text-slate-400 text-xs uppercase">Stagiaire</th>
                        <th className="text-left py-2 text-slate-400 text-xs uppercase">Université</th>
                        <th className="text-left py-2 text-slate-400 text-xs uppercase">Département</th>
                        <th className="text-left py-2 text-slate-400 text-xs uppercase">Statut</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(stagiaires || []).map((s, i) => (
                        <tr key={s.id} className="border-b border-slate-100">
                          <td className="py-2 font-bold text-indigo-600">{i + 1}</td>
                          <td className="py-2 font-medium">{s.nom_complet}</td>
                          <td className="py-2 text-slate-500">{s.universite || "—"}</td>
                          <td className="py-2 text-slate-500">{s.departements?.nom || "—"}</td>
                          <td className="py-2 text-slate-500">{s.statut || "actif"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Synthese */}
              {selectedType === "synthese" && (
                <div>
                  <h2 className="text-xl font-bold text-slate-900 mb-6">Synthèse Globale</h2>
                  <div className="grid grid-cols-3 gap-4 mb-8">
                    <div className="rounded-lg bg-indigo-50 p-4 text-center">
                      <p className="text-3xl font-bold text-indigo-600">{(stagiaires || []).length}</p>
                      <p className="text-xs text-slate-500 mt-1">Stagiaires</p>
                    </div>
                    <div className="rounded-lg bg-emerald-50 p-4 text-center">
                      <p className="text-3xl font-bold text-emerald-600">{(projets || []).length}</p>
                      <p className="text-xs text-slate-500 mt-1">Projets</p>
                    </div>
                    <div className="rounded-lg bg-amber-50 p-4 text-center">
                      <p className="text-3xl font-bold text-amber-600">{(projets || []).filter(p => p.statut !== "termine").length}</p>
                      <p className="text-xs text-slate-500 mt-1">Projets actifs</p>
                    </div>
                  </div>
                  <h3 className="font-semibold text-slate-700 mb-3">Projets en cours</h3>
                  <table className="w-full text-sm mb-6">
                    <thead>
                      <tr className="border-b border-slate-200">
                        <th className="text-left py-2 text-slate-400 text-xs uppercase">Projet</th>
                        <th className="text-left py-2 text-slate-400 text-xs uppercase">Avancement</th>
                        <th className="text-left py-2 text-slate-400 text-xs uppercase">Échéance</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(projets || []).filter(p => p.statut !== "termine").map(p => (
                        <tr key={p.id} className="border-b border-slate-100">
                          <td className="py-2 font-medium">{p.titre}</td>
                          <td className="py-2">
                            <div className="flex items-center gap-2">
                              <div className="h-2 w-24 rounded-full bg-slate-200">
                                <div className="h-2 rounded-full bg-indigo-500" style={{ width: `${p.avancement || 0}%` }} />
                              </div>
                              <span className="text-xs text-slate-500">{p.avancement || 0}%</span>
                            </div>
                          </td>
                          <td className="py-2 text-slate-500">{new Date(p.echeance).toLocaleDateString("fr-FR")}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
