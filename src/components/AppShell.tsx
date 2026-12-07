"use client";

import { useAuth } from "@/contexts/AuthContext";
import { useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";
import Link from "next/link";
import { LayoutGrid, Users, UserPlus } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import Navbar from "@/components/Navbar";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { isLoggedIn, cargando } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const esLogin = pathname === "/login";

  useEffect(() => {
    if (!cargando && !esLogin && !isLoggedIn) {
      router.replace("/login");
    }
  }, [cargando, esLogin, isLoggedIn, router]);

  if (esLogin) {
    return <>{children}</>;
  }

  if (cargando || !isLoggedIn) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <div className="flex flex-1">
        <Sidebar />
        <main className="min-w-0 flex-1 px-4 py-8 pb-24 md:px-10 md:py-10 md:pb-10">
          {children}
        </main>
      </div>
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-paper md:hidden">
        <MobileNav />
      </div>
    </div>
  );
}

function MobileNav() {
  const pathname = usePathname();
  const links = [
    { href: "/", label: "Inicio", icon: LayoutGrid },
    { href: "/alumnos", label: "Alumnos", icon: Users },
    { href: "/alumnos/nuevo", label: "Nuevo", icon: UserPlus },
  ];

  return (
    <nav className="flex h-16 items-center justify-around" aria-label="Navegación móvil">
      {links.map((link) => {
        const isActive = pathname === link.href;
        const Icon = link.icon;
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={isActive ? "page" : undefined}
            className={`flex flex-col items-center gap-1 px-3 py-1 text-[10px] font-medium transition-colors ${
              isActive ? "text-accent" : "text-muted hover:text-foreground"
            }`}
          >
            <Icon className="h-5 w-5" strokeWidth={1.75} />
            <span className="uppercase tracking-[0.12em]">{link.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
