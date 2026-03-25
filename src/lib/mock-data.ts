export const departements = [
  { id: "1", nom: "Développement", couleur: "#6366F1", count: 12 },
  { id: "2", nom: "Design", couleur: "#06B6D4", count: 6 },
  { id: "3", nom: "Data Science", couleur: "#10B981", count: 8 },
  { id: "4", nom: "Marketing", couleur: "#F59E0B", count: 5 },
  { id: "5", nom: "DevOps", couleur: "#EF4444", count: 4 },
];

export const stagiaires = [
  {
    id: "1", nom_complet: "Aminata Diallo", email: "aminata.diallo@univ.fr", telephone: "+33 6 12 34 56 78",
    universite: "Université Paris-Saclay", filiere: "Informatique", niveau_etudes: "Master 2",
    date_debut: "2025-01-15", date_fin: "2025-07-15", statut: "actif" as const,
    departement: "Développement", departement_id: "1", photo_url: null,
    sujet_stage: "Développement d'une API REST microservices", score_moyen: 8.5,
    encadrant: "Marc Dupont",
  },
  {
    id: "2", nom_complet: "Lucas Martin", email: "lucas.martin@polytech.fr", telephone: "+33 6 23 45 67 89",
    universite: "Polytech Lyon", filiere: "Génie Logiciel", niveau_etudes: "Bac+5",
    date_debut: "2025-02-01", date_fin: "2025-08-01", statut: "actif" as const,
    departement: "Développement", departement_id: "1", photo_url: null,
    sujet_stage: "Migration vers architecture cloud-native", score_moyen: 7.8,
    encadrant: "Sophie Laurent",
  },
  {
    id: "3", nom_complet: "Chloé Bernard", email: "chloe.bernard@ensai.fr", telephone: "+33 6 34 56 78 90",
    universite: "ENSAI", filiere: "Data Science", niveau_etudes: "Master 2",
    date_debut: "2024-11-01", date_fin: "2025-05-01", statut: "actif" as const,
    departement: "Data Science", departement_id: "3", photo_url: null,
    sujet_stage: "Modèle de prédiction ML pour le churn client", score_moyen: 9.2,
    encadrant: "Marc Dupont",
  },
  {
    id: "4", nom_complet: "Youssef El Amrani", email: "youssef.elamrani@insa.fr", telephone: "+33 6 45 67 89 01",
    universite: "INSA Toulouse", filiere: "Cybersécurité", niveau_etudes: "Bac+5",
    date_debut: "2025-01-06", date_fin: "2025-06-30", statut: "actif" as const,
    departement: "DevOps", departement_id: "5", photo_url: null,
    sujet_stage: "Audit et renforcement de la sécurité infra", score_moyen: 8.1,
    encadrant: "Sophie Laurent",
  },
  {
    id: "5", nom_complet: "Emma Petit", email: "emma.petit@ecole-design.fr", telephone: "+33 6 56 78 90 12",
    universite: "École de Design Nantes", filiere: "UX/UI Design", niveau_etudes: "Master 1",
    date_debut: "2025-03-01", date_fin: "2025-08-31", statut: "en_attente" as const,
    departement: "Design", departement_id: "2", photo_url: null,
    sujet_stage: "Refonte UX de l'application mobile", score_moyen: 0,
    encadrant: "Marc Dupont",
  },
  {
    id: "6", nom_complet: "Théo Rousseau", email: "theo.rousseau@dauphine.fr", telephone: "+33 6 67 89 01 23",
    universite: "Paris-Dauphine", filiere: "Marketing Digital", niveau_etudes: "Master 2",
    date_debut: "2024-09-01", date_fin: "2025-02-28", statut: "termine" as const,
    departement: "Marketing", departement_id: "4", photo_url: null,
    sujet_stage: "Stratégie d'acquisition SEO/SEA", score_moyen: 7.4,
    encadrant: "Sophie Laurent",
  },
  {
    id: "7", nom_complet: "Fatou Ndiaye", email: "fatou.ndiaye@telecom.fr", telephone: "+33 6 78 90 12 34",
    universite: "Télécom Paris", filiere: "IA & Machine Learning", niveau_etudes: "Bac+5",
    date_debut: "2025-02-10", date_fin: "2025-08-10", statut: "actif" as const,
    departement: "Data Science", departement_id: "3", photo_url: null,
    sujet_stage: "Pipeline NLP pour l'analyse de sentiments", score_moyen: 8.9,
    encadrant: "Marc Dupont",
  },
  {
    id: "8", nom_complet: "Hugo Lefèvre", email: "hugo.lefevre@epitech.eu", telephone: "+33 6 89 01 23 45",
    universite: "Epitech", filiere: "Développement Web", niveau_etudes: "Bac+4",
    date_debut: "2025-01-20", date_fin: "2025-07-20", statut: "actif" as const,
    departement: "Développement", departement_id: "1", photo_url: null,
    sujet_stage: "Développement frontend React/TypeScript", score_moyen: 7.6,
    encadrant: "Sophie Laurent",
  },
];

