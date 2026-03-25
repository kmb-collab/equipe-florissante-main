import { motion } from "framer-motion";
import { Users, Briefcase, TrendingUp, ClipboardList, Plus, FolderKanban, Star, FileText, Clock, ArrowRight } from "lucide-react";
import { KPICard } from "@/components/shared/KPICard";
import { ProgressBar } from "@/components/shared/ProgressBar";
import { Button } from "@/components/ui/button";
import { useDashboardStats } from "@/hooks/use-supabase-data";
import { useAuth } from "@/contexts/AuthContext";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, PieChart, Pie, Cell } from "recharts";
import { Link } from "react-router-dom";
import { Skeleton } from "@/components/ui/skeleton";

const today = new Date();
const options: Intl.DateTimeFormatOptions = { weekday: "long", year: "numeric", month: "long", day: "numeric" };
const formattedDate = today.toLocaleDateString("fr-FR", options);

export default function Dashboard() {
  const { profile } = useAuth();
  const { data: stats, isLoading } = useDashboardStats();

  const firstName = profile?.nom_complet?.split(" ")[0] || "Utilisateur";

  if (isLoading) {
    return (
      <div className="space-y-8 animate-fade-in-up">
        <Skeleton className="h-10 w-80" />
        <div className="grid grid-cols-4 gap-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28" />)}</div>
        <div className="grid grid-cols-5 gap-6"><Skeleton className="col-span-3 h-72" /><Skeleton className="col-span-2 h-72" /></div>
      </div>
    );
  }

  const deptChartData = (stats?.deptStats || []).map(d => ({ name: d.nom, value: d.count, color: d.couleur }));
  const DONUT_COLORS = deptChartData.map(d => d.color || "#6366F1");

  return (
    <div className="space-y-8 animate-fade-in-up">
      <div>
        <h1 className="text-[28px] font-bold tracking-tight">Bonjour, {firstName} 👋</h1>
        <p className="mt-1 text-muted-foreground">
          Voici ce qui se passe dans votre entreprise aujourd'hui — <span className="capitalize">{formattedDate}</span>
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KPICard title="Total Stagiaires" value={stats?.totalStagiaires || 0} icon={<Users className="h-6 w-6 text-primary-foreground" />} colorClass="bg-primary/20" delay={0} />
        <KPICard title="Projets Actifs" value={stats?.projetsActifs || 0} icon={<Briefcase className="h-6 w-6 text-accent-foreground" />} colorClass="bg-accent/20" delay={1} />
        <KPICard title="Score Moyen" value={stats?.avgScore || 0} suffix="/10" icon={<TrendingUp className="h-6 w-6 text-success-foreground" />} colorClass="bg-success/20" delay={2} />
        <KPICard title="Évaluations" value={stats?.evaluationsCount || 0} icon={<ClipboardList className="h-6 w-6 text-warning-foreground" />} colorClass="bg-warning/20" delay={3} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="col-span-3 rounded-xl border border-border bg-card p-6 shadow-card">
          <h2 className="mb-4">Avancement des Projets</h2>
          {(stats?.projetsBarData || []).length > 0 ? (
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats?.projetsBarData} layout="vertical" margin={{ left: 20 }}>
                  <XAxis type="number" domain={[0, 100]} tick={{ fill: "hsl(215,16%,65%)", fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="name" width={140} tick={{ fill: "hsl(210,40%,96%)", fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: "hsl(221,39%,11%)", border: "1px solid hsl(212,37%,18%)", borderRadius: 8, color: "hsl(210,40%,96%)" }} />
                  <Bar dataKey="avancement" radius={[0, 6, 6, 0]} fill="url(#barGradient)" barSize={16} />
                  <defs>
                    <linearGradient id="barGradient" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="hsl(239,84%,67%)" />
                      <stop offset="100%" stopColor="hsl(188,95%,43%)" />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground py-8 text-center">Aucun projet actif</p>
          )}
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="col-span-2 rounded-xl border border-border bg-card p-6 shadow-card">
          <h2 className="mb-4">Répartition par Département</h2>
          {deptChartData.length > 0 ? (
            <div className="flex items-center gap-4">
              <div className="h-[200px] w-[200px]">
                <ResponsiveContainer>
                  <PieChart>
                    <Pie data={deptChartData} dataKey="value" innerRadius={55} outerRadius={85} paddingAngle={4} stroke="none">
                      {deptChartData.map((_, i) => <Cell key={i} fill={DONUT_COLORS[i]} />)}
                    </Pie>
                    <text x="50%" y="50%" textAnchor="middle" dominantBaseline="central" className="fill-foreground text-2xl font-bold">{stats?.totalStagiaires || 0}</text>
                    <text x="50%" y="58%" textAnchor="middle" dominantBaseline="central" className="fill-muted-foreground text-[10px]">Stagiaires</text>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2.5">
                {(stats?.deptStats || []).map((d) => (
                  <div key={d.id} className="flex items-center gap-2 text-sm">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: d.couleur || "#6366F1" }} />
                    <span className="text-muted-foreground">{d.nom}</span>
                    <span className="ml-auto font-medium">{d.count}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground py-8 text-center">Aucun département</p>
          )}
        </motion.div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
          className="rounded-xl border border-border bg-card p-6 shadow-card">
          <h2 className="mb-4">Projets à Échéance Proche</h2>
          <div className="space-y-4">
            {(stats?.projetsEcheance || []).map((p) => (
              <div key={p.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium truncate">{p.titre}</p>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${p.joursRestants < 3 ? "bg-destructive/15 text-destructive" : p.joursRestants < 14 ? "bg-warning/15 text-warning" : "bg-muted text-muted-foreground"}`}>
                    {p.joursRestants}j
                  </span>
                </div>
                <ProgressBar value={p.avancement || 0} size="sm" showLabel />
                <p className="text-[11px] text-muted-foreground flex items-center gap-1">
                  <Clock className="h-3 w-3" /> Échéance : {new Date(p.echeance).toLocaleDateString("fr-FR")}
                </p>
              </div>
            ))}
            {(stats?.projetsEcheance || []).length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">Aucun projet à échéance proche</p>
            )}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
          className="lg:col-span-2 rounded-xl border border-border bg-card p-6 shadow-card">
          <h2 className="mb-4">Actions Rapides</h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: Plus, label: "Ajouter un stagiaire", to: "/stagiaires", color: "text-primary" },
              { icon: FolderKanban, label: "Créer un projet", to: "/projets", color: "text-accent" },
              { icon: Star, label: "Nouvelle évaluation", to: "/evaluations", color: "text-warning" },
              { icon: FileText, label: "Générer un rapport", to: "/rapports", color: "text-success" },
            ].map((action) => (
              <Link key={action.label} to={action.to}
                className="flex flex-col items-center gap-2 rounded-xl border border-border bg-surface p-4 text-center transition-all hover:border-border-active hover:bg-card-hover hover:-translate-y-0.5">
                <action.icon className={`h-6 w-6 ${action.color}`} />
                <span className="text-xs font-medium text-muted-foreground">{action.label}</span>
              </Link>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
