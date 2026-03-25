import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const { signIn } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast({ title: "Erreur", description: "Veuillez remplir tous les champs.", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const { error } = await signIn(email, password);
      if (error) {
        toast({ title: "Erreur de connexion", description: error, variant: "destructive" });
      } else {
        navigate("/");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen">
      {/* Left Visual */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 relative overflow-hidden" style={{ background: "linear-gradient(135deg, #07090F 0%, #0D1117 50%, #111827 100%)" }}>
        <div className="absolute inset-0 overflow-hidden">
          {[...Array(6)].map((_, i) => (
            <motion.div key={i} className="absolute rounded-full opacity-10"
              style={{ width: 100 + i * 60, height: 100 + i * 60, background: i % 2 === 0 ? "linear-gradient(135deg, #6366F1, #06B6D4)" : "linear-gradient(135deg, #8B5CF6, #6366F1)", left: `${10 + i * 15}%`, top: `${5 + i * 12}%` }}
              animate={{ y: [0, -20, 0], x: [0, 10, 0], rotate: [0, 5, 0] }}
              transition={{ duration: 6 + i * 2, repeat: Infinity, ease: "easeInOut" }}
            />
          ))}
        </div>
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-16">
            <div className="h-10 w-10 rounded-xl gradient-primary flex items-center justify-center">
              <span className="text-lg font-bold text-primary-foreground">SF</span>
            </div>
            <span className="text-xl font-bold text-foreground">StageFlow</span>
          </div>
          <div className="max-w-md">
            <h1 className="text-4xl font-bold leading-tight mb-4 text-foreground">
              Gérez vos stagiaires<br />
              <span className="bg-clip-text text-transparent" style={{ backgroundImage: "var(--gradient-primary)" }}>avec excellence</span>
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              La plateforme complète pour le suivi des stages, l'évaluation des performances et la gestion de vos projets internes.
            </p>
          </div>
        </div>
        <div className="relative z-10">
          <div className="rounded-xl border border-border bg-card/50 backdrop-blur-sm p-5 max-w-md">
            <p className="text-sm text-muted-foreground italic mb-3">
              "StageFlow a transformé notre façon de gérer les stagiaires. Les évaluations sont désormais structurées et le suivi est impeccable."
            </p>
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-full gradient-primary flex items-center justify-center text-xs font-bold text-primary-foreground">SL</div>
              <div>
                <p className="text-sm font-medium text-foreground">Bienvenu Messanga</p>
                <p className="text-xs text-muted-foreground">Directeur RH — TechCorp</p>
              </div>
            </div>
          </div>
          <div className="mt-6 flex gap-8 text-muted-foreground">
            <div><span className="text-2xl font-bold text-foreground">50</span><p className="text-xs">Stagiaires gérés</p></div>
            <div><span className="text-2xl font-bold text-foreground">15</span><p className="text-xs">Projets suivis</p></div>
            <div><span className="text-2xl font-bold text-foreground">70%</span><p className="text-xs">Satisfaction</p></div>
          </div>
        </div>
      </div>

      {/* Right Form */}
      <div className="flex w-full lg:w-1/2 items-center justify-center p-8 bg-background">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="h-8 w-8 rounded-lg gradient-primary flex items-center justify-center text-sm font-bold text-primary-foreground">SF</div>
            <span className="font-bold text-foreground">StageFlow</span>
          </div>

          <h2 className="text-2xl font-bold text-foreground mb-1">Bienvenue 👋</h2>
          <p className="text-muted-foreground mb-8">Connectez-vous à votre espace</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label-upper mb-1.5 block">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input type="email" placeholder="votre@email.fr" value={email} onChange={e => setEmail(e.target.value)} className="pl-10 bg-surface border-border" required />
              </div>
            </div>
            <div>
              <label className="label-upper mb-1.5 block">Mot de passe</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input type={showPassword ? "text" : "password"} placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} className="pl-10 pr-10 bg-surface border-border" required />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-muted-foreground cursor-pointer">
                <input type="checkbox" className="rounded border-border" />
                Se souvenir de moi
              </label>
              <button type="button" className="text-primary hover:underline text-sm font-medium">Mot de passe oublié ?</button>
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading && <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />}
              {loading ? "Connexion..." : "Se connecter"}
            </Button>
          </form>

          <p className="mt-6 text-center text-xs text-muted-foreground">
            Accès réservé aux collaborateurs autorisés
          </p>

        </motion.div>
      </div>
    </div>
  );
}