export const projets = [
  {
    id: "1", titre: "Plateforme E-commerce v3", description: "Refonte complète de la plateforme de vente en ligne avec architecture microservices",
    date_debut: "2025-01-01", echeance: "2025-06-30", statut: "en_cours" as const,
    priorite: "elevee" as const, avancement: 45, departement: "Développement",
    departement_id: "1", superviseur: "Marc Dupont", tags: ["React", "Node.js", "PostgreSQL"],
    technologies: ["React", "TypeScript", "Node.js", "PostgreSQL", "Docker"],
    stagiaires_count: 3,
  },
  {
    id: "2", titre: "Dashboard Analytique BI", description: "Création d'un tableau de bord décisionnel pour la direction",
    date_debut: "2025-02-01", echeance: "2025-05-31", statut: "en_cours" as const,
    priorite: "critique" as const, avancement: 62, departement: "Data Science",
    departement_id: "3", superviseur: "Sophie Laurent", tags: ["Python", "Tableau", "SQL"],
    technologies: ["Python", "Pandas", "Plotly", "SQL", "Airflow"],
    stagiaires_count: 2,
  },
  {
    id: "3", titre: "Refonte UX App Mobile", description: "Amélioration de l'expérience utilisateur de l'application mobile cliente",
    date_debut: "2025-03-01", echeance: "2025-08-31", statut: "a_faire" as const,
    priorite: "moyenne" as const, avancement: 0, departement: "Design",
    departement_id: "2", superviseur: "Marc Dupont", tags: ["Figma", "React Native"],
    technologies: ["Figma", "React Native", "TypeScript"],
    stagiaires_count: 1,
  },
  {
    id: "4", titre: "Infrastructure CI/CD", description: "Mise en place d'un pipeline CI/CD complet avec monitoring",
    date_debut: "2025-01-15", echeance: "2025-04-30", statut: "en_revision" as const,
    priorite: "elevee" as const, avancement: 85, departement: "DevOps",
    departement_id: "5", superviseur: "Sophie Laurent", tags: ["GitLab CI", "Kubernetes"],
    technologies: ["Docker", "Kubernetes", "GitLab CI", "Terraform", "Prometheus"],
    stagiaires_count: 1,
  },
  {
    id: "5", titre: "Campagne Acquisition Q2", description: "Stratégie et exécution de la campagne d'acquisition du deuxième trimestre",
    date_debut: "2024-10-01", echeance: "2025-03-01", statut: "termine" as const,
    priorite: "faible" as const, avancement: 100, departement: "Marketing",
    departement_id: "4", superviseur: "Marc Dupont", tags: ["SEO", "Google Ads"],
    technologies: ["Google Analytics", "SEMrush", "HubSpot"],
    stagiaires_count: 1,
  },
  {
    id: "6", titre: "Modèle Prédictif Churn", description: "Développement d'un modèle ML pour prédire l'attrition des clients",
    date_debut: "2024-11-15", echeance: "2025-05-15", statut: "en_cours" as const,
    priorite: "elevee" as const, avancement: 71, departement: "Data Science",
    departement_id: "3", superviseur: "Sophie Laurent", tags: ["ML", "Python", "TensorFlow"],
    technologies: ["Python", "TensorFlow", "scikit-learn", "MLflow"],
    stagiaires_count: 2,
  },
];

export const activitesRecentes = [
  { id: "1", action: "Évaluation créée", description: "Aminata Diallo évaluée sur le projet E-commerce", acteur: "Marc Dupont", temps: "Il y a 2h", type: "evaluation" },
  { id: "2", action: "Projet mis à jour", description: "Avancement de 'Dashboard Analytique BI' : 62%", acteur: "Sophie Laurent", temps: "Il y a 3h", type: "projet" },
  { id: "3", action: "Stagiaire ajouté", description: "Hugo Lefèvre ajouté au département Développement", acteur: "Marc Dupont", temps: "Il y a 5h", type: "stagiaire" },
  { id: "4", action: "Assignation créée", description: "Fatou Ndiaye assignée au projet Modèle Prédictif", acteur: "Sophie Laurent", temps: "Il y a 1j", type: "assignation" },
  { id: "5", action: "Rapport généré", description: "Rapport de performance Q4 2024 exporté", acteur: "Marc Dupont", temps: "Il y a 2j", type: "rapport" },
];

export const performanceData = [
  { mois: "Sep", score: 6.8 },
  { mois: "Oct", score: 7.1 },
  { mois: "Nov", score: 7.4 },
  { mois: "Déc", score: 7.2 },
  { mois: "Jan", score: 7.8 },
  { mois: "Fév", score: 8.1 },
];

export const topPerformers = [
  { rang: 1, nom: "Chloé Bernard", universite: "ENSAI", score: 9.2 },
  { rang: 2, nom: "Fatou Ndiaye", universite: "Télécom Paris", score: 8.9 },
  { rang: 3, nom: "Aminata Diallo", universite: "Paris-Saclay", score: 8.5 },
  { rang: 4, nom: "Youssef El Amrani", universite: "INSA Toulouse", score: 8.1 },
  { rang: 5, nom: "Lucas Martin", universite: "Polytech Lyon", score: 7.8 },
];

export const projetsEcheanceProche = [
  { id: "5", titre: "Campagne Acquisition Q2", echeance: "2025-03-01", avancement: 100, joursRestants: 12 },
  { id: "4", titre: "Infrastructure CI/CD", echeance: "2025-04-30", avancement: 85, joursRestants: 72 },
  { id: "2", titre: "Dashboard Analytique BI", echeance: "2025-05-31", avancement: 62, joursRestants: 103 },
];