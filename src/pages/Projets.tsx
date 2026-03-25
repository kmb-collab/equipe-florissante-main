import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Plus, LayoutList, Columns3, MoreHorizontal, Calendar, Download, Pencil, Trash2, FileSpreadsheet, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusBadge, PriorityBadge } from "@/components/shared/StatusBadge";
import { ProgressBar } from "@/components/shared/ProgressBar";
import { useProjets, useDepartements, useCreateProjet, useUpdateProjet, useDeleteProjet } from "@/hooks/use-supabase-data";
import { useAuth } from "@/contexts/AuthContext";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { exportToCSV, exportToPDF } from "@/lib/export-utils";

type ProjetStatut = "a_faire" | "en_cours" | "en_revision" | "termine";

type ProjetFormData = {
  titre: string; description: string; priorite: string; departement_id: string;
  date_debut: string; echeance: string; tags: string; statut: string;
};

const emptyForm: ProjetFormData = {
  titre: "", description: "", priorite: "moyenne", departement_id: "",
  date_debut: "", echeance: "", tags: "", statut: "a_faire",
};

const kanbanColumns: { key: ProjetStatut; label: string; accent: string }[] = [
  { key: "a_faire", label: "À faire", accent: "border-info/30" },
  { key: "en_cours", label: "En cours", accent: "border-primary/30" },
  { key: "en_revision", label: "En révision", accent: "border-warning/30" },
  { key: "termine", label: "Terminé", accent: "border-success/30" },
];

