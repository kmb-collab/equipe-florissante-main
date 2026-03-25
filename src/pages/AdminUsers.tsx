import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Plus, MoreHorizontal, Pencil, Trash2, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/shared/Avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { Database } from "@/integrations/supabase/types";

type AppRole = Database["public"]["Enums"]["app_role"];

interface UserWithRole {
  id: string;
  nom_complet: string;
  email: string;
  poste: string | null;
  actif: boolean | null;
  created_at: string | null;
  role: AppRole | null;
}

function useUsers() {
  return useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => {
      const { data: profiles, error: pErr } = await supabase
        .from("profiles")
        .select("id, nom_complet, email, poste, actif, created_at")
        .order("created_at", { ascending: false });
      if (pErr) throw pErr;

      const { data: roles, error: rErr } = await supabase
        .from("user_roles")
        .select("user_id, role");
      if (rErr) throw rErr;

      const roleMap = new Map<string, AppRole>();
      roles?.forEach(r => roleMap.set(r.user_id, r.role));

      return (profiles || []).map(p => ({
        ...p,
        role: roleMap.get(p.id) || null,
      })) as UserWithRole[];
    },
  });
}

const roleLabels: Record<string, { label: string; color: string }> = {
  super_admin: { label: "Super Admin", color: "bg-destructive/15 text-destructive border-destructive/30" },
  manager: { label: "Manager", color: "bg-primary/15 text-primary border-primary/30" },
  stagiaire: { label: "Stagiaire", color: "bg-accent/15 text-accent-foreground border-accent/30" },
};

type UserFormData = {
  email: string;
  password: string;
  nom_complet: string;
  poste: string;
  role: AppRole;
};

const emptyForm: UserFormData = { email: "", password: "", nom_complet: "", poste: "", role: "manager" };

