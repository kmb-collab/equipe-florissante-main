import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import type { Tables, TablesInsert, TablesUpdate } from "@/integrations/supabase/types";

// ─── DEPARTEMENTS ─────────────────────────────────────────
export function useDepartements() {
  return useQuery({
    queryKey: ["departements"],
    queryFn: async () => {
      const { data, error } = await supabase.from("departements").select("*").order("nom");
      if (error) throw error;
      return data;
    },
  });
}

// ─── STAGIAIRES ───────────────────────────────────────────
export function useStagiaires() {
  return useQuery({
    queryKey: ["stagiaires"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("stagiaires")
        .select("*, departements(nom, couleur), profiles!stagiaires_encadrant_id_fkey(nom_complet)")
        .order("nom_complet");
      if (error) throw error;
      return data;
    },
  });
}

export function useStagiaire(id: string | undefined) {
  return useQuery({
    queryKey: ["stagiaires", id],
    enabled: !!id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("stagiaires")
        .select("*, departements(nom, couleur), profiles!stagiaires_encadrant_id_fkey(nom_complet)")
        .eq("id", id!)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}

export function useCreateStagiaire() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (values: TablesInsert<"stagiaires">) => {
      const { data, error } = await supabase.from("stagiaires").insert(values).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["stagiaires"] });
      toast({ title: "Stagiaire créé", description: "Le stagiaire a été ajouté avec succès." });
    },
    onError: (e: Error) => toast({ title: "Erreur", description: e.message, variant: "destructive" }),
  });
}

export function useUpdateStagiaire() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...values }: TablesUpdate<"stagiaires"> & { id: string }) => {
      const { data, error } = await supabase.from("stagiaires").update(values).eq("id", id).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["stagiaires"] });
      toast({ title: "Stagiaire mis à jour" });
    },
    onError: (e: Error) => toast({ title: "Erreur", description: e.message, variant: "destructive" }),
  });
}

export function useDeleteStagiaire() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("stagiaires").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["stagiaires"] });
      toast({ title: "Stagiaire supprimé" });
    },
    onError: (e: Error) => toast({ title: "Erreur", description: e.message, variant: "destructive" }),
  });
}

// ─── PROJETS ──────────────────────────────────────────────
export function useProjets() {
  return useQuery({
    queryKey: ["projets"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("projets")
        .select("*, departements(nom, couleur), profiles!projets_superviseur_id_fkey(nom_complet)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useProjet(id: string | undefined) {
  return useQuery({
    queryKey: ["projets", id],
    enabled: !!id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("projets")
        .select("*, departements(nom, couleur), profiles!projets_superviseur_id_fkey(nom_complet)")
        .eq("id", id!)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}

export function useCreateProjet() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (values: TablesInsert<"projets">) => {
      const { data, error } = await supabase.from("projets").insert(values).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["projets"] });
      toast({ title: "Projet créé", description: "Le projet a été ajouté avec succès." });
    },
    onError: (e: Error) => toast({ title: "Erreur", description: e.message, variant: "destructive" }),
  });
}

export function useUpdateProjet() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...values }: TablesUpdate<"projets"> & { id: string }) => {
      const { data, error } = await supabase.from("projets").update(values).eq("id", id).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["projets"] });
      toast({ title: "Projet mis à jour" });
    },
    onError: (e: Error) => toast({ title: "Erreur", description: e.message, variant: "destructive" }),
  });
}

export function useDeleteProjet() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("projets").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["projets"] });
      toast({ title: "Projet supprimé" });
    },
    onError: (e: Error) => toast({ title: "Erreur", description: e.message, variant: "destructive" }),
  });
}

// ─── EVALUATIONS ──────────────────────────────────────────
export function useEvaluations() {
  return useQuery({
    queryKey: ["evaluations"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("evaluations")
        .select("*, stagiaires(nom_complet), projets(titre), profiles!evaluations_evaluateur_id_fkey(nom_complet)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useCreateEvaluation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (values: TablesInsert<"evaluations">) => {
      const { data, error } = await supabase.from("evaluations").insert(values).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["evaluations"] });
      toast({ title: "Évaluation enregistrée" });
    },
    onError: (e: Error) => toast({ title: "Erreur", description: e.message, variant: "destructive" }),
  });
}

// ─── ASSIGNATIONS ─────────────────────────────────────────
export function useAssignations() {
  return useQuery({
    queryKey: ["assignations"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("assignations")
        .select("*, stagiaires(nom_complet, universite, statut), projets(titre, statut)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useCreateAssignation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (values: TablesInsert<"assignations">) => {
      const { data, error } = await supabase.from("assignations").insert(values).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["assignations"] });
      toast({ title: "Assignation créée" });
    },
    onError: (e: Error) => toast({ title: "Erreur", description: e.message, variant: "destructive" }),
  });
}

export function useDeleteAssignation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("assignations").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["assignations"] });
      toast({ title: "Assignation retirée" });
    },
    onError: (e: Error) => toast({ title: "Erreur", description: e.message, variant: "destructive" }),
  });
}

