
-- Create role enum
CREATE TYPE public.app_role AS ENUM ('super_admin', 'manager', 'stagiaire');

-- User roles table (separate from profiles per security requirements)
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  unique (user_id, role)
);
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Departements
CREATE TABLE public.departements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nom VARCHAR(100) NOT NULL,
  description TEXT,
  couleur VARCHAR(7) DEFAULT '#6366F1',
  created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.departements ENABLE ROW LEVEL SECURITY;

-- Profiles
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email VARCHAR(255) NOT NULL,
  nom_complet VARCHAR(200) NOT NULL,
  avatar_url TEXT,
  telephone VARCHAR(20),
  poste VARCHAR(100),
  departement_id UUID REFERENCES public.departements(id),
  actif BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Stagiaires
CREATE TABLE public.stagiaires (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nom_complet VARCHAR(200) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  telephone VARCHAR(20),
  universite VARCHAR(200),
  filiere VARCHAR(200),
  niveau_etudes VARCHAR(50),
  date_naissance DATE,
  date_debut DATE NOT NULL,
  date_fin DATE NOT NULL,
  statut VARCHAR(20) DEFAULT 'actif' CHECK (statut IN ('actif', 'en_attente', 'termine')),
  departement_id UUID REFERENCES public.departements(id),
  encadrant_id UUID REFERENCES public.profiles(id),
  photo_url TEXT,
  sujet_stage TEXT,
  created_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.stagiaires ENABLE ROW LEVEL SECURITY;

-- Projets
CREATE TABLE public.projets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  titre VARCHAR(300) NOT NULL,
  description TEXT,
  objectifs TEXT,
  date_debut DATE NOT NULL,
  echeance DATE NOT NULL,
  statut VARCHAR(20) DEFAULT 'a_faire' CHECK (statut IN ('a_faire', 'en_cours', 'en_revision', 'termine')),
  priorite VARCHAR(20) DEFAULT 'moyenne' CHECK (priorite IN ('faible', 'moyenne', 'elevee', 'critique')),
  avancement INTEGER DEFAULT 0 CHECK (avancement BETWEEN 0 AND 100),
  departement_id UUID REFERENCES public.departements(id),
  superviseur_id UUID REFERENCES public.profiles(id),
  tags TEXT[],
  technologies TEXT[],
  created_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.projets ENABLE ROW LEVEL SECURITY;

-- Assignations
CREATE TABLE public.assignations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  stagiaire_id UUID NOT NULL REFERENCES public.stagiaires(id) ON DELETE CASCADE,
  projet_id UUID NOT NULL REFERENCES public.projets(id) ON DELETE CASCADE,
  role_dans_projet VARCHAR(100),
  date_assignation DATE DEFAULT CURRENT_DATE,
  statut VARCHAR(20) DEFAULT 'actif',
  assigne_par UUID REFERENCES public.profiles(id),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(stagiaire_id, projet_id)
);
ALTER TABLE public.assignations ENABLE ROW LEVEL SECURITY;

-- Evaluations
CREATE TABLE public.evaluations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  stagiaire_id UUID NOT NULL REFERENCES public.stagiaires(id),
  projet_id UUID REFERENCES public.projets(id),
  evaluateur_id UUID NOT NULL REFERENCES public.profiles(id),
  score_technique DECIMAL(4,2) CHECK (score_technique BETWEEN 1 AND 10),
  score_qualite DECIMAL(4,2) CHECK (score_qualite BETWEEN 1 AND 10),
  score_delais DECIMAL(4,2) CHECK (score_delais BETWEEN 1 AND 10),
  score_communication DECIMAL(4,2) CHECK (score_communication BETWEEN 1 AND 10),
  score_initiative DECIMAL(4,2) CHECK (score_initiative BETWEEN 1 AND 10),
  score_equipe DECIMAL(4,2) CHECK (score_equipe BETWEEN 1 AND 10),
  score_assiduite DECIMAL(4,2) CHECK (score_assiduite BETWEEN 1 AND 10),
  score_progression DECIMAL(4,2) CHECK (score_progression BETWEEN 1 AND 10),
  score_global DECIMAL(4,2) GENERATED ALWAYS AS (
    (COALESCE(score_technique,0) + COALESCE(score_qualite,0) + COALESCE(score_delais,0) + COALESCE(score_communication,0) + 
     COALESCE(score_initiative,0) + COALESCE(score_equipe,0) + COALESCE(score_assiduite,0) + COALESCE(score_progression,0)) / 8
  ) STORED,
  recommandation VARCHAR(30) CHECK (recommandation IN ('embaucher', 'recommander', 'neutre', 'non_recommande')),
  commentaires TEXT,
  points_forts TEXT[],
  axes_amelioration TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.evaluations ENABLE ROW LEVEL SECURITY;

