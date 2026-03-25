import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown } from "lucide-react";

export interface KPICardProps {
  title: string;
  value: number;
  suffix?: string;
  variation?: number;
  icon: React.ReactNode;
  colorClass: string;
  delay?: number;
}

function useCountUp(target: number, duration = 1200) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const startTime = performance.now();
    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * target * 10) / 10);
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration]);
  return count;
}

export function KPICard({ title, value, suffix = "", variation, icon, colorClass, delay = 0 }: KPICardProps) {
  const displayValue = useCountUp(value);
  const isPositive = (variation ?? 0) >= 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: delay * 0.08, ease: [0.4, 0, 0.2, 1] }}
      className="group relative overflow-hidden rounded-xl border border-border bg-card p-6 shadow-card transition-all duration-300 hover:border-border-active hover:shadow-card-hover hover:-translate-y-0.5"
    >
      <div className="absolute inset-0 gradient-card opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      <div className="relative flex items-start justify-between">
        <div className="space-y-3">
          <p className="label-upper">{title}</p>
          <p className="text-kpi">
            {suffix === "%" ? displayValue.toFixed(1) : Math.round(displayValue)}
            <span className="text-lg font-semibold text-muted-foreground">{suffix}</span>
          </p>
          {variation !== undefined && (
            <div className={cn("flex items-center gap-1 text-xs font-medium", isPositive ? "text-success" : "text-destructive")}>
              {isPositive ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
              <span>{isPositive ? "+" : ""}{variation}% vs mois précédent</span>
            </div>
          )}
        </div>
        <div className={cn("flex h-12 w-12 items-center justify-center rounded-xl", colorClass)}>
          {icon}
        </div>
      </div>
    </motion.div>
  );
}