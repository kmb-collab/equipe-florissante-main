import { motion } from "framer-motion";
import { KPICard } from "@/components/shared/KPICard";
import { Clock, Briefcase, CalendarCheck, ClipboardList, Star, Users } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, PieChart, Pie, Cell, AreaChart, Area, CartesianGrid } from "recharts";

const admissionsData = [
  { mois: "Mar", count: 3 }, { mois: "Avr", count: 5 }, { mois: "Mai", count: 4 }, { mois: "Jun", count: 7 },
  { mois: "Jul", count: 2 }, { mois: "Aoû", count: 1 }, { mois: "Sep", count: 8 }, { mois: "Oct", count: 6 },
  { mois: "Nov", count: 4 }, { mois: "Déc", count: 3 }, { mois: "Jan", count: 5 }, { mois: "Fév", count: 4 },
];

const deptPerf = [
  { dept: "Dev", score: 8.2 }, { dept: "Design", score: 7.8 }, { dept: "Data", score: 9.0 },
  { dept: "Marketing", score: 7.4 }, { dept: "DevOps", score: 8.1 },
];

const recommandations = [
  { name: "À embaucher", value: 8, color: "#10B981" },
  { name: "À recommander", value: 15, color: "#6366F1" },
  { name: "Neutre", value: 7, color: "#94A3B8" },
  { name: "Non recommandé", value: 2, color: "#EF4444" },
];

const universites = [
  { name: "Télécom Paris", count: 8 }, { name: "Paris-Saclay", count: 6 },
  { name: "INSA Toulouse", count: 5 }, { name: "Polytech Lyon", count: 4 }, { name: "ENSAI", count: 3 },
];

export default function Analytiques() {
  return (
    <div className="space-y-8 animate-fade-in-up">
      <div>
        <h1>Analytiques</h1>
        <p className="text-sm text-muted-foreground mt-1">Vue d'ensemble avancée des performances</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        <KPICard title="Durée moyenne des stages" value={5.2} suffix=" mois" variation={3} icon={<Clock className="h-6 w-6 text-primary-foreground" />} colorClass="bg-primary/20" delay={0} />
        <KPICard title="Taux de conversion embauche" value={24} suffix="%" variation={8} icon={<Briefcase className="h-6 w-6 text-success-foreground" />} colorClass="bg-success/20" delay={1} />
        <KPICard title="Projets livrés à temps" value={78} suffix="%" variation={5} icon={<CalendarCheck className="h-6 w-6 text-accent-foreground" />} colorClass="bg-accent/20" delay={2} />
        <KPICard title="Évaluations complétées" value={32} variation={12} icon={<ClipboardList className="h-6 w-6 text-info-foreground" />} colorClass="bg-info/20" delay={3} />
        <KPICard title="Score moyen global" value={8.1} suffix="/10" variation={4.2} icon={<Star className="h-6 w-6 text-warning-foreground" />} colorClass="bg-warning/20" delay={4} />
        <KPICard title="Taux d'occupation" value={86} suffix="%" variation={-2} icon={<Users className="h-6 w-6 text-primary-foreground" />} colorClass="bg-primary/20" delay={5} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Admissions */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="rounded-xl border border-border bg-card p-6 shadow-card">
          <h2 className="mb-4">Évolution des admissions</h2>
          <div className="h-[250px]">
            <ResponsiveContainer>
              <AreaChart data={admissionsData}>
                <defs><linearGradient id="admGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#6366F1" stopOpacity={0.3} /><stop offset="100%" stopColor="#6366F1" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(212,37%,18%)" vertical={false} />
                <XAxis dataKey="mois" tick={{ fill: "#94A3B8", fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#94A3B8", fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: "#111827", border: "1px solid #1E2D40", borderRadius: 8, color: "#F1F5F9" }} />
                <Area type="monotone" dataKey="count" stroke="#6366F1" strokeWidth={2} fill="url(#admGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Performance par département */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="rounded-xl border border-border bg-card p-6 shadow-card">
          <h2 className="mb-4">Performance par département</h2>
          <div className="h-[250px]">
            <ResponsiveContainer>
              <BarChart data={deptPerf}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(212,37%,18%)" vertical={false} />
                <XAxis dataKey="dept" tick={{ fill: "#94A3B8", fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 10]} tick={{ fill: "#94A3B8", fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: "#111827", border: "1px solid #1E2D40", borderRadius: 8, color: "#F1F5F9" }} />
                <Bar dataKey="score" radius={[6, 6, 0, 0]} fill="url(#barGrad2)" barSize={36} />
                <defs><linearGradient id="barGrad2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#6366F1" /><stop offset="100%" stopColor="#06B6D4" /></linearGradient></defs>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Recommandations */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
          className="rounded-xl border border-border bg-card p-6 shadow-card">
          <h2 className="mb-4">Répartition des recommandations</h2>
          <div className="flex items-center gap-6">
            <div className="h-[200px] w-[200px]">
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={recommandations} dataKey="value" innerRadius={55} outerRadius={85} paddingAngle={4} stroke="none">
                    {recommandations.map((r, i) => <Cell key={i} fill={r.color} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-3">
              {recommandations.map(r => (
                <div key={r.name} className="flex items-center gap-2 text-sm">
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: r.color }} />
                  <span className="text-muted-foreground">{r.name}</span>
                  <span className="ml-auto font-bold">{r.value}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Top universités */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
          className="rounded-xl border border-border bg-card p-6 shadow-card">
          <h2 className="mb-4">Top 5 universités partenaires</h2>
          <div className="h-[200px]">
            <ResponsiveContainer>
              <BarChart data={universites} layout="vertical">
                <XAxis type="number" tick={{ fill: "#94A3B8", fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" width={120} tick={{ fill: "#F1F5F9", fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: "#111827", border: "1px solid #1E2D40", borderRadius: 8, color: "#F1F5F9" }} />
                <Bar dataKey="count" radius={[0, 6, 6, 0]} fill="#06B6D4" barSize={18} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>
    </div>
  );
}