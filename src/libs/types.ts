export type ColorCinturon = "blanco" | "azul" | "violeta" | "marron" | "negro";

export type Grado = 0 | 1 | 2 | 3 | 4;

export const GRADOS: Grado[] = [0, 1, 2, 3, 4];

export const GRADOS_POR_CINTURON = GRADOS.length;

export type RolUsuario = "admin" | "instructor";

export type TipoEvento = "grado" | "competencia" | "seminario";

export interface Usuario {
  id: string;
  email: string;
  nombre: string;
  rol: RolUsuario;
  created_at: string;
}

export interface Alumno {
  id: string;
  nombre: string;
  apellido: string;
  identificacion: string;
  celular: string | null;
  email: string | null;
  eps: string | null;
  foto_url: string | null;
  color_cinturon: ColorCinturon;
  grado: Grado;
  fecha_ingreso: string;
  activo: boolean;
  created_at: string;
  updated_at: string;
}

export interface Asistencia {
  id: string;
  alumno_id: string;
  fecha: string;
  hora_entrada: string | null;
  hora_salida: string | null;
  registrado_por: string | null;
  created_at: string;
}

export interface EventoProgreso {
  id: string;
  alumno_id: string;
  fecha: string;
  descripcion: string;
  tipo: TipoEvento;
  registrado_por: string | null;
  created_at: string;
}

export const ORDEN_CINTURONES: { color: ColorCinturon; nombre: string; siguiente: ColorCinturon | null }[] = [
  { color: "blanco", nombre: "Blanco", siguiente: "azul" },
  { color: "azul", nombre: "Azul", siguiente: "violeta" },
  { color: "violeta", nombre: "Violeta", siguiente: "marron" },
  { color: "marron", nombre: "Marrón", siguiente: "negro" },
  { color: "negro", nombre: "Negro", siguiente: null },
];

export function getIndiceGlobal(color: ColorCinturon, grado: Grado): number {
  const base = ORDEN_CINTURONES.findIndex((c) => c.color === color);
  return base * GRADOS_POR_CINTURON + grado;
}

export function getTotalGrados(): number {
  return ORDEN_CINTURONES.length * GRADOS_POR_CINTURON;
}

export function getColorTailwind(color: ColorCinturon): string {
  const colores: Record<ColorCinturon, string> = {
    blanco: "bg-belt-blanco text-foreground border border-border",
    azul: "bg-belt-azul text-paper",
    violeta: "bg-belt-violeta text-paper",
    marron: "bg-belt-marron text-paper",
    negro: "bg-belt-negro text-background",
  };
  return colores[color];
}

export function getColorTexto(color: ColorCinturon): string {
  const colores: Record<ColorCinturon, string> = {
    blanco: "text-foreground",
    azul: "text-belt-azul",
    violeta: "text-belt-violeta",
    marron: "text-belt-marron",
    negro: "text-foreground",
  };
  return colores[color];
}

export function getLabelCinturon(color: ColorCinturon, grado: Grado): string {
  return `Cinturón ${color.charAt(0).toUpperCase() + color.slice(1)} - ${grado}° Grado`;
}
