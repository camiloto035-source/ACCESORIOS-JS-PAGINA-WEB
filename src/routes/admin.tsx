import { createFileRoute, Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";
import { LogOut, LayoutDashboard, Package, Upload, Star, BookOpen } from "lucide-react";
import { useAdminAuth } from "@/lib/admin-auth";

export const Route = createFileRoute("/admin")({
  ssr: false,
  head: () => ({ meta: [{ title: "Admin — Accesorios JS" }, { name: "robots", content: "noindex" }] }),
  component: AdminLayout,
});

function AdminLayout() {
  const auth = useAdminAuth();
  const navigate = useNavigate();
  const location = useRouterState({ select: (s) => s.location });
  const isLogin = location.pathname.startsWith("/admin/login");

  useEffect(() => {
    if (auth.loading) return;
    if (!isLogin && (!auth.session || !auth.isAdmin)) {
      void navigate({ to: "/admin/login" });
    }
  }, [auth.loading, auth.session, auth.isAdmin, isLogin, navigate]);

  if (auth.loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-sm text-muted-foreground">Cargando panel...</div>
      </div>
    );
  }

  if (isLogin) return <Outlet />;
  if (!auth.session || !auth.isAdmin) return null;

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link to="/admin" className="flex items-center gap-2">
            <div className="grid h-8 w-8 place-items-center rounded-md bg-primary font-display text-sm font-black text-primary-foreground">
              A
            </div>
            <span className="font-display text-base font-black">Admin</span>
          </Link>
          <nav className="hidden items-center gap-1 md:flex">
            <AdminLink to="/admin" icon={<LayoutDashboard className="h-4 w-4" />} label="Inicio" />
            <AdminLink to="/admin/productos" icon={<Package className="h-4 w-4" />} label="Productos" />
            <AdminLink to="/admin/importar" icon={<Upload className="h-4 w-4" />} label="Importar" />
            <AdminLink to="/admin/resenas" icon={<Star className="h-4 w-4" />} label="Reseñas" />
            <AdminLink to="/admin/wiki" icon={<BookOpen className="h-4 w-4" />} label="Wiki" />
          </nav>
          <div className="flex items-center gap-2">
            <span className="hidden text-xs text-muted-foreground sm:inline">{auth.user?.email}</span>
            <button
              onClick={() => auth.signOut()}
              className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-3 py-1.5 text-xs font-medium hover:border-primary/60"
            >
              <LogOut className="h-3.5 w-3.5" /> Salir
            </button>
          </div>
        </div>
        <nav className="flex items-center gap-1 overflow-x-auto border-t border-border px-4 py-2 md:hidden">
          <AdminLink to="/admin" icon={<LayoutDashboard className="h-4 w-4" />} label="Inicio" />
          <AdminLink to="/admin/productos" icon={<Package className="h-4 w-4" />} label="Productos" />
          <AdminLink to="/admin/importar" icon={<Upload className="h-4 w-4" />} label="Importar" />
            <AdminLink to="/admin/resenas" icon={<Star className="h-4 w-4" />} label="Reseñas" />
          <AdminLink to="/admin/wiki" icon={<BookOpen className="h-4 w-4" />} label="Wiki" />
        </nav>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <Outlet />
      </main>
    </div>
  );
}

function AdminLink({ to, icon, label }: { to: string; icon: React.ReactNode; label: string }) {
  return (
    <Link
      to={to}
      className="inline-flex shrink-0 items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium text-foreground/80 transition hover:bg-secondary hover:text-foreground"
      activeProps={{ className: "bg-primary/15 text-primary" }}
      activeOptions={{ exact: to === "/admin" }}
    >
      {icon}
      {label}
    </Link>
  );
}