// ─── TACHES ───────────────────────────────────────────────
export function useTaches(projetId: string | undefined) {
  return useQuery({
    queryKey: ["taches", projetId],
    enabled: !!projetId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("taches")
        .select("*, stagiaires!taches_assigne_a_fkey(nom_complet)")
        .eq("projet_id", projetId!)
        .order("created_at");
      if (error) throw error;
      return data;
    },
  });
}

export function useCreateTache() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (values: TablesInsert<"taches">) => {
      const { data, error } = await supabase.from("taches").insert(values).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["taches", data.projet_id] });
      toast({ title: "Tâche créée" });
    },
    onError: (e: Error) => toast({ title: "Erreur", description: e.message, variant: "destructive" }),
  });
}

export function useUpdateTache() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...values }: TablesUpdate<"taches"> & { id: string }) => {
      const { data, error } = await supabase.from("taches").update(values).eq("id", id).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["taches", data.projet_id] });
    },
    onError: (e: Error) => toast({ title: "Erreur", description: e.message, variant: "destructive" }),
  });
}

// ─── COMMENTAIRES ─────────────────────────────────────────
export function useCommentaires(projetId: string | undefined) {
  return useQuery({
    queryKey: ["commentaires", projetId],
    enabled: !!projetId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("commentaires")
        .select("*, profiles!commentaires_auteur_id_fkey(nom_complet, avatar_url)")
        .eq("projet_id", projetId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useCreateCommentaire() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (values: TablesInsert<"commentaires">) => {
      const { data, error } = await supabase.from("commentaires").insert(values).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["commentaires", data.projet_id] });
      toast({ title: "Commentaire ajouté" });
    },
    onError: (e: Error) => toast({ title: "Erreur", description: e.message, variant: "destructive" }),
  });
}

// ─── DASHBOARD STATS ──────────────────────────────────────
export function useDashboardStats() {
  return useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: async () => {
      const [stagRes, projRes, evalRes, deptRes] = await Promise.all([
        supabase.from("stagiaires").select("id, statut, departement_id", { count: "exact" }),
        supabase.from("projets").select("id, titre, statut, avancement, echeance, departement_id"),
        supabase.from("evaluations").select("id, score_global, created_at"),
        supabase.from("departements").select("id, nom, couleur"),
      ]);
      
      const stagiaires = stagRes.data || [];
      const projets = projRes.data || [];
      const evaluations = evalRes.data || [];
      const departements = deptRes.data || [];

      const totalStagiaires = stagiaires.length;
      const projetsActifs = projets.filter(p => p.statut !== "termine").length;
      const avgScore = evaluations.length > 0
        ? evaluations.reduce((sum, e) => sum + (Number(e.score_global) || 0), 0) / evaluations.length
        : 0;

      const deptStats = departements.map(d => ({
        ...d,
        count: stagiaires.filter(s => s.departement_id === d.id).length,
      }));

      const projetsBarData = projets
        .filter(p => p.statut !== "termine")
        .map(p => ({
          name: p.titre.length > 20 ? p.titre.slice(0, 20) + "…" : p.titre,
          avancement: p.avancement || 0,
        }));

      const projetsEcheance = projets
        .filter(p => p.statut !== "termine")
        .map(p => ({
          ...p,
          joursRestants: Math.max(0, Math.ceil((new Date(p.echeance).getTime() - Date.now()) / (1000 * 60 * 60 * 24))),
        }))
        .sort((a, b) => a.joursRestants - b.joursRestants)
        .slice(0, 3);

      return {
        totalStagiaires,
        projetsActifs,
        avgScore: Math.round(avgScore * 10) / 10,
        evaluationsCount: evaluations.length,
        deptStats,
        projetsBarData,
        projetsEcheance,
      };
    },
  });
}

// ─── EVALUATIONS BY STAGIAIRE ─────────────────────────────
export function useEvaluationsByStagiaire(stagiaireId: string | undefined) {
  return useQuery({
    queryKey: ["evaluations", "stagiaire", stagiaireId],
    enabled: !!stagiaireId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("evaluations")
        .select("*, projets(titre), profiles!evaluations_evaluateur_id_fkey(nom_complet)")
        .eq("stagiaire_id", stagiaireId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

// ─── ASSIGNATIONS BY STAGIAIRE ────────────────────────────
export function useAssignationsByStagiaire(stagiaireId: string | undefined) {
  return useQuery({
    queryKey: ["assignations", "stagiaire", stagiaireId],
    enabled: !!stagiaireId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("assignations")
        .select("*, projets(titre, statut, avancement, date_debut, echeance, description)")
        .eq("stagiaire_id", stagiaireId!)
        .order("date_assignation", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

// ─── ASSIGNATIONS BY PROJET ──────────────────────────────
export function useAssignationsByProjet(projetId: string | undefined) {
  return useQuery({
    queryKey: ["assignations", "projet", projetId],
    enabled: !!projetId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("assignations")
        .select("*, stagiaires(nom_complet, universite, statut, email)")
        .eq("projet_id", projetId!)
        .order("date_assignation");
      if (error) throw error;
      return data;
    },
  });
}
