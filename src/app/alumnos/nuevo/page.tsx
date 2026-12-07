"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";
import { supabase } from "@/libs/supabase";
import { GRADOS, ORDEN_CINTURONES } from "@/libs/types";

export default function NuevoAlumno() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);

  const [form, setForm] = useState({
    nombre: "",
    apellido: "",
    identificacion: "",
    celular: "",
    email: "",
    eps: "",
    color_cinturon: "blanco",
    grado: "0",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setGuardando(true);
    setError("");

    const { error: err } = await supabase.from("alumnos").insert({
      nombre: form.nombre,
      apellido: form.apellido,
      identificacion: form.identificacion,
      celular: form.celular || null,
      email: form.email || null,
      eps: form.eps || null,
      color_cinturon: form.color_cinturon,
      grado: parseInt(form.grado),
    });

    if (err) {
      if (err.message.includes("duplicate")) {
        setError("Ya existe un alumno con esa identificación");
      } else {
        setError("Error al guardar: " + err.message);
      }
      setGuardando(false);
      return;
    }

    router.push("/alumnos");
  }

  return (
    <div className="mx-auto max-w-2xl">
      <Link
        href="/alumnos"
        className="label inline-flex items-center gap-2 transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
        Volver a alumnos
      </Link>

      <header className="mt-6 border-b border-border pb-6">
        <p className="eyebrow">Registro</p>
        <h1 className="page-title mt-2">Nuevo alumno</h1>
        <p className="mt-2 text-sm text-muted">
          Completa la información básica y el nivel actual en la academia.
        </p>
      </header>

      <form onSubmit={handleSubmit}>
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
            {guardando ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent" />
            ) : (
              <Save className="h-4 w-4" strokeWidth={1.75} />
            )}
            Registrar alumno
          </button>

          <Link href="/alumnos" className="btn btn-secondary">
            Cancelar
          </Link>
        </div>
      </form>
    </div>
  );
}
