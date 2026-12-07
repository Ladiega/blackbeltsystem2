"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Users, UserPlus } from "lucide-react";

const links = [
  { href: "/", label: "Dashboard", icon: Home },
  { href: "/alumnos", label: "Alumnos", icon: Users },
  { href: "/alumnos/nuevo", label: "Nuevo alumno", icon: UserPlus },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-64 shrink-0 flex-col border-r border-border bg-surface md:flex">
      <div className="border-b border-border px-6 py-7">
        <Link href="/" className="block" aria-label="Black Belt System - Inicio">
          <Image
            src="/images/blackbelt-system.svg"
            alt="Black Belt System"
            width={350}
            height={80}
            className="h-auto w-[170px]"
            priority
          />
        </Link>
        <p className="label mt-4">Academia de Jiu-Jitsu</p>
      </div>

      <nav className="flex-1 px-4 py-6" aria-label="Navegación principal">
        <p className="label px-3 pb-3">Navegación</p>
        <ul className="space-y-1">
          {links.map((link) => {
            const isActive = pathname === link.href;
            const Icon = link.icon;
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`relative flex items-center gap-3 px-3 py-2.5 text-sm transition-colors ${
                    isActive
                      ? "font-medium text-foreground"
                      : "text-muted hover:text-foreground"
                  }`}
                >
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-y-1 left-0 w-[3px] bg-accent"
                    />
                  )}
                  <Icon className="h-4 w-4" strokeWidth={1.75} />
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="relative overflow-hidden border-t border-border px-6 py-5">
        <div
          aria-hidden="true"
          className="pattern pointer-events-none absolute -right-4 bottom-0 h-16 w-28 opacity-50"
        />
        <p className="label relative">SENA · Proyecto final</p>
      </div>
    </aside>
  );
}
