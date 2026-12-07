"use client";

import { useState, useRef } from "react";
import { supabase } from "@/libs/supabase";
import { Camera, Upload, X } from "lucide-react";

interface PhotoUploadProps {
  alumnoId: string;
  fotoUrl: string | null;
  onFotoActualizada: (url: string | null) => void;
}

export default function PhotoUpload({ alumnoId, fotoUrl, onFotoActualizada }: PhotoUploadProps) {
  const [subiendo, setSubiendo] = useState(false);
  const [preview, setPreview] = useState<string | null>(fotoUrl);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Solo se permiten imágenes");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("La imagen no puede superar 2MB");
      return;
    }

    setSubiendo(true);

    const reader = new FileReader();
    reader.onload = (ev) => setPreview(ev.target?.result as string);
    reader.readAsDataURL(file);

    const extension = file.name.split(".").pop() || "jpg";
    const filePath = `${alumnoId}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from("fotos-alumnos")
      .upload(filePath, file, { upsert: true, contentType: file.type });

    if (uploadError) {
      console.error("Error subiendo foto:", uploadError);
      alert("Error al subir la foto: " + uploadError.message);
      setSubiendo(false);
      setPreview(fotoUrl);
      return;
    }

    const { data } = supabase.storage.from("fotos-alumnos").getPublicUrl(filePath);
    const publicUrl = data.publicUrl + "?t=" + Date.now();

    const { error: updateError } = await supabase
      .from("alumnos")
      .update({ foto_url: publicUrl })
      .eq("id", alumnoId);

    if (updateError) {
      console.error("Error guardando URL:", updateError);
      alert("Foto subida pero no se pudo guardar: " + updateError.message);
    }

    onFotoActualizada(publicUrl);
    setSubiendo(false);
  }

  async function eliminarFoto() {
    if (!confirm("¿Eliminar la foto?")) return;

    setSubiendo(true);
    const extensiones = ["jpg", "jpeg", "png", "webp"];
    for (const ext of extensiones) {
      await supabase.storage.from("fotos-alumnos").remove([`${alumnoId}.${ext}`]);
    }

    await supabase.from("alumnos").update({ foto_url: null }).eq("id", alumnoId);

    setPreview(null);
    onFotoActualizada(null);
    setSubiendo(false);
  }

  return (
    <div className="w-full max-w-[190px]">
      <div
        className={`group relative flex aspect-square w-full cursor-pointer items-center justify-center overflow-hidden border border-border bg-surface transition-colors hover:border-foreground ${
          subiendo ? "opacity-60" : ""
        }`}
        onClick={() => inputRef.current?.click()}
      >
        {preview ? (
          <img src={preview} alt="Foto del alumno" className="h-full w-full object-cover" />
        ) : (
          <div className="flex flex-col items-center gap-2 text-muted">
            <Camera className="h-6 w-6" strokeWidth={1.5} />
            <span className="label">Foto</span>
          </div>
        )}

        {subiendo && (
          <div className="absolute inset-0 flex items-center justify-center bg-foreground/40">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-background border-t-transparent" />
          </div>
        )}
      </div>

      <div className="mt-2 flex gap-2">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            inputRef.current?.click();
          }}
          className="btn btn-secondary h-8 flex-1 px-2 text-xs"
          title="Cambiar foto"
        >
          <Upload className="h-3.5 w-3.5" strokeWidth={1.75} />
          Cambiar
        </button>
        {preview && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              eliminarFoto();
            }}
            className="btn-icon h-8 w-8"
            title="Eliminar foto"
            aria-label="Eliminar foto"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.75} />
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
}
