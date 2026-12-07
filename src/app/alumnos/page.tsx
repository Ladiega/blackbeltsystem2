"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { supabase } from "@/libs/supabase";
import { getColorTailwind, getLabelCinturon, type Alumno } from "@/libs/types";
import { Search, Plus, ArrowUpRight } from "lucide-react";

export default function ListaAlumnos() {
  const [alumnos, setAlumnos] = useState<Alumno[]>([]);
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState("");
  const [filtroCinturon, setFiltroCinturon] = useState("todos");
  const [error, setError] = useState("");

  useEffect(() => {
    let activo = true;
    (async () => {
      try {
        const { data, error } = await supabase
          .from("alumnos")
          .select("*")
          .order("apellido", { ascending: true });
        if (!activo) return;
        if (error) {
          setError(error.message);
        } else {
          setAlumnos(data || []);
        }
      } catch (err) {
        if (activo) setError(err instanceof Error ? err.message : "Error al cargar los datos");
      } finally {
        if (activo) setCargando(false);
      }
    })();
    return () => {
      activo = false;
    };
  }, []);

  const alumnosFiltrados = alumnos.filter((a) => {
    const coincideBusqueda =
      a.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      a.apellido.toLowerCase().includes(busqueda.toLowerCase()) ||
      a.identificacion.includes(busqueda) ||
      (a.email && a.email.toLowerCase().includes(busqueda.toLowerCase()));

    const coincideCinturon = filtroCinturon === "todos" || a.color_cinturon === filtroCinturon;

    return coincideBusqueda && coincideCinturon;
  });

  if (cargando) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-6xl border-l-2 border-accent bg-accent/5 px-5 py-4">
        <h2 className="text-sm font-medium text-foreground">Error al cargar los datos</h2>
        <p className="mt-1 text-sm text-muted">{error}</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl">
      <header className="flex flex-col gap-5 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Registro</p>
          <h1 className="page-title mt-2">Alumnos</h1>
          <p className="mt-2 text-sm text-muted">
            {alumnos.length} {alumnos.length === 1 ? "alumno registrado" : "alumnos registrados"}
          </p>
        </div>
        <Link href="/alumnos/nuevo" className="btn btn-primary">
          <Plus className="h-4 w-4" strokeWidth={1.75} />
          Nuevo alumno
        </Link>
      </header>

      <div className="flex flex-col gap-3 border-b border-border py-5 sm:flex-row">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            strokeWidth={1.75}
          />
          <label htmlFor="buscar-alumno" className="sr-only">
            Buscar alumno
          </label>
          <input
            id="buscar-alumno"
            type="text"
            placeholder="Buscar por nombre, apellido o identificación..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="field pl-10"
          />
        </div>

        <div>
          <label htmlFor="filtro-cinturon" className="sr-only">
            Filtrar por cinturón
          </label>
          <select
            id="filtro-cinturon"
            value={filtroCinturon}
            onChange={(e) => setFiltroCinturon(e.target.value)}
            className="field sm:w-44"
          >
            <option value="todos">Todos los cinturones</option>
            <option value="blanco">Blanco</option>
            <option value="azul">Azul</option>
            <option value="violeta">Violeta</option>
            <option value="marron">Marrón</option>
            <option value="negro">Negro</option>
          </select>
        </div>
      </div>

      {/* Tabla desktop */}
      <div className="hidden md:block">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-border">
              <th scope="col" className="label py-3 pr-4 font-medium">Alumno</th>
              <th scope="col" className="label py-3 pr-4 font-medium">Identificación</th>
              <th scope="col" className="label py-3 pr-4 font-medium">Cinturón</th>
              <th scope="col" className="label py-3 pr-4 font-medium">Celular</th>
              <th scope="col" className="label py-3 pr-4 font-medium">Estado</th>
              <th scope="col" className="label py-3 text-right font-medium">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {alumnosFiltrados.map((a) => (
              <tr key={a.id} className="border-b border-border transition-colors hover:bg-surface/50">
                <td className="py-4 pr-4">
                  <div className="flex items-center gap-3">
                    {a.foto_url ? (
                      <img
                        src={a.foto_url}
                        alt=""
                        className="h-10 w-10 border border-border object-cover"
                      />
                    ) : (
                      <span
                        className={`flex h-10 w-10 items-center justify-center font-mono text-xs font-medium ${getColorTailwind(
                          a.color_cinturon
                        )}`}
                      >
                        {a.nombre.charAt(0)}
                        {a.apellido.charAt(0)}
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">
                        {a.nombre} {a.apellido}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-muted">
                        {a.email || "Sin correo"}
                      </p>
                    </div>
                  </div>
                </td>

                <td className="py-4 pr-4 font-mono text-xs text-muted">{a.identificacion}</td>

                <td className="py-4 pr-4">
                  <span className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className={`h-3 w-6 shrink-0 ${getColorTailwind(a.color_cinturon)}`}
                    />
                    <span className="text-xs text-foreground">
                      {getLabelCinturon(a.color_cinturon, a.grado)}
                    </span>
                  </span>
                </td>

                <td className="py-4 pr-4 font-mono text-xs text-muted">
                  {a.celular || "—"}
                </td>

                <td className="py-4 pr-4">
                  <span className="inline-flex items-center gap-2 text-xs">
                    <span
                      aria-hidden="true"
                      className={`h-2 w-2 ${a.activo ? "bg-success" : "bg-accent"}`}
                    />
                    <span className={a.activo ? "text-foreground" : "text-muted"}>
                      {a.activo ? "Activo" : "Inactivo"}
                    </span>
                  </span>
                </td>

                <td className="py-4 text-right">
                  <Link
                    href={`/alumnos/${a.id}`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-muted transition-colors hover:text-accent"
                  >
                    Ver
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </td>
              </tr>
            ))}

            {alumnosFiltrados.length === 0 && (
              <tr>
                <td colSpan={6} className="py-16 text-center">
                  <p className="text-sm text-muted">No se encontraron alumnos.</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Lista móvil */}
      <div className="md:hidden">
        {alumnosFiltrados.map((a) => (
          <Link
            key={a.id}
            href={`/alumnos/${a.id}`}
            className="flex items-center gap-3 border-b border-border py-4 transition-colors hover:bg-surface/50"
          >
            {a.foto_url ? (
              <img
                src={a.foto_url}
                alt=""
                className="h-12 w-12 shrink-0 border border-border object-cover"
              />
            ) : (
              <span
                className={`flex h-12 w-12 shrink-0 items-center justify-center font-mono text-sm font-medium ${getColorTailwind(
                  a.color_cinturon
                )}`}
              >
                {a.nombre.charAt(0)}
                {a.apellido.charAt(0)}
              </span>
            )}

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-foreground">
                {a.nombre} {a.apellido}
              </p>
              <p className="mt-0.5 truncate font-mono text-[11px] text-muted">
                {a.identificacion}
              </p>
              <span className="mt-1 flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className={`h-2.5 w-5 shrink-0 ${getColorTailwind(a.color_cinturon)}`}
                />
                <span className="truncate text-xs text-muted">
                  {getLabelCinturon(a.color_cinturon, a.grado)}
                </span>
              </span>
            </div>

            <div className="flex shrink-0 flex-col items-end gap-1">
              <span className="inline-flex items-center gap-2 text-xs">
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 shrink-0 ${a.activo ? "bg-success" : "bg-accent"}`}
                />
                <span className={a.activo ? "text-foreground" : "text-muted"}>
                  {a.activo ? "Activo" : "Inactivo"}
                </span>
              </span>
              <ArrowUpRight className="h-4 w-4 text-muted" aria-hidden="true" />
            </div>
          </Link>
        ))}

        {alumnosFiltrados.length === 0 && (
          <p className="py-16 text-center text-sm text-muted">No se encontraron alumnos.</p>
        )}
      </div>
    </div>
  );
}
