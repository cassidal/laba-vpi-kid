import { ReactNode, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard,
  CheckSquare,
  FolderKanban,
  Users,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { authService } from "@/lib/auth";
import { apiClient } from "@/lib/api";
import type { UserDTO } from "@/types/api";

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = useState<UserDTO | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!authService.isAuthenticated()) {
      navigate("/auth");
      return;
    }

    apiClient
      .getCurrentUser()
      .then(setUser)
      .catch(() => {
        authService.logout();
      });
  }, [navigate]);

  const handleLogout = () => {
    authService.logout();
  };

  const navItems = [
    { path: "/dashboard", icon: LayoutDashboard, label: "Дашборд" },
    { path: "/tasks", icon: CheckSquare, label: "Задачи" },
    { path: "/projects", icon: FolderKanban, label: "Проекты" },
    { path: "/groups", icon: Users, label: "Группы" },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-50 w-64 bg-sidebar border-r border-sidebar-border hidden lg:block">
        <div className="flex flex-col h-full">
          <div className="p-6 border-b border-sidebar-border">
            <h1 className="text-xl font-bold text-sidebar-foreground">АС КИД</h1>
            {user && (
              <div className="mt-4 pt-4 border-t border-sidebar-border">
                <p className="text-sm font-medium text-sidebar-foreground truncate">
                  {user.fullName}
                </p>
                <p className="text-xs text-sidebar-foreground/70 mt-1">
                  {user.position}
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <span className="text-xs text-sidebar-foreground/70">БРС:</span>
                  <span className="text-sm font-bold text-sidebar-primary">
                    {user.brs}
                  </span>
                </div>
              </div>
            )}
          </div>

          <nav className="flex-1 p-4 space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname.startsWith(item.path);
              return (
                <Link key={item.path} to={item.path}>
                  <Button
                    variant="ghost"
                    className={cn(
                      "w-full justify-start gap-3",
                      isActive
                        ? "bg-sidebar-accent text-sidebar-accent-foreground"
                        : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                    )}
                  >
                    <Icon className="h-5 w-5" />
                    {item.label}
                  </Button>
                </Link>
              );
            })}
          </nav>

          <div className="p-4 border-t border-sidebar-border">
            <Button
              onClick={handleLogout}
              variant="ghost"
              className="w-full justify-start gap-3 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            >
              <LogOut className="h-5 w-5" />
              Выход
            </Button>
          </div>
        </div>
      </aside>

      {/* Mobile header */}
      <header className="lg:hidden fixed top-0 inset-x-0 z-40 bg-card border-b border-border">
        <div className="flex items-center justify-between p-4">
          <h1 className="text-lg font-bold">АС КИД</h1>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </Button>
        </div>
      </header>

      {/* Mobile menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-30 bg-sidebar pt-16">
          <div className="flex flex-col h-full">
            {user && (
              <div className="p-6 border-b border-sidebar-border">
                <p className="text-sm font-medium text-sidebar-foreground">
                  {user.fullName}
                </p>
                <p className="text-xs text-sidebar-foreground/70 mt-1">
                  {user.position}
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <span className="text-xs text-sidebar-foreground/70">БРС:</span>
                  <span className="text-sm font-bold text-sidebar-primary">
                    {user.brs}
                  </span>
                </div>
              </div>
            )}

            <nav className="flex-1 p-4 space-y-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname.startsWith(item.path);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <Button
                      variant="ghost"
                      className={cn(
                        "w-full justify-start gap-3",
                        isActive
                          ? "bg-sidebar-accent text-sidebar-accent-foreground"
                          : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                      )}
                    >
                      <Icon className="h-5 w-5" />
                      {item.label}
                    </Button>
                  </Link>
                );
              })}
            </nav>

            <div className="p-4 border-t border-sidebar-border">
              <Button
                onClick={handleLogout}
                variant="ghost"
                className="w-full justify-start gap-3 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              >
                <LogOut className="h-5 w-5" />
                Выход
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Main content */}
      <main className="lg:ml-64 min-h-screen pt-16 lg:pt-0">
        <div className="p-6 lg:p-8">{children}</div>
      </main>
    </div>
  );
}
