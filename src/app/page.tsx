"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/libs/supabase";
import {
  ORDEN_CINTURONES,
  getColorTailwind,
  getIndiceGlobal,
  getLabelCinturon,
  getTotalGrados,
  type Alumno,
} from "@/libs/types";
import { ArrowUpRight } from "lucide-react";

const celdasEstadisticas = [
  { key: "total", label: "Total alumnos" },
  { key: "activos", label: "Alumnos activos" },
  { key: "grados", label: "Grados del sistema" },
  { key: "promedio", label: "Promedio de grado" },
] as const;

export default function Dashboard() {
  const [alumnos, setAlumnos] = useState<Alumno[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let activo = true;
    (async () => {
      try {
        const { data, error } = await supabase.from("alumnos").select("*");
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

  const totalAlumnos = alumnos.length;
  const alumnosActivos = alumnos.filter((a) => a.activo).length;
  const totalGrados = getTotalGrados();

  const distribucion = ORDEN_CINTURONES.map((c) => ({
    ...c,
    cantidad: alumnos.filter((a) => a.color_cinturon === c.color).length,
  }));

  const promedioGrado =
    totalAlumnos > 0
      ? alumnos.reduce((acc, a) => acc + getIndiceGlobal(a.color_cinturon, a.grado), 0) / totalAlumnos
      : 0;

  const maxPorColor = Math.max(...distribucion.map((d) => d.cantidad), 1);

  const topAlumnos = alumnos
    .filter((a) => a.activo)
    .sort((a, b) => getIndiceGlobal(b.color_cinturon, b.grado) - getIndiceGlobal(a.color_cinturon, a.grado))
    .slice(0, 5);

  const valores: Record<(typeof celdasEstadisticas)[number]["key"], string> = {
    total: String(totalAlumnos),
    activos: String(alumnosActivos),
    grados: String(totalGrados),
    promedio: promedioGrado.toFixed(1),
  };

  return (
    <div className="mx-auto max-w-6xl">
      <header className="border-b border-border pb-6">
        <p className="eyebrow">Panel general</p>
        <h1 className="page-title mt-2">Dashboard</h1>
        <p className="mt-2 max-w-xl text-sm text-muted">
          Vista general del estado de la academia, sus alumnos y la progresión de cinturones.
        </p>
      </header>

      <section aria-label="Indicadores generales" className="grid grid-cols-2 border-b border-border md:grid-cols-4">
        {celdasEstadisticas.map((celda, index) => (
          <div
            key={celda.key}
            className={`px-4 py-6 md:px-6 md:py-7 ${
              index % 2 === 1 ? "border-l border-border" : ""
            } ${index >= 2 ? "border-t border-border md:border-t-0" : ""} ${
              index > 0 ? "md:border-l md:border-border" : ""
            }`}
          >
            <p className="label">{celda.label}</p>
            <p className="stat-number mt-3">{valores[celda.key]}</p>
          </div>
        ))}
      </section>

      <div className="grid grid-cols-1 gap-12 py-9 lg:grid-cols-2 lg:gap-16">
        <section aria-labelledby="distribucion-cinturon">
          <div className="flex items-baseline justify-between border-b border-border pb-3">
            <h2 id="distribucion-cinturon" className="section-title">
              Distribución por cinturón
            </h2>
            <span className="label">{totalAlumnos} registrados</span>
          </div>

          <div>
            {distribucion.map((d) => {
              const ancho = (d.cantidad / maxPorColor) * 100;
              return (
                <div key={d.color} className="flex items-center gap-3 border-b border-border py-3 last:border-b-0">
                  <span
                    aria-hidden="true"
                    className={`h-3 w-7 shrink-0 ${getColorTailwind(d.color)}`}
                  />
                  <span className="w-20 shrink-0 text-sm text-foreground">{d.nombre}</span>
                  <div className="h-1.5 min-w-0 flex-1 bg-surface">
                    <div
                      className={`h-full ${getColorTailwind(d.color)}`}
                      style={{ width: `${ancho}%` }}
                    />
                  </div>
                  <span className="w-8 shrink-0 text-right font-mono text-sm text-foreground">
                    {d.cantidad}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="alumnos-avanzados">
          <div className="flex items-baseline justify-between border-b border-border pb-3">
            <h2 id="alumnos-avanzados" className="section-title">
              Alumnos más avanzados
            </h2>
            <Link
              href="/alumnos"
              className="label inline-flex items-center gap-1 transition-colors hover:text-accent"
            >
              Ver todos
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>

          <div>
            {topAlumnos.map((a, i) => (
              <Link
                key={a.id}
                href={`/alumnos/${a.id}`}
                className="group flex items-center gap-3 border-b border-border py-3 last:border-b-0"
              >
                <span className="w-6 shrink-0 font-mono text-xs text-muted">
                  {String(i + 1).padStart(2, "0")}
                </span>

                {a.foto_url ? (
                  <img
                    src={a.foto_url}
                    alt=""
                    className="h-9 w-9 shrink-0 border border-border object-cover"
                  />
                ) : (
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center font-mono text-xs font-medium ${getColorTailwind(
                      a.color_cinturon
                    )}`}
                  >
                    {a.nombre.charAt(0)}
                    {a.apellido.charAt(0)}
                  </span>
                )}

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground transition-colors group-hover:text-accent">
                    {a.nombre} {a.apellido}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-muted">
                    {getLabelCinturon(a.color_cinturon, a.grado)}
                  </p>
                </div>

                <span className="shrink-0 font-mono text-sm text-foreground">{a.grado}°</span>
              </Link>
            ))}

            {topAlumnos.length === 0 && (
              <p className="py-10 text-center text-sm text-muted">No hay alumnos registrados.</p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
