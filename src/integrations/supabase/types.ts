export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      activites: {
        Row: {
          action: string
          created_at: string | null
          description: string | null
          entite_id: string | null
          id: string
          metadata: Json | null
          type_entite: string | null
          utilisateur_id: string | null
        }
        Insert: {
          action: string
          created_at?: string | null
          description?: string | null
          entite_id?: string | null
          id?: string
          metadata?: Json | null
          type_entite?: string | null
          utilisateur_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string | null
          description?: string | null
          entite_id?: string | null
          id?: string
          metadata?: Json | null
          type_entite?: string | null
          utilisateur_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "activites_utilisateur_id_fkey"
            columns: ["utilisateur_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      assignations: {
        Row: {
          assigne_par: string | null
          created_at: string | null
          date_assignation: string | null
          id: string
          notes: string | null
          projet_id: string
          role_dans_projet: string | null
          stagiaire_id: string
          statut: string | null
        }
        Insert: {
          assigne_par?: string | null
          created_at?: string | null
          date_assignation?: string | null
          id?: string
          notes?: string | null
          projet_id: string
          role_dans_projet?: string | null
          stagiaire_id: string
          statut?: string | null
        }
        Update: {
          assigne_par?: string | null
          created_at?: string | null
          date_assignation?: string | null
          id?: string
          notes?: string | null
          projet_id?: string
          role_dans_projet?: string | null
          stagiaire_id?: string
          statut?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "assignations_assigne_par_fkey"
            columns: ["assigne_par"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assignations_projet_id_fkey"
            columns: ["projet_id"]
            isOneToOne: false
            referencedRelation: "projets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assignations_stagiaire_id_fkey"
            columns: ["stagiaire_id"]
            isOneToOne: false
            referencedRelation: "stagiaires"
            referencedColumns: ["id"]
          },
        ]
      }
      commentaires: {
        Row: {
          auteur_id: string | null
          contenu: string
          created_at: string | null
          id: string
          projet_id: string | null
          updated_at: string | null
        }
        Insert: {
          auteur_id?: string | null
          contenu: string
          created_at?: string | null
          id?: string
          projet_id?: string | null
          updated_at?: string | null
        }
        Update: {
          auteur_id?: string | null
          contenu?: string
          created_at?: string | null
          id?: string
          projet_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "commentaires_auteur_id_fkey"
            columns: ["auteur_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "commentaires_projet_id_fkey"
            columns: ["projet_id"]
            isOneToOne: false
            referencedRelation: "projets"
            referencedColumns: ["id"]
          },
        ]
      }
      departements: {
        Row: {
          couleur: string | null
          created_at: string | null
          description: string | null
          id: string
          nom: string
        }
        Insert: {
          couleur?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          nom: string
        }
        Update: {
          couleur?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          nom?: string
        }
        Relationships: []
      }
      documents: {
        Row: {
          created_at: string | null
          fichier_url: string
          id: string
          nom: string
          projet_id: string | null
          stagiaire_id: string | null
          taille_bytes: number | null
          type_document: string | null
          uploade_par: string | null
        }
        Insert: {
          created_at?: string | null
          fichier_url: string
          id?: string
          nom: string
          projet_id?: string | null
          stagiaire_id?: string | null
          taille_bytes?: number | null
          type_document?: string | null
          uploade_par?: string | null
        }
        Update: {
          created_at?: string | null
          fichier_url?: string
          id?: string
          nom?: string
          projet_id?: string | null
          stagiaire_id?: string | null
          taille_bytes?: number | null
          type_document?: string | null
          uploade_par?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "documents_projet_id_fkey"
            columns: ["projet_id"]
            isOneToOne: false
            referencedRelation: "projets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_stagiaire_id_fkey"
            columns: ["stagiaire_id"]
            isOneToOne: false
            referencedRelation: "stagiaires"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_uploade_par_fkey"
            columns: ["uploade_par"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      evaluations: {
        Row: {
          axes_amelioration: string[] | null
          commentaires: string | null
          created_at: string | null
          evaluateur_id: string
          id: string
          points_forts: string[] | null
          projet_id: string | null
          recommandation: string | null
          score_assiduite: number | null
          score_communication: number | null
          score_delais: number | null
          score_equipe: number | null
          score_global: number | null
          score_initiative: number | null
          score_progression: number | null
          score_qualite: number | null
          score_technique: number | null
          stagiaire_id: string
          updated_at: string | null
        }
        Insert: {
          axes_amelioration?: string[] | null
          commentaires?: string | null
          created_at?: string | null
          evaluateur_id: string
          id?: string
          points_forts?: string[] | null
          projet_id?: string | null
          recommandation?: string | null
          score_assiduite?: number | null
          score_communication?: number | null
          score_delais?: number | null
          score_equipe?: number | null
          score_global?: number | null
          score_initiative?: number | null
          score_progression?: number | null
          score_qualite?: number | null
          score_technique?: number | null
          stagiaire_id: string
          updated_at?: string | null
        }
        Update: {
          axes_amelioration?: string[] | null
          commentaires?: string | null
          created_at?: string | null
          evaluateur_id?: string
          id?: string
          points_forts?: string[] | null
          projet_id?: string | null
          recommandation?: string | null
          score_assiduite?: number | null
          score_communication?: number | null
          score_delais?: number | null
          score_equipe?: number | null
          score_global?: number | null
          score_initiative?: number | null
          score_progression?: number | null
          score_qualite?: number | null
          score_technique?: number | null
          stagiaire_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "evaluations_evaluateur_id_fkey"
            columns: ["evaluateur_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "evaluations_projet_id_fkey"
            columns: ["projet_id"]
            isOneToOne: false
            referencedRelation: "projets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "evaluations_stagiaire_id_fkey"
            columns: ["stagiaire_id"]
            isOneToOne: false
            referencedRelation: "stagiaires"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          actif: boolean | null
          avatar_url: string | null
          created_at: string | null
          departement_id: string | null
          email: string
          id: string
          nom_complet: string
          poste: string | null
          telephone: string | null
          updated_at: string | null
        }
        Insert: {
          actif?: boolean | null
          avatar_url?: string | null
          created_at?: string | null
          departement_id?: string | null
          email: string
          id: string
          nom_complet: string
          poste?: string | null
          telephone?: string | null
          updated_at?: string | null
        }
        Update: {
          actif?: boolean | null
          avatar_url?: string | null
          created_at?: string | null
          departement_id?: string | null
          email?: string
          id?: string
          nom_complet?: string
          poste?: string | null
          telephone?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_departement_id_fkey"
            columns: ["departement_id"]
            isOneToOne: false
            referencedRelation: "departements"
            referencedColumns: ["id"]
          },
        ]
      }
      projets: {
        Row: {
          avancement: number | null
          created_at: string | null
          created_by: string | null
          date_debut: string
          departement_id: string | null
          description: string | null
          echeance: string
          id: string
          objectifs: string | null
          priorite: string | null
          statut: string | null
          superviseur_id: string | null
          tags: string[] | null
          technologies: string[] | null
          titre: string
          updated_at: string | null
        }
        Insert: {
          avancement?: number | null
          created_at?: string | null
          created_by?: string | null
          date_debut: string
          departement_id?: string | null
          description?: string | null
          echeance: string
          id?: string
          objectifs?: string | null
          priorite?: string | null
          statut?: string | null
          superviseur_id?: string | null
          tags?: string[] | null
          technologies?: string[] | null
          titre: string
          updated_at?: string | null
        }
        Update: {
          avancement?: number | null
          created_at?: string | null
          created_by?: string | null
          date_debut?: string
          departement_id?: string | null
          description?: string | null
          echeance?: string
          id?: string
          objectifs?: string | null
          priorite?: string | null
          statut?: string | null
          superviseur_id?: string | null
          tags?: string[] | null
          technologies?: string[] | null
          titre?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "projets_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projets_departement_id_fkey"
            columns: ["departement_id"]
            isOneToOne: false
            referencedRelation: "departements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projets_superviseur_id_fkey"
            columns: ["superviseur_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      stagiaires: {
        Row: {
          created_at: string | null
          created_by: string | null
          date_debut: string
          date_fin: string
          date_naissance: string | null
          departement_id: string | null
          email: string
          encadrant_id: string | null
          filiere: string | null
          id: string
          niveau_etudes: string | null
          nom_complet: string
          photo_url: string | null
          statut: string | null
          sujet_stage: string | null
          telephone: string | null
          universite: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          created_by?: string | null
          date_debut: string
          date_fin: string
          date_naissance?: string | null
          departement_id?: string | null
          email: string
          encadrant_id?: string | null
          filiere?: string | null
          id?: string
          niveau_etudes?: string | null
          nom_complet: string
          photo_url?: string | null
          statut?: string | null
          sujet_stage?: string | null
          telephone?: string | null
          universite?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          date_debut?: string
          date_fin?: string
          date_naissance?: string | null
          departement_id?: string | null
          email?: string
          encadrant_id?: string | null
          filiere?: string | null
          id?: string
          niveau_etudes?: string | null
          nom_complet?: string
          photo_url?: string | null
          statut?: string | null
          sujet_stage?: string | null
          telephone?: string | null
          universite?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "stagiaires_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stagiaires_departement_id_fkey"
            columns: ["departement_id"]
            isOneToOne: false
            referencedRelation: "departements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stagiaires_encadrant_id_fkey"
            columns: ["encadrant_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      taches: {
        Row: {
          assigne_a: string | null
          completed_at: string | null
          created_at: string | null
          created_by: string | null
          date_echeance: string | null
          description: string | null
          id: string
          priorite: string | null
          projet_id: string
          statut: string | null
          titre: string
        }
        Insert: {
          assigne_a?: string | null
          completed_at?: string | null
          created_at?: string | null
          created_by?: string | null
          date_echeance?: string | null
          description?: string | null
          id?: string
          priorite?: string | null
          projet_id: string
          statut?: string | null
          titre: string
        }
        Update: {
          assigne_a?: string | null
          completed_at?: string | null
          created_at?: string | null
          created_by?: string | null
          date_echeance?: string | null
          description?: string | null
          id?: string
          priorite?: string | null
          projet_id?: string
          statut?: string | null
          titre?: string
        }
        Relationships: [
          {
            foreignKeyName: "taches_assigne_a_fkey"
            columns: ["assigne_a"]
            isOneToOne: false
            referencedRelation: "stagiaires"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "taches_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "taches_projet_id_fkey"
            columns: ["projet_id"]
            isOneToOne: false
            referencedRelation: "projets"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_user_departement_id: { Args: { _user_id: string }; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "super_admin" | "manager" | "stagiaire"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["super_admin", "manager", "stagiaire"],
    },
  },
} as const