-- Taches
CREATE TABLE public.taches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  projet_id UUID NOT NULL REFERENCES public.projets(id) ON DELETE CASCADE,
  titre VARCHAR(300) NOT NULL,
  description TEXT,
  statut VARCHAR(20) DEFAULT 'a_faire',
  priorite VARCHAR(20) DEFAULT 'moyenne',
  assigne_a UUID REFERENCES public.stagiaires(id),
  date_echeance DATE,
  completed_at TIMESTAMPTZ,
  created_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.taches ENABLE ROW LEVEL SECURITY;

-- Documents
CREATE TABLE public.documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  stagiaire_id UUID REFERENCES public.stagiaires(id) ON DELETE CASCADE,
  projet_id UUID REFERENCES public.projets(id) ON DELETE CASCADE,
  nom VARCHAR(300) NOT NULL,
  fichier_url TEXT NOT NULL,
  type_document VARCHAR(50),
  taille_bytes INTEGER,
  uploade_par UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;

-- Activites
CREATE TABLE public.activites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  utilisateur_id UUID REFERENCES public.profiles(id),
  action VARCHAR(100) NOT NULL,
  type_entite VARCHAR(50),
  entite_id UUID,
  description TEXT,
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.activites ENABLE ROW LEVEL SECURITY;

-- Commentaires
CREATE TABLE public.commentaires (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  projet_id UUID REFERENCES public.projets(id) ON DELETE CASCADE,
  auteur_id UUID REFERENCES public.profiles(id),
  contenu TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.commentaires ENABLE ROW LEVEL SECURITY;

-- =============================================
-- SECURITY DEFINER HELPER FUNCTIONS
-- =============================================

-- Check if user has a specific role
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- Get user's departement_id from profiles
CREATE OR REPLACE FUNCTION public.get_user_departement_id(_user_id UUID)
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT departement_id FROM public.profiles WHERE id = _user_id
$$;

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, nom_complet)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'nom_complet', NEW.email)
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Updated_at trigger
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_stagiaires_updated_at BEFORE UPDATE ON public.stagiaires FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_projets_updated_at BEFORE UPDATE ON public.projets FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_evaluations_updated_at BEFORE UPDATE ON public.evaluations FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_commentaires_updated_at BEFORE UPDATE ON public.commentaires FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =============================================
-- RLS POLICIES
-- =============================================

-- user_roles policies
CREATE POLICY "Super admin full access on user_roles" ON public.user_roles FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'super_admin'));
CREATE POLICY "Users can read own roles" ON public.user_roles FOR SELECT TO authenticated
  USING (user_id = auth.uid());

-- departements policies (readable by all authenticated for dropdowns)
CREATE POLICY "Authenticated can read departements" ON public.departements FOR SELECT TO authenticated USING (true);
CREATE POLICY "Super admin manage departements" ON public.departements FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'super_admin'));

-- profiles policies
CREATE POLICY "Users can read all profiles" ON public.profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE TO authenticated USING (id = auth.uid());
CREATE POLICY "Super admin manage profiles" ON public.profiles FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'super_admin'));

