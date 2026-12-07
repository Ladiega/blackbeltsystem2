"use client";

import Image from "next/image";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { LogOut, User } from "lucide-react";

export default function Navbar() {
  const { nombreUsuario, logout } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
      <div className="flex h-14 items-center justify-between gap-4 px-4 md:px-10">
        <Link href="/" className="flex items-center gap-2 md:hidden">
          <Image
            src="/images/blackbelt-icon.svg"
            alt=""
            width={64}
            height={64}
            className="h-7 w-7"
            priority
          />
          <span className="text-sm font-semibold tracking-[-0.01em] text-foreground">
            Black Belt System
          </span>
        </Link>

        <p className="hidden font-mono text-[11px] uppercase tracking-[0.18em] text-muted md:block">
          Sistema de gestión · Jiu-Jitsu
        </p>

        <div className="flex items-center gap-2 md:gap-5">
          <div className="hidden min-w-0 text-right sm:block">
            <p className="truncate text-sm font-medium leading-tight text-foreground">
              {nombreUsuario}
            </p>
            <p className="label mt-0.5">Instructor</p>
          </div>

          <div className="hidden h-8 w-8 items-center justify-center border border-border bg-surface text-foreground sm:flex">
            <User className="h-4 w-4" strokeWidth={1.75} />
          </div>

          <button
            onClick={logout}
            className="btn-icon"
            aria-label="Cerrar sesión"
            title="Cerrar sesión"
          >
            <LogOut className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </header>
  );
}
