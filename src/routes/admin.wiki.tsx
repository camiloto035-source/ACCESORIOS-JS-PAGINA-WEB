import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { BookOpen, Plus, Search, Trash2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAdminAuth } from "@/lib/admin-auth";
import { VisorFotoImg } from "@/components/visor-foto";
import {
  ESTADOS,
  ESTADO_STYLE,
  TIPOS_FOTO,
  TIPO_FOTO_LABEL,
  fetchCompatibilidades,
  fetchVisores,
  matchesQuery,
  uploadVisorFoto,
  type Compatibilidad,
  type EstadoCompat,
  type TipoFoto,
  type Visor,
} from "@/lib/wiki-compat";

export const Route = createFileRoute("/admin/wiki")({
  ssr: false,
  head: () => ({
    meta: [{ title: "Wiki de Compatibilidades — Accesorios JS" }, { name: "robots", content: "noindex" }],
  }),
  component: WikiPage,
});

const inputCls =
  "w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary/60";

function WikiPage() {
  const auth = useAdminAuth();
  const [visores, setVisores] = useState<Visor[]>([]);
  const [compats, setCompats] = useState<Compatibilidad[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"compat" | "visores">("compat");
  const [reportOpen, setReportOpen] = useState(false);

  const [q, setQ] = useState("");
  const [fCascoMarca, setFCascoMarca] = useState("");
  const [fCascoModelo, setFCascoModelo] = useState("");
  const [fVisorMarca, setFVisorMarca] = useState("");
  const [fEstado, setFEstado] = useState("");
  const [fTono, setFTono] = useState("");

  const reload = async () => {
    setLoading(true);
    try {
      const [v, c] = await Promise.all([fetchVisores(), fetchCompatibilidades()]);
      setVisores(v);
      setCompats(c);
    } catch (e) {
      toast.error("No se pudo cargar la wiki", { description: (e as Error).message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const opciones = useMemo(() => {
    const cm = new Set<string>();
    const cmod = new Set<string>();
    const vm = new Set<string>();
    const tonos = new Set<string>();
    for (const c of compats) {
      cm.add(c.casco_marca);
      cmod.add(c.casco_modelo);
      vm.add(c.visor_marca);
    }
    for (const v of visores) {
      vm.add(v.marca);
      tonos.add(v.tono);
    }
    const sort = (s: Set<string>) => [...s].sort((a, b) => a.localeCompare(b, "es"));
    return { cascoMarcas: sort(cm), cascoModelos: sort(cmod), visorMarcas: sort(vm), tonos: sort(tonos) };
  }, [compats, visores]);

  /** Tonos/visores registrados para una referencia marca+modelo de visor. */
  const visoresDe = (marca: string, modelo: string) =>
    visores.filter(
      (v) => v.marca.toLowerCase() === marca.toLowerCase() && v.modelo.toLowerCase() === modelo.toLowerCase(),
    );

  const resultados = useMemo(() => {
    const filtradas = compats.filter((c) => {
      const tonosRef = visoresDe(c.visor_marca, c.visor_modelo).map((v) => v.tono);
      const haystack = [c.casco_marca, c.casco_modelo, c.visor_marca, c.visor_modelo, c.observaciones ?? ""].join(" ");
      if (!matchesQuery(haystack, q)) return false;
      if (fCascoMarca && c.casco_marca !== fCascoMarca) return false;
      if (fCascoModelo && c.casco_modelo !== fCascoModelo) return false;
      if (fVisorMarca && c.visor_marca !== fVisorMarca) return false;
      if (fEstado && c.estado !== fEstado) return false;
      if (fTono && !tonosRef.includes(fTono)) return false;
      return true;
    });

    const grupos = new Map<string, { casco: string; items: Compatibilidad[] }>();
    for (const c of filtradas) {
      const key = `${c.casco_marca} ${c.casco_modelo}`.toUpperCase();
      const g = grupos.get(key) ?? { casco: `${c.casco_marca} ${c.casco_modelo}`, items: [] };
      g.items.push(c);
      grupos.set(key, g);
    }
    return [...grupos.values()];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [compats, visores, q, fCascoMarca, fCascoModelo, fVisorMarca, fEstado, fTono]);

  const limpiar = () => {
    setQ("");
    setFCascoMarca("");
    setFCascoModelo("");
    setFVisorMarca("");
    setFEstado("");
    setFTono("");
  };

  const eliminarCompat = async (id: string) => {
    const { error } = await supabase.from("compatibilidades").delete().eq("id", id);
    if (error) return toast.error("No se pudo eliminar", { description: error.message });
    toast.success("Compatibilidad eliminada");
    void reload();
  };

  const cambiarEstado = async (id: string, estado: EstadoCompat) => {
    const { error } = await supabase
      .from("compatibilidades")
      .update({ estado, updated_by: auth.user?.id ?? null })
      .eq("id", id);
    if (error) return toast.error("No se pudo actualizar", { description: error.message });
    void reload();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 font-display text-3xl font-black">
            <BookOpen className="h-7 w-7 text-primary" /> Wiki de Compatibilidades
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Base de conocimiento técnico sobre qué visor sirve para cada casco. No maneja stock, precios ni ventas: el
            inventario sigue siendo Mi Negocio.
          </p>
        </div>
        <button
          onClick={() => setReportOpen(true)}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" /> Reportar nueva compatibilidad
        </button>
      </div>

      <div className="flex gap-1 border-b border-border">
        {(
          [
            ["compat", "Compatibilidades"],
            ["visores", "Visores"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-semibold transition ${
              tab === id
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "compat" && (
        <>
          {/* BUSCADOR */}
          <div className="rounded-xl border border-border bg-card p-4">
            <label htmlFor="wiki-q" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Buscar casco o visor
            </label>
            <div className="relative mt-2">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                id="wiki-q"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder='Ej: "HRO 928" o solo "928"'
                aria-label="Buscar compatibilidades por casco o visor"
                className={`${inputCls} pl-9`}
              />
            </div>

            <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
              <Select label="Marca casco" value={fCascoMarca} onChange={setFCascoMarca} options={opciones.cascoMarcas} />
              <Select label="Modelo" value={fCascoModelo} onChange={setFCascoModelo} options={opciones.cascoModelos} />
              <Select label="Marca visor" value={fVisorMarca} onChange={setFVisorMarca} options={opciones.visorMarcas} />
              <Select label="Estado" value={fEstado} onChange={setFEstado} options={[...ESTADOS]} />
              <Select label="Tono" value={fTono} onChange={setFTono} options={opciones.tonos} />
            </div>
            <button onClick={limpiar} className="mt-3 text-xs font-semibold text-primary hover:underline">
              Limpiar filtros
            </button>
          </div>

          <h2 className="font-display text-xl font-black">
            Resultados <span className="text-muted-foreground">({resultados.length})</span>
          </h2>

          {loading ? (
            <p className="text-sm text-muted-foreground">Cargando...</p>
          ) : resultados.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-card/50 p-8 text-center text-sm text-muted-foreground">
              No hay compatibilidades registradas con esos criterios. Usa “Reportar nueva compatibilidad” para agregar
              la primera.
            </div>
          ) : (
            <div className="space-y-4">
              {resultados.map((g) => (
                <section key={g.casco} className="rounded-xl border border-border bg-card p-4">
                  <h3 className="font-display text-lg font-black uppercase">{g.casco}</h3>
                  <div className="mt-3 space-y-3">
                    {g.items.map((c) => {
                      const refs = visoresDe(c.visor_marca, c.visor_modelo);
                      const fotos = refs.flatMap((v) => v.fotos).slice(0, 4);
                      return (
                        <article key={c.id} className="rounded-lg border border-border bg-background/50 p-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="font-semibold">
                              Visor {c.visor_marca} {c.visor_modelo}
                            </div>
                            <div className="flex items-center gap-2">
                              <select
                                aria-label="Estado de la compatibilidad"
                                value={c.estado}
                                onChange={(e) => cambiarEstado(c.id, e.target.value as EstadoCompat)}
                                className={`rounded-full border px-3 py-1 text-xs font-semibold ${ESTADO_STYLE[c.estado]}`}
                              >
                                {ESTADOS.map((e) => (
                                  <option key={e} value={e} className="bg-background text-foreground">
                                    {e}
                                  </option>
                                ))}
                              </select>
                              <button
                                onClick={() => eliminarCompat(c.id)}
                                aria-label="Eliminar compatibilidad"
                                className="rounded-md border border-border p-1.5 text-muted-foreground transition hover:border-destructive/60 hover:text-destructive"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="mt-2 text-xs text-muted-foreground">
                            <span className="font-semibold text-foreground">Tonos disponibles: </span>
                            {refs.length ? refs.map((v) => v.tono).join(" · ") : "Sin visores registrados en la wiki"}
                          </div>
                          {c.observaciones && (
                            <p className="mt-1 text-xs text-muted-foreground">
                              <span className="font-semibold text-foreground">Observaciones: </span>
                              {c.observaciones}
                            </p>
                          )}
                          {fotos.length > 0 && (
                            <div className="mt-3 grid grid-cols-4 gap-2 sm:max-w-md">
                              {fotos.map((f) => (
                                <VisorFotoImg key={f.id} foto={f} />
                              ))}
                            </div>
                          )}
                          <div className="mt-2 text-[11px] text-muted-foreground">
                            Creado: {new Date(c.created_at).toLocaleDateString("es-CO")} · Última modificación:{" "}
                            {new Date(c.updated_at).toLocaleDateString("es-CO")}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          )}
        </>
      )}

      {tab === "visores" && <VisoresPanel visores={visores} loading={loading} onChange={reload} />}

      {reportOpen && (
        <ReportarModal
          visores={visores}
          onClose={() => setReportOpen(false)}
          onSaved={() => {
            setReportOpen(false);
            void reload();
          }}
        />
      )}
    </div>
  );
}

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <label className="block">
      <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className={`${inputCls} mt-1`}>
        <option value="">Todos</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </label>
  );
}

/* ---------------- Reportar compatibilidad ---------------- */

function ReportarModal({
  visores,
  onClose,
  onSaved,
}: {
  visores: Visor[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const auth = useAdminAuth();
  const [form, setForm] = useState({
    casco_marca: "",
    casco_modelo: "",
    visor_marca: "",
    visor_modelo: "",
    estado: "Confirmado por prueba" as EstadoCompat,
    observaciones: "",
  });
  const [saving, setSaving] = useState(false);

  const refsVisor = useMemo(() => {
    const set = new Map<string, { marca: string; modelo: string }>();
    for (const v of visores) set.set(`${v.marca}|${v.modelo}`, { marca: v.marca, modelo: v.modelo });
    return [...set.values()];
  }, [visores]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.casco_marca || !form.casco_modelo || !form.visor_marca || !form.visor_modelo) {
      return toast.error("Completa marca y modelo del casco y del visor");
    }
    setSaving(true);
    const visor = visores.find(
      (v) =>
        v.marca.toLowerCase() === form.visor_marca.toLowerCase() &&
        v.modelo.toLowerCase() === form.visor_modelo.toLowerCase(),
    );
    const { error } = await supabase.from("compatibilidades").insert({
      ...form,
      observaciones: form.observaciones || null,
      visor_id: visor?.id ?? null,
      created_by: auth.user?.id ?? null,
      updated_by: auth.user?.id ?? null,
    });
    setSaving(false);
    if (error) return toast.error("No se pudo guardar", { description: error.message });
    toast.success("Compatibilidad registrada");
    onSaved();
  };

  return (
    <Modal title="Reportar nueva compatibilidad" onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Marca del casco">
            <input
              className={inputCls}
              value={form.casco_marca}
              onChange={(e) => setForm({ ...form, casco_marca: e.target.value })}
              placeholder="HRO"
            />
          </Field>
          <Field label="Modelo del casco">
            <input
              className={inputCls}
              value={form.casco_modelo}
              onChange={(e) => setForm({ ...form, casco_modelo: e.target.value })}
              placeholder="928"
            />
          </Field>
          <Field label="Marca del visor">
            <input
              className={inputCls}
              list="wiki-visor-marcas"
              value={form.visor_marca}
              onChange={(e) => setForm({ ...form, visor_marca: e.target.value })}
              placeholder="HRO"
            />
          </Field>
          <Field label="Modelo del visor">
            <input
              className={inputCls}
              list="wiki-visor-modelos"
              value={form.visor_modelo}
              onChange={(e) => setForm({ ...form, visor_modelo: e.target.value })}
              placeholder="926"
            />
          </Field>
        </div>
        <datalist id="wiki-visor-marcas">
          {[...new Set(refsVisor.map((r) => r.marca))].map((m) => (
            <option key={m} value={m} />
          ))}
        </datalist>
        <datalist id="wiki-visor-modelos">
          {[...new Set(refsVisor.map((r) => r.modelo))].map((m) => (
            <option key={m} value={m} />
          ))}
        </datalist>
        <Field label="Estado">
          <select
            className={inputCls}
            value={form.estado}
            onChange={(e) => setForm({ ...form, estado: e.target.value as EstadoCompat })}
          >
            {ESTADOS.map((e) => (
              <option key={e} value={e}>
                {e}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Observaciones">
          <textarea
            rows={3}
            className={inputCls}
            value={form.observaciones}
            onChange={(e) => setForm({ ...form, observaciones: e.target.value })}
            placeholder="Probado físicamente en tienda."
          />
        </Field>
        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:opacity-60"
        >
          {saving ? "Guardando..." : "Guardar compatibilidad"}
        </button>
      </form>
    </Modal>
  );
}

/* ---------------- Panel de visores ---------------- */

function VisoresPanel({
  visores,
  loading,
  onChange,
}: {
  visores: Visor[];
  loading: boolean;
  onChange: () => void;
}) {
  const [open, setOpen] = useState(false);

  const eliminar = async (id: string) => {
    const { error } = await supabase.from("visores").delete().eq("id", id);
    if (error) return toast.error("No se pudo eliminar", { description: error.message });
    toast.success("Visor eliminado");
    onChange();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-xl font-black">
          Visores registrados <span className="text-muted-foreground">({visores.length})</span>
        </h2>
        <button
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-3 py-2 text-sm font-semibold transition hover:border-primary/60"
        >
          <Plus className="h-4 w-4" /> Nuevo visor
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground">Cargando...</p>
      ) : visores.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card/50 p-8 text-center text-sm text-muted-foreground">
          Todavía no hay visores en la wiki.
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visores.map((v) => (
            <article key={v.id} className="rounded-xl border border-border bg-card p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-display text-base font-black uppercase">
                    {v.marca} {v.modelo}
                  </div>
                  <div className="text-xs text-primary">{v.tono}</div>
                </div>
                <button
                  onClick={() => eliminar(v.id)}
                  aria-label="Eliminar visor"
                  className="rounded-md border border-border p-1.5 text-muted-foreground transition hover:border-destructive/60 hover:text-destructive"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              {v.observaciones && <p className="mt-2 text-xs text-muted-foreground">{v.observaciones}</p>}
              {v.fotos.length > 0 && (
                <div className="mt-3 grid grid-cols-4 gap-2">
                  {v.fotos.slice(0, 4).map((f) => (
                    <VisorFotoImg key={f.id} foto={f} />
                  ))}
                </div>
              )}
              <div className="mt-3 text-[11px] text-muted-foreground">
                Creado {new Date(v.created_at).toLocaleDateString("es-CO")} · Modificado{" "}
                {new Date(v.updated_at).toLocaleDateString("es-CO")}
              </div>
            </article>
          ))}
        </div>
      )}

      {open && (
        <NuevoVisorModal
          onClose={() => setOpen(false)}
          onSaved={() => {
            setOpen(false);
            onChange();
          }}
        />
      )}
    </div>
  );
}

function NuevoVisorModal({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const auth = useAdminAuth();
  const [form, setForm] = useState({ marca: "", modelo: "", tono: "", observaciones: "", external_ref: "" });
  const [fotos, setFotos] = useState<{ file: File; tipo: TipoFoto }[]>([]);
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.marca || !form.modelo || !form.tono) return toast.error("Marca, modelo y tono son obligatorios");
    setSaving(true);
    try {
      const { data, error } = await supabase
        .from("visores")
        .insert({
          marca: form.marca,
          modelo: form.modelo,
          tono: form.tono,
          observaciones: form.observaciones || null,
          external_ref: form.external_ref || null,
          created_by: auth.user?.id ?? null,
          updated_by: auth.user?.id ?? null,
        })
        .select("id")
        .single();
      if (error) throw error;

      for (let i = 0; i < fotos.length; i++) {
        const path = await uploadVisorFoto(fotos[i].file, data.id);
        const { error: e2 } = await supabase.from("visor_fotos").insert({
          visor_id: data.id,
          url: path,
          tipo: fotos[i].tipo,
          orden: i,
          created_by: auth.user?.id ?? null,
        });
        if (e2) throw e2;
      }
      toast.success("Visor guardado");
      onSaved();
    } catch (err) {
      toast.error("No se pudo guardar", { description: (err as Error).message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title="Nuevo visor" onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Marca">
            <input className={inputCls} value={form.marca} onChange={(e) => setForm({ ...form, marca: e.target.value })} placeholder="HRO" />
          </Field>
          <Field label="Modelo">
            <input className={inputCls} value={form.modelo} onChange={(e) => setForm({ ...form, modelo: e.target.value })} placeholder="926" />
          </Field>
          <Field label="Tono">
            <input className={inputCls} value={form.tono} onChange={(e) => setForm({ ...form, tono: e.target.value })} placeholder="Iridium Azul" />
          </Field>
        </div>
        <Field label="Referencia en Mi Negocio (opcional)">
          <input
            className={inputCls}
            value={form.external_ref}
            onChange={(e) => setForm({ ...form, external_ref: e.target.value })}
            placeholder="Código para futura integración por API"
          />
        </Field>
        <Field label="Observaciones">
          <textarea
            rows={2}
            className={inputCls}
            value={form.observaciones}
            onChange={(e) => setForm({ ...form, observaciones: e.target.value })}
            placeholder="Llegó sin etiqueta del proveedor."
          />
        </Field>

        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Fotografías</span>
          <label className="mt-1 flex cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-border bg-background px-3 py-4 text-sm text-muted-foreground transition hover:border-primary/60">
            <Upload className="h-4 w-4" /> Agregar fotos
            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => {
                const files = [...(e.target.files ?? [])].map((file) => ({ file, tipo: "otra" as TipoFoto }));
                setFotos((prev) => [...prev, ...files]);
                e.target.value = "";
              }}
            />
          </label>
          {fotos.length > 0 && (
            <ul className="mt-2 space-y-2">
              {fotos.map((f, i) => (
                <li key={i} className="flex items-center gap-2">
                  <span className="flex-1 truncate text-xs text-muted-foreground">{f.file.name}</span>
                  <select
                    aria-label="Tipo de fotografía"
                    value={f.tipo}
                    onChange={(e) =>
                      setFotos((prev) =>
                        prev.map((x, j) => (j === i ? { ...x, tipo: e.target.value as TipoFoto } : x)),
                      )
                    }
                    className="rounded-md border border-border bg-background px-2 py-1 text-xs"
                  >
                    {TIPOS_FOTO.map((t) => (
                      <option key={t} value={t}>
                        {TIPO_FOTO_LABEL[t]}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    aria-label="Quitar foto"
                    onClick={() => setFotos((prev) => prev.filter((_, j) => j !== i))}
                    className="rounded-md border border-border p-1 text-muted-foreground hover:text-destructive"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:opacity-60"
        >
          {saving ? "Guardando..." : "Guardar visor"}
        </button>
      </form>
    </Modal>
  );
}

/* ---------------- UI helpers ---------------- */

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">{label}</span>
      <div className="mt-1">{children}</div>
    </label>
  );
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-background/80 p-4 backdrop-blur">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-border bg-card p-5 shadow-xl"
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="font-display text-xl font-black">{title}</h2>
          <button onClick={onClose} aria-label="Cerrar" className="rounded-md border border-border p-1.5 hover:border-primary/60">
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
