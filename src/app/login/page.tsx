"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { Eye, EyeOff } from "lucide-react";

function traducirError(mensaje?: string): string {
  if (!mensaje) return "Error al iniciar sesión";
  if (mensaje.includes("Invalid login credentials")) return "Correo o contraseña incorrectos";
  if (mensaje.includes("Email not confirmed")) return "Debes confirmar tu correo electrónico";
  if (mensaje.includes("fetch") || mensaje.includes("NetworkError")) {
    return "No se pudo conectar con el servidor. Revisa tu conexión o la configuración de Supabase.";
  }
  return mensaje;
}

export default function LoginPage() {
  const { login, isLoggedIn } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [clave, setClave] = useState("");
  const [mostrarClave, setMostrarClave] = useState(false);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    if (isLoggedIn) {
      router.replace("/");
    }
  }, [isLoggedIn, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCargando(true);
    setError("");

    const resultado = await login(email, clave);

    if (!resultado.exito) {
      setError(traducirError(resultado.error));
      setClave("");
      setCargando(false);
    }
  };

  if (isLoggedIn) {
    return null;
  }

  return (
    <div className="grid min-h-screen grid-cols-1 bg-background lg:grid-cols-[1.15fr_1fr]">
      {/* Identidad */}
      <section className="relative flex flex-col justify-between overflow-hidden border-b border-border bg-surface px-6 py-10 md:px-12 md:py-14 lg:border-b-0 lg:border-r">
        <div
          aria-hidden="true"
          className="pattern pointer-events-none absolute -right-10 -top-8 h-32 w-64 opacity-60"
        />
        <div
          aria-hidden="true"
          className="pattern pointer-events-none absolute -bottom-10 -left-8 h-36 w-72 opacity-40"
        />

        <div className="relative">
          <Image
            src="/images/blackbelt-system.svg"
            alt="Black Belt System"
            width={350}
            height={80}
            className="h-auto w-[210px] md:w-[250px]"
            priority
          />
        </div>

        <div className="relative my-12 max-w-md lg:my-0">
          <p className="eyebrow">Academia de Jiu-Jitsu</p>
          <h1 className="mt-4 text-[34px] font-semibold leading-[1.05] tracking-[-0.03em] text-foreground md:text-[44px]">
            Disciplina,
            <br />
            precisión
            <br />
            y progreso.
          </h1>
          <div className="mt-6 h-px w-16 bg-accent" aria-hidden="true" />
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-muted">
            Sistema de gestión para el registro de alumnos, grados, asistencias e
            historial deportivo de la academia.
          </p>
        </div>

        <div className="relative flex items-end justify-between gap-4">
          <p className="label">Proyecto Final SENA</p>
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
            Jiu-Jitsu
          </p>
        </div>
      </section>

      {/* Autenticación */}
      <section className="flex items-center justify-center bg-background px-6 py-14 md:px-12">
        <div className="w-full max-w-sm">
          <div className="lg:hidden">
            <Image
              src="/images/blackbelt-icon.svg"
              alt=""
              width={64}
              height={64}
              className="mb-6 h-9 w-9"
            />
          </div>

          <p className="eyebrow">Acceso al sistema</p>
          <h2 className="mt-3 text-[26px] font-semibold tracking-[-0.02em] text-foreground md:text-[30px]">
            Iniciar sesión
          </h2>
          <p className="mt-2 text-sm text-muted">
            Ingresa tus credenciales para acceder al panel.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label
                htmlFor="email"
                className="label mb-2 block"
              >
                Correo
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                }}
                placeholder="admin@blackbelt.com"
                className="field"
                autoComplete="email"
                required
              />
            </div>

            <div>
              <label
                htmlFor="clave"
                className="label mb-2 block"
              >
                Contraseña
              </label>
              <div className="relative">
                <input
                  id="clave"
                  type={mostrarClave ? "text" : "password"}
                  value={clave}
                  onChange={(e) => {
                    setClave(e.target.value);
                    setError("");
                  }}
                  placeholder="Ingresa tu contraseña"
                  className="field pr-11"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setMostrarClave(!mostrarClave)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted transition-colors hover:text-foreground"
                  aria-label={mostrarClave ? "Ocultar contraseña" : "Mostrar contraseña"}
                >
                  {mostrarClave ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="border-l-2 border-accent bg-accent/5 px-4 py-3"
              >
                <p className="text-sm text-accent">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={cargando || !email || !clave}
              className="btn btn-primary w-full"
            >
              {cargando ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent" />
                  Verificando...
                </>
              ) : (
                "Ingresar"
              )}
            </button>
          </form>

          <div className="mt-10 border-t border-border pt-5">
            <p className="label">Black Belt System · SENA</p>
          </div>
        </div>
      </section>
    </div>
  );
}