function UserDrawer({ open, onOpenChange, editUser }: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  editUser: UserWithRole | null;
}) {
  const qc = useQueryClient();
  const isEdit = !!editUser;
  const [form, setForm] = useState<UserFormData>(emptyForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (editUser) {
      setForm({
        email: editUser.email,
        password: "",
        nom_complet: editUser.nom_complet,
        poste: editUser.poste || "",
        role: editUser.role || "manager",
      });
    } else {
      setForm(emptyForm);
    }
  }, [editUser, open]);

  const update = (key: string, val: string) => setForm(prev => ({ ...prev, [key]: val }));

  const handleSave = async () => {
    if (!form.email || !form.nom_complet) return;
    if (!isEdit && !form.password) return;
    setSaving(true);

    try {
      if (isEdit) {
        // Update profile
        const { error: pErr } = await supabase.from("profiles").update({
          nom_complet: form.nom_complet,
          poste: form.poste || null,
        }).eq("id", editUser.id);
        if (pErr) throw pErr;

        // Update role: delete old, insert new
        await supabase.from("user_roles").delete().eq("user_id", editUser.id);
        const { error: rErr } = await supabase.from("user_roles").insert({
          user_id: editUser.id,
          role: form.role,
        });
        if (rErr) throw rErr;

        toast({ title: "Utilisateur mis à jour" });
      } else {
        // Create user via edge function
        const { data, error } = await supabase.functions.invoke("create-user", {
          body: {
            email: form.email,
            password: form.password,
            nom_complet: form.nom_complet,
            poste: form.poste || null,
            role: form.role,
          },
        });
        if (error) throw new Error(typeof error === 'object' && error.message ? error.message : String(error));
        if (data?.error) throw new Error(data.error);
        toast({ title: "Utilisateur créé", description: `${form.nom_complet} a été ajouté avec succès.` });
      }

      qc.invalidateQueries({ queryKey: ["admin-users"] });
      onOpenChange(false);
    } catch (e: any) {
      toast({ title: "Erreur", description: e.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-[500px] overflow-y-auto bg-background border-border">
        <SheetHeader>
          <SheetTitle className="text-foreground">{isEdit ? "Modifier l'utilisateur" : "Créer un utilisateur"}</SheetTitle>
        </SheetHeader>
        <div className="mt-6 space-y-4">
          <div>
            <Label className="text-xs text-muted-foreground">Nom complet</Label>
            <Input className="mt-1 bg-surface border-border" value={form.nom_complet} onChange={e => update("nom_complet", e.target.value)} placeholder="Prénom Nom" />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground">Email</Label>
            <Input type="email" className="mt-1 bg-surface border-border" value={form.email} onChange={e => update("email", e.target.value)} placeholder="email@entreprise.fr" disabled={isEdit} />
          </div>
          {!isEdit && (
            <div>
              <Label className="text-xs text-muted-foreground">Mot de passe</Label>
              <Input type="password" className="mt-1 bg-surface border-border" value={form.password} onChange={e => update("password", e.target.value)} placeholder="Minimum 6 caractères" />
            </div>
          )}
          <div>
            <Label className="text-xs text-muted-foreground">Poste</Label>
            <Input className="mt-1 bg-surface border-border" value={form.poste} onChange={e => update("poste", e.target.value)} placeholder="ex: Chef de projet" />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground">Rôle</Label>
            <Select value={form.role} onValueChange={v => update("role", v)}>
              <SelectTrigger className="mt-1 bg-surface border-border"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="super_admin">Super Admin</SelectItem>
                <SelectItem value="manager">Manager</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="mt-8 flex gap-3">
          <Button variant="outline" className="flex-1" onClick={() => onOpenChange(false)}>Annuler</Button>
          <Button className="flex-1" onClick={handleSave} disabled={saving}>
            {saving ? "Enregistrement..." : isEdit ? "Mettre à jour" : "Créer l'utilisateur"}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export default function AdminUsers() {
  const { data: users, isLoading } = useUsers();
  const qc = useQueryClient();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editUser, setEditUser] = useState<UserWithRole | null>(null);
  const [deleteUser, setDeleteUser] = useState<UserWithRole | null>(null);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!deleteUser) return;
    setDeleting(true);
    try {
      const { data, error } = await supabase.functions.invoke("delete-user", {
        body: { user_id: deleteUser.id },
      });
      if (error) throw new Error(typeof error === 'object' && error.message ? error.message : String(error));
      if (data?.error) throw new Error(data.error);
      qc.invalidateQueries({ queryKey: ["admin-users"] });
      toast({ title: "Utilisateur supprimé" });
      setDeleteUser(null);
    } catch (e: any) {
      toast({ title: "Erreur", description: e.message, variant: "destructive" });
    } finally {
      setDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6 animate-fade-in-up">
        <Skeleton className="h-10 w-64" />
        <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}</div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex items-center justify-between">
        <div>
          <h1>Gestion des utilisateurs</h1>
          <p className="text-sm text-muted-foreground mt-1">Gérez les accès à la plateforme</p>
        </div>
        <Button onClick={() => { setEditUser(null); setDrawerOpen(true); }}>
          <UserPlus className="h-4 w-4" /> Créer un utilisateur
        </Button>
      </div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-xl border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-surface">
              {["Utilisateur", "Rôle", "Poste", "Statut", ""].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(users || []).map((u, i) => (
              <motion.tr key={u.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }}
                className="border-b border-border/50 hover:bg-card-hover transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <UserAvatar name={u.nom_complet} size="sm" online={u.actif !== false} />
                    <div>
                      <p className="font-medium">{u.nom_complet}</p>
                      <p className="text-xs text-muted-foreground">{u.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  {u.role ? (
                    <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${roleLabels[u.role]?.color || ""}`}>
                      {roleLabels[u.role]?.label || u.role}
                    </span>
                  ) : <span className="text-xs text-muted-foreground">—</span>}
                </td>
                <td className="px-4 py-3 text-muted-foreground">{u.poste || "—"}</td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${u.actif !== false ? "text-success" : "text-muted-foreground"}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${u.actif !== false ? "bg-success animate-pulse-dot" : "bg-muted-foreground"}`} />
                    {u.actif !== false ? "Actif" : "Inactif"}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="rounded-md p-1.5 text-muted-foreground hover:bg-muted"><MoreHorizontal className="h-4 w-4" /></button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => { setEditUser(u); setDrawerOpen(true); }}>
                        <Pencil className="h-4 w-4 mr-2" />Modifier
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => setDeleteUser(u)}>
                        <Trash2 className="h-4 w-4 mr-2" />Supprimer
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </td>
              </motion.tr>
            ))}
            {(users || []).length === 0 && (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">Aucun utilisateur.</td></tr>
            )}
          </tbody>
        </table>
      </motion.div>

      <UserDrawer open={drawerOpen} onOpenChange={v => { setDrawerOpen(v); if (!v) setEditUser(null); }} editUser={editUser} />

      <AlertDialog open={!!deleteUser} onOpenChange={v => !v && setDeleteUser(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmer la suppression</AlertDialogTitle>
            <AlertDialogDescription>
              L'utilisateur <strong>{deleteUser?.nom_complet}</strong> sera définitivement supprimé. Cette action est irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              {deleting ? "Suppression..." : "Supprimer"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
