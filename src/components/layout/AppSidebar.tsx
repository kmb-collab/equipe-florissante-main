import { useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { UserAvatar } from "@/components/shared/Avatar";
import { useAuth } from "@/contexts/AuthContext";
import {
  LayoutDashboard, BarChart3, Users, FolderKanban, Link2, Star,
  FileText, Settings, Shield, ChevronLeft, ChevronRight, LogOut, User,
} from "lucide-react";

const navSections = [
  {
    label: "Vue d'ensemble",
    items: [
      { to: "/", icon: LayoutDashboard, label: "Tableau de bord" },
      { to: "/analytiques", icon: BarChart3, label: "Analytiques" },
    ],
  },
  {
    label: "Gestion",
    items: [
      { to: "/stagiaires", icon: Users, label: "Stagiaires", badge: 8 },
      { to: "/projets", icon: FolderKanban, label: "Projets" },
      { to: "/assignations", icon: Link2, label: "Assignations" },
    ],
  },
  {
    label: "Évaluation",
    items: [
      { to: "/evaluations", icon: Star, label: "Évaluations", badge: 3 },
      { to: "/rapports", icon: FileText, label: "Rapports" },
    ],
  },
  {
    label: "Administration",
    items: [
      { to: "/admin/utilisateurs", icon: Shield, label: "Utilisateurs" },
      { to: "/parametres", icon: Settings, label: "Paramètres" },
    ],
  },
];

export function AppSidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const { profile, signOut } = useAuth();

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 flex h-screen flex-col border-r border-border transition-all duration-300",
        collapsed ? "w-16" : "w-[280px]"
      )}
      style={{ background: "var(--gradient-sidebar)" }}
    >
      {/* Header */}
      <div className="flex h-[60px] items-center gap-3 border-b border-border px-4">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg gradient-primary">
          <span className="text-sm font-bold text-primary-foreground">SF</span>
        </div>
        {!collapsed && (
          <span className="text-base font-bold text-foreground tracking-tight">StageFlow</span>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="ml-auto flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-6">
        {navSections.map((section) => (
          <div key={section.label}>
            {!collapsed && (
              <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground/60">
                {section.label}
              </p>
            )}
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const isActive = location.pathname === item.to || (item.to !== "/" && location.pathname.startsWith(item.to));
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={cn(
                      "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200",
                      isActive
                        ? "bg-primary/15 text-primary"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground hover:translate-x-0.5"
                    )}
                  >
                    {isActive && <div className="absolute left-0 h-6 w-[3px] rounded-r-full bg-primary" />}
                    <item.icon className={cn("h-5 w-5 shrink-0", isActive && "text-primary")} />
                    {!collapsed && (
                      <>
                        <span className="flex-1">{item.label}</span>
                        {item.badge && (
                          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary/20 px-1.5 text-[10px] font-bold text-primary">
                            {item.badge}
                          </span>
                        )}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-border p-3">
        <div
          onClick={() => setShowUserMenu(!showUserMenu)}
          className="relative flex cursor-pointer items-center gap-3 rounded-lg p-2 hover:bg-muted transition-colors"
        >
          <UserAvatar name={profile?.nom_complet || "Utilisateur"} size="sm" online />
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="truncate text-sm font-medium text-foreground">{profile?.nom_complet || "Utilisateur"}</p>
              <p className="truncate text-[11px] text-muted-foreground">{profile?.poste || "Collaborateur"}</p>
            </div>
          )}
          {showUserMenu && !collapsed && (
            <div className="absolute bottom-full left-0 mb-2 w-full rounded-lg border border-border bg-popover p-1 shadow-lg">
              <button className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-foreground hover:bg-muted transition-colors"
                onClick={() => { setShowUserMenu(false); navigate("/parametres"); }}>
                <User className="h-4 w-4" /> Mon profil
              </button>
              <button className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-foreground hover:bg-muted transition-colors"
                onClick={() => { setShowUserMenu(false); navigate("/parametres"); }}>
                <Settings className="h-4 w-4" /> Paramètres
              </button>
              <div className="my-1 border-t border-border" />
              <button className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-destructive hover:bg-destructive/10 transition-colors"
                onClick={() => { signOut(); navigate("/login"); }}>
                <LogOut className="h-4 w-4" /> Déconnexion
              </button>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}