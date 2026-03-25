import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Plus, Search, LayoutGrid, LayoutList, MoreHorizontal, Download, Pencil, Trash2, FileSpreadsheet, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { UserAvatar } from "@/components/shared/Avatar";
import { ProgressBar } from "@/components/shared/ProgressBar";
import { useStagiaires, useDepartements, useCreateStagiaire, useUpdateStagiaire, useDeleteStagiaire } from "@/hooks/use-supabase-data";
import { useAuth } from "@/contexts/AuthContext";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { exportToCSV, exportToPDF } from "@/lib/export-utils";

type StagiaireFormData = {
  prenom: string; nom: string; email: string; telephone: string;
  universite: string; filiere: string; niveau_etudes: string;
  departement_id: string; date_debut: string; date_fin: string; sujet_stage: string;
};

const emptyForm: StagiaireFormData = {
  prenom: "", nom: "", email: "", telephone: "",
  universite: "", filiere: "", niveau_etudes: "",
  departement_id: "", date_debut: "", date_fin: "", sujet_stage: "",
};

function StagiaireDrawer({ open, onOpenChange, editData }: {
  open: boolean; onOpenChange: (v: boolean) => void;
  editData?: { id: string; form: StagiaireFormData } | null;
}) {
  const { data: departements } = useDepartements();
  const createStagiaire = useCreateStagiaire();
  const updateStagiaire = useUpdateStagiaire();
  const { user } = useAuth();
  const isEdit = !!editData;

  const [form, setForm] = useState<StagiaireFormData>(editData?.form || emptyForm);

  const update = (key: string, val: string) => setForm(prev => ({ ...prev, [key]: val }));

  // Reset form when editData changes
  useEffect(() => {
    setForm(editData?.form || emptyForm);
  }, [editData, open]);

  const handleSave = () => {
    if (!form.prenom || !form.nom || !form.email || !form.date_debut || !form.date_fin) return;
    const payload = {
      nom_complet: `${form.prenom} ${form.nom}`.trim(),
      email: form.email,
      telephone: form.telephone || null,
      universite: form.universite || null,
      filiere: form.filiere || null,
      niveau_etudes: form.niveau_etudes || null,
      departement_id: form.departement_id || null,
      date_debut: form.date_debut,
      date_fin: form.date_fin,
      sujet_stage: form.sujet_stage || null,
    };

    if (isEdit) {
      updateStagiaire.mutate({ id: editData.id, ...payload }, {
        onSuccess: () => { onOpenChange(false); },
      });
    } else {
      createStagiaire.mutate({ ...payload, created_by: user?.id || null }, {
        onSuccess: () => { onOpenChange(false); setForm(emptyForm); },
      });
    }
  };

  const isPending = isEdit ? updateStagiaire.isPending : createStagiaire.isPending;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-[600px] overflow-y-auto bg-background border-border">
        <SheetHeader>
          <SheetTitle className="text-foreground">{isEdit ? "Modifier le stagiaire" : "Ajouter un stagiaire"}</SheetTitle>
        </SheetHeader>
        <div className="mt-6 space-y-6">
          <div>
            <p className="label-upper mb-3">Informations personnelles</p>
            <div className="grid grid-cols-2 gap-3">
              <div><Label className="text-xs text-muted-foreground">Prénom</Label><Input placeholder="ex: Aminata" className="mt-1 bg-surface border-border" value={form.prenom} onChange={e => update("prenom", e.target.value)} /></div>
              <div><Label className="text-xs text-muted-foreground">Nom</Label><Input placeholder="ex: Diallo" className="mt-1 bg-surface border-border" value={form.nom} onChange={e => update("nom", e.target.value)} /></div>
            </div>
            <div className="mt-3"><Label className="text-xs text-muted-foreground">Email</Label><Input type="email" placeholder="email@universite.fr" className="mt-1 bg-surface border-border" value={form.email} onChange={e => update("email", e.target.value)} /></div>
            <div className="mt-3"><Label className="text-xs text-muted-foreground">Téléphone</Label><Input placeholder="+33 6 12 34 56 78" className="mt-1 bg-surface border-border" value={form.telephone} onChange={e => update("telephone", e.target.value)} /></div>
          </div>
          <div>
            <p className="label-upper mb-3">Informations académiques</p>
            <div><Label className="text-xs text-muted-foreground">Université / École</Label><Input placeholder="ex: Paris-Saclay" className="mt-1 bg-surface border-border" value={form.universite} onChange={e => update("universite", e.target.value)} /></div>
            <div className="mt-3"><Label className="text-xs text-muted-foreground">Filière</Label><Input placeholder="ex: Informatique" className="mt-1 bg-surface border-border" value={form.filiere} onChange={e => update("filiere", e.target.value)} /></div>
            <div className="mt-3">
              <Label className="text-xs text-muted-foreground">Niveau d'études</Label>
              <Select value={form.niveau_etudes} onValueChange={v => update("niveau_etudes", v)}>
                <SelectTrigger className="mt-1 bg-surface border-border"><SelectValue placeholder="Sélectionner" /></SelectTrigger>
                <SelectContent>{["Bac+2", "Bac+3", "Master 1", "Master 2", "Bac+5", "Doctorat"].map(n => <SelectItem key={n} value={n}>{n}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <p className="label-upper mb-3">Informations du stage</p>
            <div>
              <Label className="text-xs text-muted-foreground">Département</Label>
              <Select value={form.departement_id} onValueChange={v => update("departement_id", v)}>
                <SelectTrigger className="mt-1 bg-surface border-border"><SelectValue placeholder="Sélectionner" /></SelectTrigger>
                <SelectContent>{departements?.map(d => <SelectItem key={d.id} value={d.id}>{d.nom}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3 mt-3">
              <div><Label className="text-xs text-muted-foreground">Date de début</Label><Input type="date" className="mt-1 bg-surface border-border" value={form.date_debut} onChange={e => update("date_debut", e.target.value)} /></div>
              <div><Label className="text-xs text-muted-foreground">Date de fin</Label><Input type="date" className="mt-1 bg-surface border-border" value={form.date_fin} onChange={e => update("date_fin", e.target.value)} /></div>
            </div>
            <div className="mt-3"><Label className="text-xs text-muted-foreground">Sujet du stage</Label><Textarea placeholder="Décrivez le sujet du stage..." className="mt-1 bg-surface border-border min-h-[80px]" value={form.sujet_stage} onChange={e => update("sujet_stage", e.target.value)} /></div>
          </div>
        </div>
        <div className="mt-8 flex gap-3">
          <Button variant="outline" className="flex-1" onClick={() => onOpenChange(false)}>Annuler</Button>
          <Button className="flex-1" onClick={handleSave} disabled={isPending}>
            {isPending ? "Enregistrement..." : isEdit ? "Mettre à jour" : "Enregistrer"}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

const stagiaireExportColumns = [
  { header: "Nom complet", accessor: (r: any) => r.nom_complet },
  { header: "Email", accessor: (r: any) => r.email },
  { header: "Téléphone", accessor: (r: any) => r.telephone || "" },
  { header: "Université", accessor: (r: any) => r.universite || "" },
  { header: "Filière", accessor: (r: any) => r.filiere || "" },
  { header: "Département", accessor: (r: any) => r.departements?.nom || "" },
  { header: "Date début", accessor: (r: any) => r.date_debut ? new Date(r.date_debut).toLocaleDateString("fr-FR") : "" },
  { header: "Date fin", accessor: (r: any) => r.date_fin ? new Date(r.date_fin).toLocaleDateString("fr-FR") : "" },
  { header: "Statut", accessor: (r: any) => r.statut || "" },
  { header: "Sujet", accessor: (r: any) => r.sujet_stage || "" },
];

export default function Stagiaires() {
  const navigate = useNavigate();
  const [view, setView] = useState<"table" | "grid">("table");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("tous");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editData, setEditData] = useState<{ id: string; form: StagiaireFormData } | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data: stagiaires, isLoading } = useStagiaires();
  const deleteStagiaire = useDeleteStagiaire();

  const filtered = (stagiaires || []).filter(s => {
    const matchSearch = s.nom_complet.toLowerCase().includes(search.toLowerCase()) || s.email.toLowerCase().includes(search.toLowerCase()) || (s.universite || "").toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "tous" || s.statut === statusFilter;
    return matchSearch && matchStatus;
  });

  const getDuration = (start: string, end: string) => {
    const weeks = Math.round((new Date(end).getTime() - new Date(start).getTime()) / (7 * 24 * 60 * 60 * 1000));
    return `${weeks} sem.`;
  };

  const getProgress = (start: string, end: string) => {
    const total = new Date(end).getTime() - new Date(start).getTime();
    const elapsed = Date.now() - new Date(start).getTime();
    return Math.min(100, Math.max(0, Math.round((elapsed / total) * 100)));
  };

  const openEdit = (s: any) => {
    const parts = s.nom_complet.split(" ");
    setEditData({
      id: s.id,
      form: {
        prenom: parts[0] || "", nom: parts.slice(1).join(" ") || "",
        email: s.email, telephone: s.telephone || "",
        universite: s.universite || "", filiere: s.filiere || "", niveau_etudes: s.niveau_etudes || "",
        departement_id: s.departement_id || "", date_debut: s.date_debut, date_fin: s.date_fin,
        sujet_stage: s.sujet_stage || "",
      },
    });
    setDrawerOpen(true);
  };

  const handleDelete = () => {
    if (deleteId) {
      deleteStagiaire.mutate(deleteId, { onSuccess: () => setDeleteId(null) });
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6 animate-fade-in-up">
        <Skeleton className="h-10 w-64" />
        <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}</div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex items-center justify-between">
        <div>
          <h1>Stagiaires <span className="text-muted-foreground font-normal text-xl">({filtered.length})</span></h1>
          <p className="text-sm text-muted-foreground mt-1">Gérez et suivez tous vos stagiaires</p>
        </div>
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm"><Download className="h-4 w-4 mr-1" />Exporter</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => exportToCSV("stagiaires", stagiaireExportColumns, filtered)}>
                <FileSpreadsheet className="h-4 w-4 mr-2" />Export CSV
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => exportToPDF("Liste des stagiaires", stagiaireExportColumns, filtered)}>
                <FileText className="h-4 w-4 mr-2" />Export PDF
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button onClick={() => { setEditData(null); setDrawerOpen(true); }}><Plus className="h-4 w-4" /> Ajouter</Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Rechercher par nom, email, université..." className="pl-10 bg-surface border-border" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[140px] bg-surface border-border"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="tous">Tous</SelectItem>
            <SelectItem value="actif">Actif</SelectItem>
            <SelectItem value="en_attente">En attente</SelectItem>
            <SelectItem value="termine">Terminé</SelectItem>
          </SelectContent>
        </Select>
        <div className="flex items-center gap-1 rounded-lg border border-border p-0.5">
          <button onClick={() => setView("table")} className={`rounded-md p-1.5 transition-colors ${view === "table" ? "bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground"}`}><LayoutList className="h-4 w-4" /></button>
          <button onClick={() => setView("grid")} className={`rounded-md p-1.5 transition-colors ${view === "grid" ? "bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground"}`}><LayoutGrid className="h-4 w-4" /></button>
        </div>
      </div>

      {view === "table" ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-xl border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-surface">
                {["Stagiaire", "Université", "Département", "Période", "Statut", ""].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((s, i) => (
                <motion.tr key={s.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                  className="border-b border-border/50 hover:bg-card-hover transition-colors cursor-pointer"
                  onClick={() => navigate(`/stagiaires/${s.id}`)}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <UserAvatar name={s.nom_complet} size="sm" online={s.statut === "actif"} />
                      <div>
                        <p className="font-medium">{s.nom_complet}</p>
                        <p className="text-xs text-muted-foreground">{s.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-sm">{s.universite || "—"}</p>
                    <p className="text-xs text-muted-foreground">{s.filiere || ""}</p>
                  </td>
                  <td className="px-4 py-3">
                    {s.departements ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-0.5 text-[11px] font-medium">
                        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: s.departements.couleur || undefined }} />
                        {s.departements.nom}
                      </span>
                    ) : <span className="text-xs text-muted-foreground">—</span>}
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-xs">{new Date(s.date_debut).toLocaleDateString("fr-FR")} → {new Date(s.date_fin).toLocaleDateString("fr-FR")}</p>
                    <p className="text-[11px] text-muted-foreground">{getDuration(s.date_debut, s.date_fin)}</p>
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={s.statut || "actif"} /></td>
                  <td className="px-4 py-3">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild onClick={e => e.stopPropagation()}>
                        <button className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
                          <MoreHorizontal className="h-4 w-4" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" onClick={e => e.stopPropagation()}>
                        <DropdownMenuItem onClick={() => openEdit(s)}>
                          <Pencil className="h-4 w-4 mr-2" />Modifier
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => setDeleteId(s.id)}>
                          <Trash2 className="h-4 w-4 mr-2" />Supprimer
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
          <div className="flex items-center justify-between border-t border-border bg-surface px-4 py-3">
            <p className="text-xs text-muted-foreground">Affichage 1-{filtered.length} sur {filtered.length}</p>
          </div>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((s, i) => (
            <motion.div key={s.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="group rounded-xl border border-border bg-card p-5 shadow-card transition-all hover:border-border-active hover:shadow-card-hover hover:-translate-y-1 cursor-pointer relative"
              onClick={() => navigate(`/stagiaires/${s.id}`)}>
              <div className="absolute top-3 right-3">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild onClick={e => e.stopPropagation()}>
                    <button className="rounded-md p-1 text-muted-foreground hover:bg-muted opacity-0 group-hover:opacity-100 transition-opacity">
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" onClick={e => e.stopPropagation()}>
                    <DropdownMenuItem onClick={() => openEdit(s)}><Pencil className="h-4 w-4 mr-2" />Modifier</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => setDeleteId(s.id)}><Trash2 className="h-4 w-4 mr-2" />Supprimer</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <div className="flex flex-col items-center text-center">
                <UserAvatar name={s.nom_complet} size="xl" online={s.statut === "actif"} />
                <h3 className="mt-3 font-semibold">{s.nom_complet}</h3>
                <p className="text-xs text-muted-foreground">{s.universite || "—"}</p>
                <div className="mt-2"><StatusBadge status={s.statut || "actif"} /></div>
                <div className="mt-3 w-full"><ProgressBar value={getProgress(s.date_debut, s.date_fin)} size="sm" showLabel /></div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <StagiaireDrawer open={drawerOpen} onOpenChange={(v) => { setDrawerOpen(v); if (!v) setEditData(null); }} editData={editData} />

      <AlertDialog open={!!deleteId} onOpenChange={v => !v && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmer la suppression</AlertDialogTitle>
            <AlertDialogDescription>Cette action est irréversible. Le stagiaire et toutes ses données associées seront supprimés.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              {deleteStagiaire.isPending ? "Suppression..." : "Supprimer"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
