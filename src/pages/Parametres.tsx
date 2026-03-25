import { useState } from "react";
import { motion } from "framer-motion";
import { Building2, Users, User, Shield, Bell, Palette, Plus, Trash2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { departements } from "@/lib/mock-data";
import { toast } from "@/hooks/use-toast";

const tabs = [
  { id: "entreprise", label: "Entreprise", icon: Building2 },
  { id: "departements", label: "Départements", icon: Users },
  { id: "profil", label: "Mon Profil", icon: User },
  { id: "securite", label: "Sécurité", icon: Shield },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "apparence", label: "Apparence", icon: Palette },
];

export default function Parametres() {
  const [activeTab, setActiveTab] = useState("entreprise");

  const handleSave = () => {
    toast({ title: "Paramètres sauvegardés", description: "Vos modifications ont été enregistrées." });
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div>
        <h1>Paramètres</h1>
        <p className="text-sm text-muted-foreground mt-1">Configurez votre espace de travail</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-6">
        {/* Tabs */}
        <nav className="space-y-1">
          {tabs.map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id)}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${activeTab === t.id ? "bg-primary/15 text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}>
              <t.icon className="h-4 w-4" />
              {t.label}
            </button>
          ))}
        </nav>

        {/* Content */}
        <motion.div key={activeTab} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} className="rounded-xl border border-border bg-card p-6 shadow-card">
          {activeTab === "entreprise" && (
            <div className="space-y-6">
              <h2>Informations de l'entreprise</h2>
              <div className="grid grid-cols-2 gap-4">
                <div><Label className="text-xs text-muted-foreground">Nom de l'entreprise</Label><Input defaultValue="TechCorp SAS" className="mt-1 bg-surface border-border" /></div>
                <div><Label className="text-xs text-muted-foreground">Secteur d'activité</Label><Input defaultValue="Technologies de l'information" className="mt-1 bg-surface border-border" /></div>
              </div>
              <div><Label className="text-xs text-muted-foreground">Site web</Label><Input defaultValue="https://techcorp.fr" className="mt-1 bg-surface border-border" /></div>
              <div><Label className="text-xs text-muted-foreground">Email de contact</Label><Input defaultValue="contact@techcorp.fr" className="mt-1 bg-surface border-border" /></div>
              <div><Label className="text-xs text-muted-foreground">Adresse</Label><Textarea defaultValue="42 Rue de l'Innovation, 75008 Paris" className="mt-1 bg-surface border-border" /></div>
              <div><Label className="text-xs text-muted-foreground">Description</Label><Textarea defaultValue="Entreprise spécialisée dans le développement de solutions logicielles innovantes." className="mt-1 bg-surface border-border min-h-[80px]" /></div>
              <Button onClick={handleSave}><Save className="h-4 w-4" /> Enregistrer</Button>
            </div>
          )}

          {activeTab === "departements" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2>Départements</h2>
                <Button size="sm"><Plus className="h-4 w-4" /> Ajouter</Button>
              </div>
              {departements.map(d => (
                <div key={d.id} className="flex items-center justify-between rounded-lg border border-border bg-surface p-4">
                  <div className="flex items-center gap-3">
                    <span className="h-4 w-4 rounded-full" style={{ backgroundColor: d.couleur }} />
                    <span className="font-medium">{d.nom}</span>
                    <span className="text-xs text-muted-foreground">{d.count} stagiaires</span>
                  </div>
                  <button className="text-muted-foreground hover:text-destructive transition-colors"><Trash2 className="h-4 w-4" /></button>
                </div>
              ))}
            </div>
          )}

          {activeTab === "profil" && (
            <div className="space-y-6">
              <h2>Mon Profil</h2>
              <div className="grid grid-cols-2 gap-4">
                <div><Label className="text-xs text-muted-foreground">Nom complet</Label><Input defaultValue="Marc Dupont" className="mt-1 bg-surface border-border" /></div>
                <div><Label className="text-xs text-muted-foreground">Poste</Label><Input defaultValue="Directeur Technique" className="mt-1 bg-surface border-border" /></div>
              </div>
              <div><Label className="text-xs text-muted-foreground">Email</Label><Input defaultValue="marc.dupont@techcorp.fr" className="mt-1 bg-surface border-border" readOnly /></div>
              <div><Label className="text-xs text-muted-foreground">Téléphone</Label><Input defaultValue="+33 6 12 34 56 78" className="mt-1 bg-surface border-border" /></div>
              <Button onClick={handleSave}><Save className="h-4 w-4" /> Enregistrer</Button>
            </div>
          )}

          {activeTab === "securite" && (
            <div className="space-y-6">
              <h2>Sécurité</h2>
              <div>
                <p className="label-upper mb-3">Changer le mot de passe</p>
                <div className="space-y-3 max-w-md">
                  <div><Label className="text-xs text-muted-foreground">Ancien mot de passe</Label><Input type="password" className="mt-1 bg-surface border-border" /></div>
                  <div><Label className="text-xs text-muted-foreground">Nouveau mot de passe</Label><Input type="password" className="mt-1 bg-surface border-border" /></div>
                  <div><Label className="text-xs text-muted-foreground">Confirmer le mot de passe</Label><Input type="password" className="mt-1 bg-surface border-border" /></div>
                </div>
              </div>
              <Button onClick={handleSave}><Save className="h-4 w-4" /> Mettre à jour</Button>
            </div>
          )}

          {activeTab === "notifications" && (
            <div className="space-y-6">
              <h2>Notifications</h2>
              <div className="space-y-4">
                {[
                  "Nouveau stagiaire ajouté",
                  "Projet mis à jour",
                  "Évaluation en attente",
                  "Échéance projet proche",
                  "Rapport généré",
                ].map(n => (
                  <div key={n} className="flex items-center justify-between rounded-lg border border-border bg-surface p-4">
                    <span className="text-sm font-medium">{n}</span>
                    <Switch defaultChecked />
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "apparence" && (
            <div className="space-y-6">
              <h2>Apparence</h2>
              <div>
                <p className="label-upper mb-3">Mode d'affichage</p>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: "Sombre", active: true },
                    { label: "Clair", active: false },
                    { label: "Système", active: false },
                  ].map(m => (
                    <button key={m.label} className={`rounded-xl border p-4 text-center transition-all ${m.active ? "border-primary bg-primary/10" : "border-border hover:border-border-active"}`}>
                      <div className={`mx-auto mb-2 h-12 w-20 rounded-lg border ${m.label === "Sombre" ? "bg-slate-900 border-slate-700" : m.label === "Clair" ? "bg-white border-slate-200" : "bg-gradient-to-r from-slate-900 to-white border-slate-400"}`} />
                      <span className="text-sm font-medium">{m.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="label-upper mb-3">Couleur d'accent</p>
                <div className="flex gap-3">
                  {["#6366F1", "#8B5CF6", "#06B6D4", "#10B981", "#F59E0B", "#EC4899"].map((c, i) => (
                    <button key={c} className={`h-8 w-8 rounded-full border-2 transition-transform hover:scale-110 ${i === 0 ? "border-foreground scale-110" : "border-transparent"}`} style={{ backgroundColor: c }} />
                  ))}
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}