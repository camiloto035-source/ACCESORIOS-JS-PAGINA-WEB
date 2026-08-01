// Wiki de Compatibilidades — capa de datos.
// SOLO conocimiento técnico (casco <-> visor). No maneja stock, ventas ni
// inventario. El inventario sigue siendo responsabilidad de Mi Negocio.
// La estructura queda preparada para una futura integración por API:
// `visores.external_ref` está reservado para el código/referencia de Mi Negocio.
import { supabase } from "@/integrations/supabase/client";

export const ESTADOS = [
  "Confirmado por prueba",
  "Confirmado por fabricante",
  "Pendiente de confirmar",
  "No compatible",
] as const;

export type EstadoCompat = (typeof ESTADOS)[number];

export const TIPOS_FOTO = ["frontal", "lateral", "anclaje", "pin", "otra"] as const;
export type TipoFoto = (typeof TIPOS_FOTO)[number];

export const TIPO_FOTO_LABEL: Record<TipoFoto, string> = {
  frontal: "Vista frontal",
  lateral: "Vista lateral",
  anclaje: "Sistema de anclaje",
  pin: "Detalle del pin",
  otra: "Otra",
};

export const ESTADO_STYLE: Record<EstadoCompat, string> = {
  "Confirmado por prueba": "border-primary/50 bg-primary/15 text-primary",
  "Confirmado por fabricante": "border-accent/50 bg-accent/15 text-accent",
  "Pendiente de confirmar": "border-border bg-secondary text-muted-foreground",
  "No compatible": "border-destructive/50 bg-destructive/15 text-destructive",
};

export interface VisorFoto {
  id: string;
  visor_id: string;
  url: string;
  tipo: TipoFoto;
  orden: number;
}

export interface Visor {
  id: string;
  marca: string;
  modelo: string;
  tono: string;
  observaciones: string | null;
  external_ref: string | null;
  created_at: string;
  updated_at: string;
  created_by: string | null;
  updated_by: string | null;
  fotos: VisorFoto[];
}

export interface Compatibilidad {
  id: string;
  casco_marca: string;
  casco_modelo: string;
  visor_id: string | null;
  visor_marca: string;
  visor_modelo: string;
  estado: EstadoCompat;
  observaciones: string | null;
  created_at: string;
  updated_at: string;
  created_by: string | null;
  updated_by: string | null;
}

/** Normaliza texto para búsqueda: minúsculas, sin tildes ni signos. */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Coincide si TODOS los términos de la consulta aparecen en el texto. */
export function matchesQuery(haystack: string, query: string): boolean {
  const q = normalize(query);
  if (!q) return true;
  const h = normalize(haystack);
  return q.split(" ").every((term) => h.includes(term));
}

export async function fetchVisores(): Promise<Visor[]> {
  const [{ data: visores, error }, { data: fotos, error: e2 }] = await Promise.all([
    supabase.from("visores").select("*").order("marca").order("modelo").order("tono"),
    supabase.from("visor_fotos").select("*").order("orden"),
  ]);
  if (error) throw error;
  if (e2) throw e2;
  const byVisor = new Map<string, VisorFoto[]>();
  for (const f of (fotos ?? []) as VisorFoto[]) {
    const list = byVisor.get(f.visor_id) ?? [];
    list.push(f);
    byVisor.set(f.visor_id, list);
  }
  return ((visores ?? []) as Omit<Visor, "fotos">[]).map((v) => ({
    ...v,
    fotos: byVisor.get(v.id) ?? [],
  }));
}

export async function fetchCompatibilidades(): Promise<Compatibilidad[]> {
  const { data, error } = await supabase
    .from("compatibilidades")
    .select("*")
    .order("casco_marca")
    .order("casco_modelo");
  if (error) throw error;
  return (data ?? []) as Compatibilidad[];
}

export const VISORES_BUCKET = "visores";

/** Sube una foto al bucket privado y devuelve la ruta almacenada. */
export async function uploadVisorFoto(file: File, visorId: string): Promise<string> {
  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const path = `${visorId}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from(VISORES_BUCKET).upload(path, file, {
    cacheControl: "3600",
    upsert: false,
  });
  if (error) throw error;
  return path;
}

/** Resuelve la URL mostrable de una foto (URL externa o ruta del bucket). */
export async function resolveFotoUrl(url: string): Promise<string> {
  if (/^https?:\/\//i.test(url)) return url;
  const { data } = await supabase.storage.from(VISORES_BUCKET).createSignedUrl(url, 60 * 60);
  return data?.signedUrl ?? "";
}