-- stagiaires policies
CREATE POLICY "Super admin full access stagiaires" ON public.stagiaires FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'super_admin'));
CREATE POLICY "Managers read dept stagiaires" ON public.stagiaires FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'manager') AND departement_id = public.get_user_departement_id(auth.uid()));
CREATE POLICY "Managers insert dept stagiaires" ON public.stagiaires FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'manager') AND departement_id = public.get_user_departement_id(auth.uid()));
CREATE POLICY "Managers update dept stagiaires" ON public.stagiaires FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'manager') AND departement_id = public.get_user_departement_id(auth.uid()));
CREATE POLICY "Managers delete dept stagiaires" ON public.stagiaires FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'manager') AND departement_id = public.get_user_departement_id(auth.uid()));

-- projets policies
CREATE POLICY "Super admin full access projets" ON public.projets FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'super_admin'));
CREATE POLICY "Managers read dept projets" ON public.projets FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'manager') AND departement_id = public.get_user_departement_id(auth.uid()));
CREATE POLICY "Managers insert dept projets" ON public.projets FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'manager') AND departement_id = public.get_user_departement_id(auth.uid()));
CREATE POLICY "Managers update dept projets" ON public.projets FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'manager') AND departement_id = public.get_user_departement_id(auth.uid()));
CREATE POLICY "Managers delete dept projets" ON public.projets FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'manager') AND departement_id = public.get_user_departement_id(auth.uid()));

-- assignations policies
CREATE POLICY "Super admin full access assignations" ON public.assignations FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'super_admin'));
CREATE POLICY "Managers manage dept assignations" ON public.assignations FOR ALL TO authenticated
  USING (
    public.has_role(auth.uid(), 'manager') AND EXISTS (
      SELECT 1 FROM public.projets p WHERE p.id = projet_id AND p.departement_id = public.get_user_departement_id(auth.uid())
    )
  );

-- evaluations policies
CREATE POLICY "Super admin full access evaluations" ON public.evaluations FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'super_admin'));
CREATE POLICY "Managers manage dept evaluations" ON public.evaluations FOR ALL TO authenticated
  USING (
    public.has_role(auth.uid(), 'manager') AND EXISTS (
      SELECT 1 FROM public.stagiaires s WHERE s.id = stagiaire_id AND s.departement_id = public.get_user_departement_id(auth.uid())
    )
  );

-- taches policies
CREATE POLICY "Super admin full access taches" ON public.taches FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'super_admin'));
CREATE POLICY "Managers manage dept taches" ON public.taches FOR ALL TO authenticated
  USING (
    public.has_role(auth.uid(), 'manager') AND EXISTS (
      SELECT 1 FROM public.projets p WHERE p.id = projet_id AND p.departement_id = public.get_user_departement_id(auth.uid())
    )
  );

-- documents policies
CREATE POLICY "Super admin full access documents" ON public.documents FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'super_admin'));
CREATE POLICY "Managers manage dept documents" ON public.documents FOR ALL TO authenticated
  USING (
    public.has_role(auth.uid(), 'manager') AND (
      (stagiaire_id IS NOT NULL AND EXISTS (SELECT 1 FROM public.stagiaires s WHERE s.id = stagiaire_id AND s.departement_id = public.get_user_departement_id(auth.uid()))) OR
      (projet_id IS NOT NULL AND EXISTS (SELECT 1 FROM public.projets p WHERE p.id = projet_id AND p.departement_id = public.get_user_departement_id(auth.uid())))
    )
  );

-- activites policies
CREATE POLICY "Super admin full access activites" ON public.activites FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'super_admin'));
CREATE POLICY "Managers read dept activites" ON public.activites FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'manager'));
CREATE POLICY "Authenticated insert activites" ON public.activites FOR INSERT TO authenticated
  WITH CHECK (utilisateur_id = auth.uid());

-- commentaires policies
CREATE POLICY "Super admin full access commentaires" ON public.commentaires FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'super_admin'));
CREATE POLICY "Managers manage dept commentaires" ON public.commentaires FOR ALL TO authenticated
  USING (
    public.has_role(auth.uid(), 'manager') AND EXISTS (
      SELECT 1 FROM public.projets p WHERE p.id = projet_id AND p.departement_id = public.get_user_departement_id(auth.uid())
    )
  );
CREATE POLICY "Users manage own commentaires" ON public.commentaires FOR ALL TO authenticated
  USING (auteur_id = auth.uid());
