"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/libs/supabase";
import {
  ORDEN_CINTURONES,
  GRADOS,
  GRADOS_POR_CINTURON,
  getIndiceGlobal,
  getTotalGrados,
  getLabelCinturon,
  getColorTailwind,
  type Alumno,
  type EventoProgreso,
  type Grado,
} from "@/libs/types";
import {
  ArrowLeft,
  Mail,
  Phone,
  Shield,
  Calendar,
  MapPin,
  Pencil,
  TrendingUp,
  Award,
} from "lucide-react";
import PhotoUpload from "@/components/PhotoUpload";

const tipoEventoLabel: Record<EventoProgreso["tipo"], string> = {
  grado: "Grado",
  competencia: "Competencia",
  seminario: "Seminario",
};

function marcadorEvento(tipo: EventoProgreso["tipo"]) {
  if (tipo === "grado") return "bg-accent";
  if (tipo === "competencia") return "bg-foreground";
  return "border border-foreground bg-background";
}

export default function PerfilAlumno() {
  const params = useParams();
  const id = params.id as string;
  const [alumno, setAlumno] = useState<Alumno | null>(null);
  const [eventos, setEventos] = useState<EventoProgreso[]>([]);
  const [cargando, setCargando] = useState(true);
  const [ascendiendo, setAscendiendo] = useState(false);
  const [mostrarModalEvento, setMostrarModalEvento] = useState(false);
  const [tipoEvento, setTipoEvento] = useState<"competencia" | "seminario">("competencia");
  const [descEvento, setDescEvento] = useState("");
  const [guardandoEvento, setGuardandoEvento] = useState(false);

  const cargarDatos = useCallback(async () => {
    const [alumnoResult, eventosResult] = await Promise.all([
      supabase.from("alumnos").select("*").eq("id", id).single(),
      supabase.from("eventos_progreso").select("*").eq("alumno_id", id).order("fecha", { ascending: false }),
    ]);
    setAlumno(alumnoResult.data);
    setEventos(eventosResult.data || []);
    setCargando(false);
  }, [id]);

  useEffect(() => {
    let activo = true;
    Promise.all([
      supabase.from("alumnos").select("*").eq("id", id).single(),
      supabase.from("eventos_progreso").select("*").eq("alumno_id", id).order("fecha", { ascending: false }),
    ])
      .then(([alumnoResult, eventosResult]) => {
        if (!activo) return;
        setAlumno(alumnoResult.data);
        setEventos(eventosResult.data || []);
        setCargando(false);
      })
      .catch(() => {
        if (activo) setCargando(false);
      });
    return () => {
      activo = false;
    };
  }, [id]);

  async function ascenderGrado() {
    if (!alumno) return;
    setAscendiendo(true);

    const indiceActual = getIndiceGlobal(alumno.color_cinturon, alumno.grado);
    const totalGrados = getTotalGrados();

    if (indiceActual >= totalGrados - 1) {
      setAscendiendo(false);
      return;
    }

    const nuevoIndice = indiceActual + 1;
    const nuevoColorIdx = Math.floor(nuevoIndice / GRADOS_POR_CINTURON);
    const nuevoGrado = (nuevoIndice % GRADOS_POR_CINTURON) as Grado;
    const nuevoColor = ORDEN_CINTURONES[nuevoColorIdx].color;

    const colorAnterior = alumno.color_cinturon;
    const gradoAnterior = alumno.grado;
    const esCambioColor = colorAnterior !== nuevoColor;

    const descripcion = esCambioColor
      ? `Ascenso de ${getLabelCinturon(colorAnterior, gradoAnterior)} a ${getLabelCinturon(nuevoColor, nuevoGrado)}`
      : `Ascenso a ${nuevoGrado}° grado ${nuevoColor}`;

    await Promise.all([
      supabase
        .from("alumnos")
        .update({ color_cinturon: nuevoColor, grado: nuevoGrado })
        .eq("id", id),
      supabase.from("eventos_progreso").insert({
        alumno_id: id,
        fecha: new Date().toISOString().split("T")[0],
        descripcion,
        tipo: "grado",
      }),
    ]);

    await cargarDatos();
    setAscendiendo(false);
  }

  async function registrarEvento(e: React.FormEvent) {
    e.preventDefault();
    if (!descEvento.trim()) return;
    setGuardandoEvento(true);

    await supabase.from("eventos_progreso").insert({
      alumno_id: id,
      fecha: new Date().toISOString().split("T")[0],
      descripcion: descEvento,
      tipo: tipoEvento,
    });

    setDescEvento("");
    setMostrarModalEvento(false);
    setGuardandoEvento(false);
    await cargarDatos();
  }

  if (cargando) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
      </div>
    );
  }

  if (!alumno) {
    return (
      <div className="mx-auto max-w-5xl py-20 text-center">
        <h2 className="section-title">Alumno no encontrado</h2>
        <Link href="/alumnos" className="mt-3 inline-block text-sm text-accent hover:underline">
          Volver a la lista
        </Link>
      </div>
    );
  }

  const indiceGlobal = getIndiceGlobal(alumno.color_cinturon, alumno.grado);
  const totalGrados = getTotalGrados();
  const porcentajeProgreso = ((indiceGlobal + 1) / totalGrados) * 100;
  const puedeAscender = indiceGlobal < totalGrados - 1;

  const eventosAscenso = eventos.filter((e) => e.tipo === "grado");
  const competencias = eventos.filter((e) => e.tipo === "competencia");
  const seminarios = eventos.filter((e) => e.tipo === "seminario");

  const datosPersonales = [
    { label: "Identificación", value: alumno.identificacion, icon: Shield, mono: true },
    { label: "Celular", value: alumno.celular || "No registrado", icon: Phone, mono: true },
    { label: "Correo", value: alumno.email || "No registrado", icon: Mail, mono: false },
    { label: "EPS", value: alumno.eps || "No registrada", icon: MapPin, mono: false },
    {
      label: "Ingreso",
      value: new Date(alumno.fecha_ingreso).toLocaleDateString("es-CO"),
      icon: Calendar,
      mono: true,
    },
  ];

  return (
    <div className="mx-auto max-w-5xl">
      <Link
        href="/alumnos"
        className="label inline-flex items-center gap-2 transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
        Volver a alumnos
      </Link>

      <header className="mt-6 flex flex-col gap-6 border-b border-border pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex min-w-0 flex-1 flex-col gap-6 sm:flex-row sm:items-end">
          <PhotoUpload
            alumnoId={id}
            fotoUrl={alumno.foto_url}
            onFotoActualizada={(url) => setAlumno(alumno ? { ...alumno, foto_url: url } : null)}
          />

          <div className="min-w-0 flex-1">
            <p className="eyebrow">Perfil del alumno</p>
            <h1 className="page-title mt-2 sm:whitespace-nowrap">
              {alumno.nombre} {alumno.apellido}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="inline-flex items-center gap-2 text-xs">
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 ${alumno.activo ? "bg-success" : "bg-accent"}`}
                />
                <span className={alumno.activo ? "text-foreground" : "text-muted"}>
                  {alumno.activo ? "Activo" : "Inactivo"}
                </span>
              </span>

              <span className="inline-flex items-center gap-2 text-sm">
                <span
                  aria-hidden="true"
                  className={`h-3 w-6 shrink-0 ${getColorTailwind(alumno.color_cinturon)}`}
                />
                <span className="whitespace-nowrap text-foreground">
                  {getLabelCinturon(alumno.color_cinturon, alumno.grado)}
                </span>
              </span>
            </div>
          </div>
        </div>

        <Link href={`/alumnos/${id}/editar`} className="btn btn-secondary shrink-0">
          <Pencil className="h-4 w-4" strokeWidth={1.75} />
          Editar
        </Link>
      </header>

      <div className="grid gap-10 py-8 lg:grid-cols-[260px_1fr] lg:gap-14">
        <aside>
          <p className="label">Información personal</p>
          <dl className="mt-3 divide-y divide-border border-y border-border">
            {datosPersonales.map((dato) => {
              const Icon = dato.icon;
              return (
                <div key={dato.label} className="flex gap-3 py-3">
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-muted" strokeWidth={1.5} />
                  <div className="min-w-0">
                    <dt className="label">{dato.label}</dt>
                    <dd
                      className={`mt-1 break-words text-sm text-foreground ${
                        dato.mono ? "font-mono text-xs" : ""
                      }`}
                    >
                      {dato.value}
                    </dd>
                  </div>
                </div>
              );
            })}
          </dl>
        </aside>

        <div className="min-w-0 space-y-10">
          <section aria-label="Estadísticas deportivas">
            <div className="grid grid-cols-3 border-y border-border">
              {[
                { label: "Ascensos", value: eventosAscenso.length },
                { label: "Competencias", value: competencias.length },
                { label: "Seminarios", value: seminarios.length },
              ].map((stat, index) => (
                <div
                  key={stat.label}
                  className={`py-5 ${index > 0 ? "border-l border-border pl-4" : ""}`}
                >
                  <p className="stat-number text-[28px] md:text-[34px]">{stat.value}</p>
                  <p className="label mt-2">{stat.label}</p>
                </div>
              ))}
            </div>
          </section>

          <section aria-label="Acciones del alumno" className="flex flex-col gap-3 sm:flex-row">
            <button
              onClick={ascenderGrado}
              disabled={!puedeAscender || ascendiendo || !alumno.activo}
              className="btn btn-primary flex-1"
            >
              {ascendiendo ? (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent" />
              ) : (
                <TrendingUp className="h-4 w-4" strokeWidth={1.75} />
              )}
              Ascender grado
            </button>

            <button
              onClick={() => setMostrarModalEvento(true)}
              className="btn btn-secondary flex-1"
            >
              <Award className="h-4 w-4" strokeWidth={1.75} />
              Registrar evento
            </button>
          </section>

          <section aria-labelledby="progreso-cinturones">
            <div className="flex items-end justify-between gap-4 border-b border-border pb-3">
              <div>
                <p className="eyebrow">Trayectoria</p>
                <h2 id="progreso-cinturones" className="section-title mt-1">
                  Progreso de cinturones
                </h2>
              </div>
              <p className="shrink-0 font-mono text-sm text-muted">
                {indiceGlobal + 1} / {totalGrados}
              </p>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-5">
              {ORDEN_CINTURONES.map((cinturon, i) => {
                const indiceInicio = i * GRADOS_POR_CINTURON;
                const indiceFin = i * GRADOS_POR_CINTURON + (GRADOS_POR_CINTURON - 1);
                const estaCompletado = indiceGlobal > indiceFin;
                const estaEnCurso = indiceGlobal >= indiceInicio && indiceGlobal <= indiceFin;
                const gradoEnCurso = estaEnCurso ? indiceGlobal - indiceInicio : -1;

                return (
                  <div
                    key={cinturon.color}
                    className={`border p-2 ${
                      estaEnCurso ? "border-foreground" : "border-border"
                    } ${estaCompletado ? "bg-paper" : "bg-transparent"}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-foreground">
                        {cinturon.nombre}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`h-2.5 w-5 shrink-0 ${getColorTailwind(cinturon.color)}`}
                      />
                    </div>

                    <div className="mt-2 grid grid-cols-5 gap-1">
                      {GRADOS.map((grado) => {
                        const completado =
                          estaCompletado || (estaEnCurso && grado <= gradoEnCurso);
                        return (
                          <span
                            key={grado}
                            aria-label={`${cinturon.nombre}, grado ${grado}${
                              completado ? ", completado" : ""
                            }`}
                            className={`flex h-6 items-center justify-center border font-mono text-[10px] ${
                              completado
                                ? getColorTailwind(cinturon.color)
                                : "border-border bg-surface/50 text-muted"
                            }`}
                          >
                            {grado}
                          </span>
                        );
                      })}
                    </div>

                    <p className={`label mt-2 ${estaEnCurso ? "text-accent" : ""}`}>
                      {estaCompletado || (estaEnCurso && indiceGlobal === totalGrados - 1)
                        ? "Completado"
                        : estaEnCurso
                        ? "En curso"
                        : "Pendiente"}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-5">
              <div
                className="h-1.5 w-full bg-surface"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={totalGrados}
                aria-valuenow={indiceGlobal + 1}
                aria-label="Progreso total de cinturones"
              >
                <div
                  className="h-full bg-accent"
                  style={{ width: `${porcentajeProgreso}%` }}
                />
              </div>
              <div className="label mt-2 flex justify-between">
                <span>Blanco 0°</span>
                <span>Negro 4°</span>
              </div>
            </div>
          </section>
        </div>
      </div>

      <section aria-labelledby="historial-progreso" className="border-t border-border pt-8">
        <div className="flex items-end justify-between gap-4 border-b border-border pb-3">
          <div>
            <p className="eyebrow">Historial deportivo</p>
            <h2 id="historial-progreso" className="section-title mt-1">
              Línea de tiempo
            </h2>
          </div>
          <p className="label shrink-0">{eventos.length} eventos</p>
        </div>

        {eventos.length > 0 ? (
          <div className="mt-6 border-l border-border pl-5">
            {eventos.map((evento) => (
              <article key={evento.id} className="relative pb-7 last:pb-0">
                <span
                  aria-hidden="true"
                  className={`absolute -left-[24px] top-1.5 h-2 w-2 ${marcadorEvento(evento.tipo)}`}
                />
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h3 className="text-sm text-foreground">{evento.descripcion}</h3>
                  <time className="font-mono text-xs text-muted">
                    {new Date(evento.fecha).toLocaleDateString("es-CO", {
                      year: "numeric",
                      month: "short",
                      day: "2-digit",
                    })}
                  </time>
                </div>
                <p className="label mt-1">{tipoEventoLabel[evento.tipo]}</p>
              </article>
            ))}
          </div>
        ) : (
          <p className="mt-10 text-center text-sm text-muted">No hay eventos registrados.</p>
        )}
      </section>

      {mostrarModalEvento && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/50 p-0 sm:items-center sm:p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-evento"
            className="w-full max-w-md border border-border bg-background p-5 sm:p-6"
          >
            <h3 id="titulo-evento" className="section-title">
              Registrar evento
            </h3>
            <p className="mt-1 text-sm text-muted">
              Agrega un registro al historial deportivo del alumno.
            </p>

            <form onSubmit={registrarEvento} className="mt-5 space-y-4">
              <div>
                <p className="label mb-2">Tipo de evento</p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setTipoEvento("competencia")}
                    aria-pressed={tipoEvento === "competencia"}
                    className={`btn ${
                      tipoEvento === "competencia"
                        ? "btn-primary"
                        : "btn-secondary"
                    }`}
                  >
                    Competencia
                  </button>
                  <button
                    type="button"
                    onClick={() => setTipoEvento("seminario")}
                    aria-pressed={tipoEvento === "seminario"}
                    className={`btn ${
                      tipoEvento === "seminario" ? "btn-primary" : "btn-secondary"
                    }`}
                  >
                    Seminario
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="desc-evento" className="label mb-2 block">
                  Descripción
                </label>
                <input
                  id="desc-evento"
                  type="text"
                  value={descEvento}
                  onChange={(e) => setDescEvento(e.target.value)}
                  placeholder="Ej: Competencia regional - 2do puesto"
                  className="field"
                  required
                  autoFocus
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={!descEvento.trim() || guardandoEvento}
                  className="btn btn-primary flex-1"
                >
                  {guardandoEvento ? (
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent" />
                  ) : (
                    "Guardar"
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMostrarModalEvento(false);
                    setDescEvento("");
                  }}
                  className="btn btn-secondary"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
