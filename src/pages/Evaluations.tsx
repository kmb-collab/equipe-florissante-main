import { useState } from "react";
import { motion } from "framer-motion";
import { Plus, Star, ClipboardList, TrendingUp, Download, FileSpreadsheet, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/shared/Avatar";
import { KPICard } from "@/components/shared/KPICard";
import { useEvaluations, useStagiaires, useProjets, useCreateEvaluation } from "@/hooks/use-supabase-data";
import { useAuth } from "@/contexts/AuthContext";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Skeleton } from "@/components/ui/skeleton";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { exportToCSV, exportToPDF } from "@/lib/export-utils";

const criteres = [
  { key: "score_technique", label: "Compétences Techniques", desc: "Maîtrise des outils et langages du projet" },
  { key: "score_qualite", label: "Qualité du Travail", desc: "Rigueur, propreté du code, respect des standards" },
  { key: "score_delais", label: "Respect des Délais", desc: "Capacité à livrer dans les temps impartis" },
  { key: "score_communication", label: "Communication & Reporting", desc: "Clarté des échanges et comptes rendus" },
  { key: "score_initiative", label: "Initiative & Autonomie", desc: "Proactivité et capacité à travailler seul" },
  { key: "score_equipe", label: "Travail en Équipe", desc: "Collaboration et entraide" },
  { key: "score_assiduite", label: "Assiduité & Ponctualité", desc: "Présence et respect des horaires" },
  { key: "score_progression", label: "Progression & Apprentissage", desc: "Évolution et montée en compétences" },
];

const recommandationLabels: Record<string, { label: string; color: string }> = {
  embaucher: { label: "À embaucher", color: "text-success" },
  recommander: { label: "À recommander", color: "text-primary" },
  neutre: { label: "Neutre", color: "text-muted-foreground" },
  non_recommande: { label: "Non recommandé", color: "text-destructive" },
};

