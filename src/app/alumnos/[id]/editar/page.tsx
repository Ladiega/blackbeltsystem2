"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { ArrowLeft, Save, AlertTriangle } from "lucide-react";
import Link from "next/link";
import { supabase } from "@/libs/supabase";
import { GRADOS, ORDEN_CINTURONES, type Alumno } from "@/libs/types";

export default function EditarAlumno() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const [alumno, setAlumno] = useState<Alumno | null>(null);
  const [cargando, setCargando] = useState(true);
  const [guardado, setGuardado] = useState(false);
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false);

  const [form, setForm] = useState({
    nombre: "",
    apellido: "",
    identificacion: "",
    celular: "",
    email: "",
    eps: "",
    color_cinturon: "blanco",
    grado: "0",
    activo: true,
  });

  useEffect(() => {
    supabase
      .from("alumnos")
      .select("*")
      .eq("id", id)
      .single()
      .then(({ data }) => {
        if (data) {
          setAlumno(data);
          setForm({
            nombre: data.nombre,
            apellido: data.apellido,
            identificacion: data.identificacion,
            celular: data.celular || "",
            email: data.email || "",
            eps: data.eps || "",
            color_cinturon: data.color_cinturon,
            grado: String(data.grado),
            activo: data.activo,
          });
        }
        setCargando(false);
      });
  }, [id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  function handleGuardarClick(e: React.FormEvent) {
    e.preventDefault();
    setMostrarConfirmacion(true);
  }

  async function confirmarGuardar() {
    setMostrarConfirmacion(false);
    setGuardando(true);
    setError("");

    const { error: err } = await supabase
      .from("alumnos")
      .update({
        nombre: form.nombre,
        apellido: form.apellido,
        identificacion: form.identificacion,
        celular: form.celular || null,
        email: form.email || null,
        eps: form.eps || null,
        color_cinturon: form.color_cinturon,
        grado: parseInt(form.grado),
        activo: form.activo,
      })
      .eq("id", id);

    if (err) {
      if (err.message.includes("duplicate")) {
        setError("Ya existe otro alumno con esa identificación");
      } else {
        setError("Error al guardar: " + err.message);
      }
      setGuardando(false);
      return;
    }

    setGuardado(true);
    setTimeout(() => {
      router.push(`/alumnos/${id}`);
    }, 1500);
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
      <div className="mx-auto max-w-2xl py-20 text-center">
        <h2 className="section-title">Alumno no encontrado</h2>
        <Link href="/alumnos" className="mt-3 inline-block text-sm text-accent hover:underline">
          Volver a la lista
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <Link
        href={`/alumnos/${id}`}
        className="label inline-flex items-center gap-2 transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
        Volver al perfil
      </Link>

      <header className="mt-6 border-b border-border pb-6">
        <p className="eyebrow">Edición</p>
        <h1 className="page-title mt-2">Editar alumno</h1>
        <p className="mt-2 text-sm text-muted">
          {alumno.nombre} {alumno.apellido}
        </p>
      </header>

      {guardado ? (
        <div className="mt-8 border border-border bg-paper p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center border border-foreground">
            <Save className="h-5 w-5 text-foreground" strokeWidth={1.75} />
          </div>
          <h2 className="section-title mt-4">Cambios guardados</h2>
          <p className="mt-2 text-sm text-muted">Redirigiendo al perfil del alumno...</p>
        </div>
      ) : (
        <form onSubmit={handleGuardarClick}>
          <fieldset className="border-b border-border py-6">
            <legend className="label mb-4">Datos personales</legend>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label htmlFor="nombre" className="label mb-2 block">
                  Nombre *
                </label>
                <input
                  id="nombre"
                  type="text"
                  name="nombre"
                  value={form.nombre}
                  onChange={handleChange}
                  className="field"
                  required
                />
              </div>

              <div>
                <label htmlFor="apellido" className="label mb-2 block">
                  Apellido *
                </label>
                <input
                  id="apellido"
                  type="text"
                  name="apellido"
                  value={form.apellido}
                  onChange={handleChange}
                  className="field"
                  required
                />
              </div>
            </div>

            <div className="mt-5">
              <label htmlFor="identificacion" className="label mb-2 block">
                Número de identificación *
              </label>
              <input
                id="identificacion"
                type="text"
                name="identificacion"
                value={form.identificacion}
                onChange={handleChange}
                className="field font-mono"
                required
              />
            </div>

            <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label htmlFor="celular" className="label mb-2 block">
                  Celular
                </label>
                <input
                  id="celular"
                  type="tel"
                  name="celular"
                  value={form.celular}
                  onChange={handleChange}
                  className="field font-mono"
                />
              </div>

              <div>
                <label htmlFor="email" className="label mb-2 block">
                  Correo
                </label>
                <input
                  id="email"
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  className="field"
                />
              </div>
            </div>

            <div className="mt-5">
              <label htmlFor="eps" className="label mb-2 block">
                EPS
              </label>
              <select
                id="eps"
                name="eps"
                value={form.eps}
                onChange={handleChange}
                className="field"
              >
                <option value="">Selecciona una EPS</option>
                <option value="SURA">SURA</option>
                <option value="Sanitas">Sanitas</option>
                <option value="Compensar">Compensar</option>
                <option value="EPS Sur">EPS Sur</option>
                <option value="Nueva EPS">Nueva EPS</option>
                <option value="Coomeva">Coomeva</option>
                <option value="Famisanar">Famisanar</option>
              </select>
            </div>
          </fieldset>

          <fieldset className="border-b border-border py-6">
            <legend className="label mb-4">Nivel en la academia</legend>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label htmlFor="color_cinturon" className="label mb-2 block">
                  Cinturón
                </label>
                <select
                  id="color_cinturon"
                  name="color_cinturon"
                  value={form.color_cinturon}
                  onChange={handleChange}
                  className="field"
                >
                  {ORDEN_CINTURONES.map((c) => (
                    <option key={c.color} value={c.color}>
                      {c.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="grado" className="label mb-2 block">
                  Grado
                </label>
                <select
                  id="grado"
                  name="grado"
                  value={form.grado}
                  onChange={handleChange}
                  className="field font-mono"
                >
                  {GRADOS.map((grado) => (
                    <option key={grado} value={grado}>
                      {grado}° Grado
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </fieldset>

          <div className="border-b border-border py-5">
            <label className="flex cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                name="activo"
                checked={form.activo}
                onChange={handleChange}
                className="h-4 w-4 rounded-[2px] border-border accent-accent"
              />
              <span className="text-sm text-foreground">Alumno activo</span>
            </label>
          </div>

          {error && (
            <div role="alert" className="mt-5 border-l-2 border-accent bg-accent/5 px-4 py-3">
              <p className="text-sm text-accent">{error}</p>
            </div>
          )}

          <div className="flex flex-col gap-3 pt-6 sm:flex-row">
            <button
              type="submit"
              disabled={!form.nombre || !form.apellido || !form.identificacion || guardando}
              className="btn btn-primary flex-1"
            >
              <Save className="h-4 w-4" strokeWidth={1.75} />
              Guardar cambios
            </button>

            <Link href={`/alumnos/${id}`} className="btn btn-secondary">
              Cancelar
            </Link>
          </div>
        </form>
      )}

      {mostrarConfirmacion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-confirmacion"
            className="w-full max-w-sm border border-border bg-background p-6"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center border border-accent text-accent">
                <AlertTriangle className="h-4 w-4" strokeWidth={1.75} />
              </div>
              <h3 id="titulo-confirmacion" className="section-title">
                Confirmar cambios
              </h3>
            </div>

            <p className="mt-4 text-sm text-muted">
              ¿Estás seguro de que quieres guardar los cambios de{" "}
              <strong className="font-medium text-foreground">
                {form.nombre} {form.apellido}
              </strong>
              ?
            </p>

            <div className="mt-6 flex gap-2">
              <button onClick={confirmarGuardar} className="btn btn-primary flex-1">
                Sí, guardar
              </button>
              <button
                onClick={() => setMostrarConfirmacion(false)}
                className="btn btn-secondary flex-1"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