function ProjetDrawer({ open, onOpenChange, editData }: {
  open: boolean; onOpenChange: (v: boolean) => void;
  editData?: { id: string; form: ProjetFormData } | null;
}) {
  const { data: departements } = useDepartements();
  const createProjet = useCreateProjet();
  const updateProjet = useUpdateProjet();
  const { user } = useAuth();
  const isEdit = !!editData;

  const [form, setForm] = useState<ProjetFormData>(editData?.form || emptyForm);
  const update = (key: string, val: string) => setForm(prev => ({ ...prev, [key]: val }));

  useEffect(() => { setForm(editData?.form || emptyForm); }, [editData, open]);

  const handleSave = () => {
    if (!form.titre || !form.date_debut || !form.echeance) return;
    const payload = {
      titre: form.titre,
      description: form.description || null,
      priorite: form.priorite,
      departement_id: form.departement_id || null,
      date_debut: form.date_debut,
      echeance: form.echeance,
      tags: form.tags ? form.tags.split(",").map(t => t.trim()) : null,
    };

    if (isEdit) {
      updateProjet.mutate({ id: editData.id, ...payload, statut: form.statut }, {
        onSuccess: () => onOpenChange(false),
      });
    } else {
      createProjet.mutate({ ...payload, created_by: user?.id || null }, {
        onSuccess: () => { onOpenChange(false); setForm(emptyForm); },
      });
    }
  };

  const isPending = isEdit ? updateProjet.isPending : createProjet.isPending;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-[600px] overflow-y-auto bg-background border-border">
        <SheetHeader><SheetTitle className="text-foreground">{isEdit ? "Modifier le projet" : "Créer un projet"}</SheetTitle></SheetHeader>
        <div className="mt-6 space-y-4">
          <div><Label className="text-xs text-muted-foreground">Titre</Label><Input className="mt-1 bg-surface border-border" value={form.titre} onChange={e => update("titre", e.target.value)} /></div>
          <div><Label className="text-xs text-muted-foreground">Description</Label><Textarea className="mt-1 bg-surface border-border min-h-[80px]" value={form.description} onChange={e => update("description", e.target.value)} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs text-muted-foreground">Priorité</Label>
              <Select value={form.priorite} onValueChange={v => update("priorite", v)}>
                <SelectTrigger className="mt-1 bg-surface border-border"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="faible">Faible</SelectItem>
                  <SelectItem value="moyenne">Moyenne</SelectItem>
                  <SelectItem value="elevee">Élevée</SelectItem>
                  <SelectItem value="critique">Critique</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Département</Label>
              <Select value={form.departement_id} onValueChange={v => update("departement_id", v)}>
                <SelectTrigger className="mt-1 bg-surface border-border"><SelectValue placeholder="Sélectionner" /></SelectTrigger>
                <SelectContent>{departements?.map(d => <SelectItem key={d.id} value={d.id}>{d.nom}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          {isEdit && (
            <div>
              <Label className="text-xs text-muted-foreground">Statut</Label>
              <Select value={form.statut} onValueChange={v => update("statut", v)}>
                <SelectTrigger className="mt-1 bg-surface border-border"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="a_faire">À faire</SelectItem>
                  <SelectItem value="en_cours">En cours</SelectItem>
                  <SelectItem value="en_revision">En révision</SelectItem>
                  <SelectItem value="termine">Terminé</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div><Label className="text-xs text-muted-foreground">Date de début</Label><Input type="date" className="mt-1 bg-surface border-border" value={form.date_debut} onChange={e => update("date_debut", e.target.value)} /></div>
            <div><Label className="text-xs text-muted-foreground">Échéance</Label><Input type="date" className="mt-1 bg-surface border-border" value={form.echeance} onChange={e => update("echeance", e.target.value)} /></div>
          </div>
          <div><Label className="text-xs text-muted-foreground">Tags (séparés par des virgules)</Label><Input className="mt-1 bg-surface border-border" placeholder="React, Node.js, PostgreSQL" value={form.tags} onChange={e => update("tags", e.target.value)} /></div>
        </div>
        <div className="mt-8 flex gap-3">
          <Button variant="outline" className="flex-1" onClick={() => onOpenChange(false)}>Annuler</Button>
          <Button className="flex-1" onClick={handleSave} disabled={isPending}>
            {isPending ? "Enregistrement..." : isEdit ? "Mettre à jour" : "Créer"}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

const projetExportColumns = [
  { header: "Titre", accessor: (r: any) => r.titre },
  { header: "Description", accessor: (r: any) => r.description || "" },
  { header: "Département", accessor: (r: any) => r.departements?.nom || "" },
  { header: "Priorité", accessor: (r: any) => r.priorite || "" },
  { header: "Statut", accessor: (r: any) => r.statut || "" },
  { header: "Avancement", accessor: (r: any) => `${r.avancement || 0}%` },
  { header: "Date début", accessor: (r: any) => r.date_debut ? new Date(r.date_debut).toLocaleDateString("fr-FR") : "" },
  { header: "Échéance", accessor: (r: any) => r.echeance ? new Date(r.echeance).toLocaleDateString("fr-FR") : "" },
  { header: "Tags", accessor: (r: any) => (r.tags || []).join(", ") },
];

export default function Projets() {
  const navigate = useNavigate();
  const [view, setView] = useState<"kanban" | "table">("kanban");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editData, setEditData] = useState<{ id: string; form: ProjetFormData } | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const { data: projets, isLoading } = useProjets();
  const deleteProjet = useDeleteProjet();
  const updateProjet = useUpdateProjet();
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverCol, setDragOverCol] = useState<string | null>(null);

  const projetsList = projets || [];

  const handleDragStart = (e: React.DragEvent, projetId: string) => {
    setDraggedId(projetId);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", projetId);
  };

  const handleDragOver = (e: React.DragEvent, colKey: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setDragOverCol(colKey);
  };

  const handleDragLeave = () => {
    setDragOverCol(null);
  };

  const handleDrop = (e: React.DragEvent, newStatut: ProjetStatut) => {
    e.preventDefault();
    const projetId = e.dataTransfer.getData("text/plain") || draggedId;
    setDraggedId(null);
    setDragOverCol(null);
    if (!projetId) return;
    const projet = projetsList.find(p => p.id === projetId);
    if (!projet || projet.statut === newStatut) return;
    updateProjet.mutate({ id: projetId, statut: newStatut });
  };

  const handleDragEnd = () => {
    setDraggedId(null);
    setDragOverCol(null);
  };

  const openEdit = (p: any) => {
    setEditData({
      id: p.id,
      form: {
        titre: p.titre, description: p.description || "",
        priorite: p.priorite || "moyenne", departement_id: p.departement_id || "",
        date_debut: p.date_debut, echeance: p.echeance,
        tags: (p.tags || []).join(", "), statut: p.statut || "a_faire",
      },
    });
    setDrawerOpen(true);
  };

  const handleDelete = () => {
    if (deleteId) {
      deleteProjet.mutate(deleteId, { onSuccess: () => setDeleteId(null) });
    }
  };

  const ProjetContextMenu = ({ projet, children }: { projet: any; children?: React.ReactNode }) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild onClick={e => e.stopPropagation()}>
        {children || (
          <button className="rounded-md p-1.5 text-muted-foreground hover:bg-muted"><MoreHorizontal className="h-4 w-4" /></button>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" onClick={e => e.stopPropagation()}>
        <DropdownMenuItem onClick={() => openEdit(projet)}><Pencil className="h-4 w-4 mr-2" />Modifier</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => setDeleteId(projet.id)}>
          <Trash2 className="h-4 w-4 mr-2" />Supprimer
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  if (isLoading) {
    return (
      <div className="space-y-6 animate-fade-in-up">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-4 gap-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-64 w-full" />)}</div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex items-center justify-between">
        <div>
          <h1>Projets <span className="text-muted-foreground font-normal text-xl">({projetsList.length})</span></h1>
          <p className="text-sm text-muted-foreground mt-1">Suivez l'avancement de tous vos projets</p>
        </div>
        <div className="flex items-center gap-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm"><Download className="h-4 w-4 mr-1" />Exporter</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => exportToCSV("projets", projetExportColumns, projetsList)}>
                <FileSpreadsheet className="h-4 w-4 mr-2" />Export CSV
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => exportToPDF("Liste des projets", projetExportColumns, projetsList)}>
                <FileText className="h-4 w-4 mr-2" />Export PDF
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <div className="flex items-center gap-1 rounded-lg border border-border p-0.5">
            <button onClick={() => setView("kanban")} className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${view === "kanban" ? "bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground"}`}>
              <Columns3 className="h-4 w-4 inline mr-1" />Kanban
            </button>
            <button onClick={() => setView("table")} className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${view === "table" ? "bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground"}`}>
              <LayoutList className="h-4 w-4 inline mr-1" />Tableau
            </button>
          </div>
          <Button onClick={() => { setEditData(null); setDrawerOpen(true); }}><Plus className="h-4 w-4" /> Créer</Button>
        </div>
      </div>

      {view === "kanban" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {kanbanColumns.map(col => {
            const colProjects = projetsList.filter(p => p.statut === col.key);
            const isOver = dragOverCol === col.key;
            return (
              <div
                key={col.key}
                className={`rounded-xl border-t-2 ${col.accent} bg-surface/50 p-3 transition-all ${isOver ? "ring-2 ring-primary/40 bg-primary/5" : ""}`}
                onDragOver={e => handleDragOver(e, col.key)}
                onDragLeave={handleDragLeave}
                onDrop={e => handleDrop(e, col.key)}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold">{col.label}</h3>
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-muted text-[10px] font-bold text-muted-foreground">{colProjects.length}</span>
                  </div>
                </div>
                <div className="space-y-3 min-h-[60px]">
                  {colProjects.map((p, i) => (
                    <div
                      key={p.id}
                      draggable
                      onDragStart={(e: React.DragEvent<HTMLDivElement>) => handleDragStart(e, p.id)}
                      onDragEnd={handleDragEnd}
                      className={`group rounded-xl border border-border bg-card p-4 shadow-card transition-all hover:border-border-active hover:shadow-card-hover cursor-grab active:cursor-grabbing ${draggedId === p.id ? "opacity-40 scale-95" : ""}`}
                      onClick={() => { if (!draggedId) navigate(`/projets/${p.id}`); }}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="text-sm font-semibold leading-snug">{p.titre}</h4>
                        <ProjetContextMenu projet={p}>
                          <button className="text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100 transition-opacity">
                            <MoreHorizontal className="h-4 w-4" />
                          </button>
                        </ProjetContextMenu>
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{p.description}</p>
                      <div className="flex flex-wrap gap-1.5 mb-3">
                        <PriorityBadge priority={p.priorite || "moyenne"} />
                        {(p.tags || []).slice(0, 2).map(t => (
                          <span key={t} className="rounded-md bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">{t}</span>
                        ))}
                      </div>
                      <ProgressBar value={p.avancement || 0} size="sm" showLabel />
                      <div className="mt-3 flex items-center justify-end">
                        <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                          <Calendar className="h-3 w-3" />
                          {new Date(p.echeance).toLocaleDateString("fr-FR", { day: "2-digit", month: "short" })}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-xl border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-surface">
                {["Projet", "Département", "Priorité", "Avancement", "Échéance", "Statut", ""].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {projetsList.map((p, i) => (
                <motion.tr key={p.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                  className="border-b border-border/50 hover:bg-card-hover transition-colors cursor-pointer"
                  onClick={() => navigate(`/projets/${p.id}`)}>
                  <td className="px-4 py-3">
                    <p className="font-medium">{p.titre}</p>
                    <p className="text-xs text-muted-foreground line-clamp-1">{p.description}</p>
                  </td>
                  <td className="px-4 py-3 text-sm">{p.departements?.nom || "—"}</td>
                  <td className="px-4 py-3"><PriorityBadge priority={p.priorite || "moyenne"} /></td>
                  <td className="px-4 py-3 w-32"><ProgressBar value={p.avancement || 0} size="sm" showLabel /></td>
                  <td className="px-4 py-3 text-sm">{new Date(p.echeance).toLocaleDateString("fr-FR")}</td>
                  <td className="px-4 py-3"><StatusBadge status={p.statut || "a_faire"} /></td>
                  <td className="px-4 py-3"><ProjetContextMenu projet={p} /></td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </motion.div>
      )}

      <ProjetDrawer open={drawerOpen} onOpenChange={v => { setDrawerOpen(v); if (!v) setEditData(null); }} editData={editData} />

      <AlertDialog open={!!deleteId} onOpenChange={v => !v && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmer la suppression</AlertDialogTitle>
            <AlertDialogDescription>Cette action est irréversible. Le projet et toutes ses données associées seront supprimés.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              {deleteProjet.isPending ? "Suppression..." : "Supprimer"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