function EvalDrawer({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const { data: stagiaires } = useStagiaires();
  const { data: projets } = useProjets();
  const createEvaluation = useCreateEvaluation();
  const { user } = useAuth();

  const [stagiaireId, setStagiaireId] = useState("");
  const [projetId, setProjetId] = useState("");
  const [scores, setScores] = useState<number[]>(criteres.map(() => 5));
  const [recommandation, setRecommandation] = useState("neutre");
  const [commentaires, setCommentaires] = useState("");

  const globalScore = scores.reduce((a, b) => a + b, 0) / scores.length;
  const mention = globalScore < 5 ? "Insuffisant" : globalScore < 6 ? "Passable" : globalScore < 7 ? "Bien" : globalScore < 8.5 ? "Très Bien" : "Excellent";
  const scoreColor = globalScore < 5 ? "text-destructive" : globalScore < 7 ? "text-warning" : "text-success";

  const handleSave = () => {
    if (!stagiaireId || !user?.id) return;
    const scoreMap: Record<string, number> = {};
    criteres.forEach((c, i) => { scoreMap[c.key] = scores[i]; });

    createEvaluation.mutate({
      stagiaire_id: stagiaireId,
      evaluateur_id: user.id,
      projet_id: projetId || null,
      score_technique: scoreMap.score_technique,
      score_qualite: scoreMap.score_qualite,
      score_delais: scoreMap.score_delais,
      score_communication: scoreMap.score_communication,
      score_initiative: scoreMap.score_initiative,
      score_equipe: scoreMap.score_equipe,
      score_assiduite: scoreMap.score_assiduite,
      score_progression: scoreMap.score_progression,
      score_global: Math.round(globalScore * 10) / 10,
      recommandation,
      commentaires: commentaires || null,
    }, {
      onSuccess: () => {
        onOpenChange(false);
        setScores(criteres.map(() => 5));
        setStagiaireId("");
        setProjetId("");
        setRecommandation("neutre");
        setCommentaires("");
      },
    });
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-[640px] overflow-y-auto bg-background border-border">
        <SheetHeader>
          <SheetTitle className="text-foreground">Nouvelle évaluation</SheetTitle>
        </SheetHeader>
        <div className="mt-6 space-y-6">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs text-muted-foreground">Stagiaire</Label>
              <Select value={stagiaireId} onValueChange={setStagiaireId}>
                <SelectTrigger className="mt-1 bg-surface border-border"><SelectValue placeholder="Sélectionner" /></SelectTrigger>
                <SelectContent>{(stagiaires || []).filter(s => s.statut !== "termine").map(s => <SelectItem key={s.id} value={s.id}>{s.nom_complet}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Projet</Label>
              <Select value={projetId} onValueChange={setProjetId}>
                <SelectTrigger className="mt-1 bg-surface border-border"><SelectValue placeholder="Sélectionner" /></SelectTrigger>
                <SelectContent>{(projets || []).filter(p => p.statut !== "termine").map(p => <SelectItem key={p.id} value={p.id}>{p.titre}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center justify-center gap-4 rounded-xl border border-border bg-surface p-5">
            <div className={`flex h-20 w-20 items-center justify-center rounded-full border-4 ${scoreColor} border-current`}>
              <span className="text-2xl font-extrabold">{globalScore.toFixed(1)}</span>
            </div>
            <div>
              <p className={`text-lg font-bold ${scoreColor}`}>{mention}</p>
              <p className="text-sm text-muted-foreground">Score global calculé</p>
            </div>
          </div>

          <div className="space-y-5">
            {criteres.map((c, i) => (
              <div key={c.key}>
                <div className="flex items-center justify-between mb-1">
                  <div>
                    <p className="text-sm font-medium">{c.label}</p>
                    <p className="text-[11px] text-muted-foreground italic">{c.desc}</p>
                  </div>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/15 text-sm font-bold text-primary">{scores[i]}</span>
                </div>
                <Slider min={1} max={10} step={1} value={[scores[i]]} onValueChange={([v]) => setScores(prev => { const n = [...prev]; n[i] = v; return n; })} className="mt-2" />
              </div>
            ))}
          </div>

          <div>
            <p className="label-upper mb-3">Recommandation finale</p>
            <RadioGroup value={recommandation} onValueChange={setRecommandation} className="grid grid-cols-2 gap-2">
              {Object.entries(recommandationLabels).map(([k, v]) => (
                <Label key={k} className={`flex items-center gap-2 rounded-lg border border-border px-3 py-2.5 cursor-pointer transition-colors ${recommandation === k ? "border-primary bg-primary/10" : "hover:bg-muted"}`}>
                  <RadioGroupItem value={k} />
                  <span className={`text-sm font-medium ${v.color}`}>{v.label}</span>
                </Label>
              ))}
            </RadioGroup>
          </div>

          <div>
            <Label className="text-xs text-muted-foreground">Commentaires</Label>
            <Textarea placeholder="Points forts observés, axes d'amélioration..." className="mt-1 bg-surface border-border min-h-[100px]" value={commentaires} onChange={e => setCommentaires(e.target.value)} />
          </div>
        </div>
        <div className="mt-6 flex gap-3">
          <Button variant="outline" className="flex-1" onClick={() => onOpenChange(false)}>Annuler</Button>
          <Button className="flex-1" onClick={handleSave} disabled={createEvaluation.isPending || !stagiaireId}>
            {createEvaluation.isPending ? "Enregistrement..." : "Enregistrer"}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

const evalExportColumns = [
  { header: "Stagiaire", accessor: (r: any) => r.stagiaires?.nom_complet || "" },
  { header: "Projet", accessor: (r: any) => r.projets?.titre || "" },
  { header: "Évaluateur", accessor: (r: any) => r.profiles?.nom_complet || "" },
  { header: "Date", accessor: (r: any) => r.created_at ? new Date(r.created_at).toLocaleDateString("fr-FR") : "" },
  { header: "Score global", accessor: (r: any) => Number(r.score_global || 0).toFixed(1) },
  { header: "Technique", accessor: (r: any) => r.score_technique ?? "" },
  { header: "Qualité", accessor: (r: any) => r.score_qualite ?? "" },
  { header: "Délais", accessor: (r: any) => r.score_delais ?? "" },
  { header: "Communication", accessor: (r: any) => r.score_communication ?? "" },
  { header: "Initiative", accessor: (r: any) => r.score_initiative ?? "" },
  { header: "Équipe", accessor: (r: any) => r.score_equipe ?? "" },
  { header: "Assiduité", accessor: (r: any) => r.score_assiduite ?? "" },
  { header: "Progression", accessor: (r: any) => r.score_progression ?? "" },
  { header: "Recommandation", accessor: (r: any) => recommandationLabels[r.recommandation || "neutre"]?.label || "" },
];

export default function Evaluations() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { data: evaluations, isLoading } = useEvaluations();

  const evalList = evaluations || [];
  const avgScore = evalList.length > 0
    ? evalList.reduce((sum, e) => sum + (Number(e.score_global) || 0), 0) / evalList.length
    : 0;

  if (isLoading) {
    return (
      <div className="space-y-6 animate-fade-in-up">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-3 gap-4">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24" />)}</div>
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex items-center justify-between">
        <div>
          <h1>Évaluations</h1>
          <p className="text-sm text-muted-foreground mt-1">Évaluez les performances de vos stagiaires</p>
        </div>
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm"><Download className="h-4 w-4 mr-1" />Exporter</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => exportToCSV("evaluations", evalExportColumns, evalList)}>
                <FileSpreadsheet className="h-4 w-4 mr-2" />Export CSV
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => exportToPDF("Liste des évaluations", evalExportColumns, evalList)}>
                <FileText className="h-4 w-4 mr-2" />Export PDF
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button onClick={() => setDrawerOpen(true)}><Plus className="h-4 w-4" /> Nouvelle évaluation</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KPICard title="Total évaluations" value={evalList.length} icon={<ClipboardList className="h-6 w-6 text-primary-foreground" />} colorClass="bg-primary/20" delay={0} />
        <KPICard title="Score moyen global" value={Math.round(avgScore * 10) / 10} suffix="" icon={<Star className="h-6 w-6 text-warning-foreground" />} colorClass="bg-warning/20" delay={1} />
        <KPICard title="Ce mois" value={evalList.filter(e => { const d = new Date(e.created_at || ""); const now = new Date(); return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear(); }).length} icon={<TrendingUp className="h-6 w-6 text-accent-foreground" />} colorClass="bg-accent/20" delay={2} />
      </div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-xl border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-surface">
              {["Stagiaire", "Projet", "Évaluateur", "Date", "Score", "Recommandation"].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {evalList.map((e, i) => (
              <motion.tr key={e.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }}
                className="border-b border-border/50 hover:bg-card-hover transition-colors cursor-pointer">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <UserAvatar name={e.stagiaires?.nom_complet || "?"} size="sm" />
                    <span className="font-medium">{e.stagiaires?.nom_complet || "—"}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-muted-foreground">{e.projets?.titre || "—"}</td>
                <td className="px-4 py-3 text-muted-foreground">{e.profiles?.nom_complet || "—"}</td>
                <td className="px-4 py-3 text-muted-foreground">{e.created_at ? new Date(e.created_at).toLocaleDateString("fr-FR") : "—"}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    <Star className="h-3.5 w-3.5 fill-warning text-warning" />
                    <span className="font-bold">{Number(e.score_global || 0).toFixed(1)}</span>
                    <span className="text-xs text-muted-foreground">/10</span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className={`text-sm font-medium ${recommandationLabels[e.recommandation || "neutre"]?.color || ""}`}>
                    {recommandationLabels[e.recommandation || "neutre"]?.label || "—"}
                  </span>
                </td>
              </motion.tr>
            ))}
            {evalList.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">Aucune évaluation pour le moment.</td></tr>
            )}
          </tbody>
        </table>
      </motion.div>

      <EvalDrawer open={drawerOpen} onOpenChange={setDrawerOpen} />
    </div>
  );
}
