"use client";

// (Prueba, 18-11-2026) Líneas (antes «Asignación de línea»): en qué línea circula cada unidad (tren) de las flotas del cliente.
// (27-11-2026) Rediseño según la imagen del usuario:
// - Título y menú «Líneas». La acción principal «Asignar línea» va en la cabecera y se habilita al marcar unidades.
// - Filtros: Flota, Líneas e interruptor «Mostrar solo unidades sin asignar».
// - Columnas: Unidad, Línea (etiqueta «Sin asignar» en amarillo si no tiene), Flota, Fecha y Hora de la asignación actual.
// - El menú de cada fila solo tiene «Editar», que abre el mismo dialog de asignar para esa unidad. Ya no hay «Ver historial».
// - Paginador con «Elementos por página».
// Se asigna a una unidad o a un grupo, con fecha, hora y (27-11-2026) los km de cada unidad. Las líneas vienen del Excel; la línea inicial
// de cada unidad es ficticia (una de cada cuatro empieza sin asignar).

import { useMemo, useState } from "react";
import { Banner, Breadcrumb, Button, Dialog, EmptyState, Field, IconButton, Loading, Menu, Tag, useSnackbar } from "@/components/ds";
import { unidadesDe } from "@/lib/activos";
import { useStore } from "@/lib/store";
import { LINEAS, fechaHora, nombreLinea, soloFecha, soloHora, useAsignacionLinea, type Asignacion } from "@/components/configuracion-prueba/lineas";
import { Vacio } from "@/components/configuracion-prueba/vacio";

const POR_PAGINA = [10, 25, 50];
type Fila = { clave: string; serie: string; flotaId: string; flota: string; configId: string; hist: Asignacion[] };
const actual = (f: Fila): Asignacion | undefined => f.hist[f.hist.length - 1];

export default function LineasPage() {
  const store = useStore();
  const snack = useSnackbar();
  const { historial, asignar, restablecer } = useAsignacionLinea();
  const [fFlota, setFFlota] = useState("");
  const [fLinea, setFLinea] = useState("");
  const [soloSinAsignar, setSoloSinAsignar] = useState(false);
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [pagina, setPagina] = useState(0);
  const [porPagina, setPorPagina] = useState(10);
  const [asignando, setAsignando] = useState<Fila[] | null>(null);

  // Una fila por unidad (tren) de las configuraciones dadas de alta
  const filas: Fila[] = useMemo(() => unidadesDe(store.configs, store.estructuras).flatMap(({ c, series }) => {
    const flota = store.flotas.find((f) => f.id === c.flotaId)?.nombre ?? "";
    return series.map((s, i) => ({ clave: `${c.id}|${s}`, serie: s, flotaId: c.flotaId, flota, configId: c.id, hist: historial(`${c.id}|${s}`, flota, i) }));
  }), [store, historial]);

  const lista = filas.filter((f) => (!fFlota || f.flotaId === fFlota)
    && (soloSinAsignar ? !actual(f) : !fLinea || actual(f)?.lineaId === fLinea));
  const visibles = lista.slice(pagina * porPagina, (pagina + 1) * porPagina);
  const ultima = Math.max(0, Math.ceil(lista.length / porPagina) - 1);
  const todasMarcadas = lista.length > 0 && lista.every((f) => sel.has(f.clave));
  const marcar = (clave: string) => setSel((s) => { const n = new Set(s); if (n.has(clave)) n.delete(clave); else n.add(clave); return n; });
  const marcarTodas = () => setSel(todasMarcadas ? new Set() : new Set(lista.map((f) => f.clave)));
  const filtrar = (fn: () => void) => { fn(); setPagina(0); setSel(new Set()); };
  const hayFiltros = !!(fFlota || fLinea || soloSinAsignar);
  const quitarFiltros = () => filtrar(() => { setFFlota(""); setFLinea(""); setSoloSinAsignar(false); });
  const caja = { width: 18, height: 18, accentColor: "var(--lm-sys-primary)" };

  return (
    <main className="lm-page">
      <div className="lm-header">
        <div className="lm-header__titles">
          <Breadcrumb items={[{ label: "Configuración", href: "/configuracion-prueba" }, { label: "Líneas" }]} />
          <h1 className="lm-headline-small" style={{ margin: 0 }}>Líneas</h1>
        </div>
        <div className="lm-header__actions">
          <Button disabled={sel.size === 0} onClick={() => setAsignando(filas.filter((f) => sel.has(f.clave)))}>
            {sel.size > 1 ? `Asignar línea (${sel.size})` : "Asignar línea"}
          </Button>
        </div>
      </div>

      <section className="lm-surface lm-surface--p16">
        <div className="lm-filters">
          <Field label="Flota" htmlFor="al-flota">
            <select id="al-flota" className="lm-select lm-select--dense" value={fFlota} onChange={(e) => filtrar(() => setFFlota(e.target.value))}>
              <option value="">Todas</option>
              {store.flotas.filter((f) => filas.some((x) => x.flotaId === f.id)).map((f) => <option key={f.id} value={f.id}>{f.nombre}</option>)}
            </select>
          </Field>
          <Field label="Líneas" htmlFor="al-linea">
            <select id="al-linea" className="lm-select lm-select--dense" value={soloSinAsignar ? "" : fLinea} disabled={soloSinAsignar}
              onChange={(e) => filtrar(() => setFLinea(e.target.value))}>
              <option value="">Todas</option>
              {LINEAS.map((l) => <option key={l.id} value={l.id}>{l.nombre}</option>)}
            </select>
          </Field>
          <label className="lm-toggle" style={{ alignSelf: "center" }}>
            <input type="checkbox" role="switch" checked={soloSinAsignar} onChange={(e) => filtrar(() => setSoloSinAsignar(e.target.checked))} />
            Mostrar solo unidades sin asignar
          </label>
          {hayFiltros && <Button variant="text" icon="restart_alt" onClick={quitarFiltros}>Restablecer</Button>}
        </div>

        {!store.listo ? <Loading text="Cargando unidades" /> : filas.length === 0 ? (
          <Vacio title="Todavía no hay unidades" text="Las unidades aparecen cuando una configuración tiene cargada la plantilla del Tren" />
        ) : lista.length === 0 ? (
          soloSinAsignar && !fFlota
            ? <Vacio title="No hay unidades sin asignar" text="Todas las unidades tienen una línea asignada" />
            : <EmptyState icon="search_off" title="No hay resultados" text="Ninguna unidad coincide con los filtros"
                action={<Button variant="outlined" onClick={quitarFiltros}>Restablecer filtros</Button>} />
        ) : (
          <>
            <table className="lm-table">
              <thead>
                <tr>
                  <th style={{ width: 48 }}><input type="checkbox" style={caja} checked={todasMarcadas} onChange={marcarTodas} aria-label={`Seleccionar las ${lista.length} unidades filtradas`} /></th>
                  <th>Unidad</th><th>Línea</th><th>Flota</th><th>Fecha</th><th>Hora</th>
                  <th className="actions"><span className="sr-only">Acciones</span></th>
                </tr>
              </thead>
              <tbody>
                {visibles.map((f) => {
                  const a = actual(f);
                  return (
                    <tr key={f.clave}>
                      <td><input type="checkbox" style={caja} checked={sel.has(f.clave)} onChange={() => marcar(f.clave)} aria-label={`Seleccionar la unidad ${f.serie}`} /></td>
                      <td className="emph">{f.serie}</td>
                      <td>{a ? nombreLinea(a.lineaId) : <Tag tone="attention">Sin asignar</Tag>}</td>
                      <td>{f.flota}</td>
                      <td>{a ? soloFecha(a.fecha) : "—"}</td>
                      <td>{a ? soloHora(a.fecha) : "—"}</td>
                      <td className="actions">
                        <Menu label={`Acciones de la unidad ${f.serie}`} items={[
                          { label: "Editar", icon: "edit", onSelect: () => setAsignando([f]) },
                        ]} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div className="lm-paginator">
              <span className="row gap-10">
                <label htmlFor="al-pp">Elementos por página</label>
                <select id="al-pp" className="lm-select lm-select--dense" value={porPagina} onChange={(e) => { setPorPagina(Number(e.target.value)); setPagina(0); }}>
                  {POR_PAGINA.map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </span>
              <span>{pagina * porPagina + 1} - {Math.min((pagina + 1) * porPagina, lista.length)} de {lista.length}</span>
              <span className="row">
                <IconButton icon="first_page" label="Primera página" disabled={pagina === 0} onClick={() => setPagina(0)} />
                <IconButton icon="chevron_left" label="Página anterior" disabled={pagina === 0} onClick={() => setPagina((p) => p - 1)} />
                <IconButton icon="chevron_right" label="Página siguiente" disabled={pagina >= ultima} onClick={() => setPagina((p) => p + 1)} />
                <IconButton icon="last_page" label="Última página" disabled={pagina >= ultima} onClick={() => setPagina(ultima)} />
              </span>
            </div>
          </>
        )}
      </section>

      <footer className="row gap-10 wrap" style={{ marginTop: "var(--lm-space-40)", color: "var(--lm-sys-on-surface-variant)" }}>
        <span className="lm-label-medium">PROTOTIPO · Las líneas iniciales de cada unidad son ficticias; una de cada cuatro empieza sin asignar.</span>
        <span className="grow" />
        <Button variant="text" icon="restart_alt" onClick={() => { restablecer(); snack("Asignaciones de línea restablecidas"); }}>Restablecer asignaciones</Button>
      </footer>

      {asignando && (
        <DialogAsignar unidades={asignando} onClose={() => setAsignando(null)}
          onAsignar={(lineaId, fecha, km) => {
            const cambian = asignando.filter((f) => actual(f)?.lineaId !== lineaId);
            asignar(cambian.map((f) => ({ clave: f.clave, previo: f.hist, km: km[f.clave] })), lineaId, fecha);
            setAsignando(null);
            setSel(new Set());
            snack(cambian.length === 1
              ? `Unidad ${cambian[0].serie} asignada a ${nombreLinea(lineaId)}`
              : `${cambian.length} unidades asignadas a ${nombreLinea(lineaId)}`);
          }} />
      )}
    </main>
  );
}

/** Lista «1001, 1002 y 2001» */
const enumerar = (xs: string[]) => (xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} y ${xs[xs.length - 1]}`);

/**
 * Asignar una línea a una o varias unidades, desde una fecha y hora. «Editar» lo abre con una sola unidad.
 * (27-11-2026) Siempre se piden los km de cada unidad que cambia de línea: con una, un campo Kilometraje;
 * con varias, una tabla Unidad / Kilometraje. «Ahora» pone la fecha y la hora actuales.
 */
function DialogAsignar({ unidades, onClose, onAsignar }: {
  unidades: Fila[]; onClose: () => void; onAsignar: (lineaId: string, fechaIso: string, km: Record<string, number>) => void;
}) {
  const p = (n: number) => String(n).padStart(2, "0");
  const hoy = () => { const d = new Date(); return { f: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`, h: `${p(d.getHours())}:${p(d.getMinutes())}` }; };
  const una = unidades.length === 1 ? unidades[0] : null;
  const [linea, setLinea] = useState(una ? actual(una)?.lineaId ?? "" : "");
  const [fecha, setFecha] = useState(hoy().f);
  const [hora, setHora] = useState(hoy().h);
  const [km, setKm] = useState<Record<string, string>>({});
  const [intentado, setIntentado] = useState(false);
  const ponerAhora = () => { const x = hoy(); setFecha(x.f); setHora(x.h); };

  const cuando = new Date(`${fecha}T${hora || "00:00"}`);
  const cambian = unidades.filter((f) => actual(f)?.lineaId !== linea);
  const yaEstan = unidades.length - cambian.length;
  // La fecha no puede ser anterior a la última asignación de ninguna unidad que cambia
  const posterior = cambian.reduce<Fila | null>((m, f) => (actual(f) && (!m || actual(f)!.fecha > actual(m)!.fecha) ? f : m), null);
  const errLinea = !linea ? "Elige la línea" : cambian.length === 0 ? (una ? "La unidad ya está en esta línea" : "Todas las unidades ya están en esta línea") : "";
  const errFecha = !fecha ? "Indica la fecha" : isNaN(cuando.getTime()) ? "Fecha no válida"
    : cuando > new Date() ? "La fecha no puede ser posterior a ahora"
    : posterior && cuando.toISOString() <= actual(posterior)!.fecha ? `Tiene que ser posterior a la última asignación (${fechaHora(actual(posterior)!.fecha)}, unidad ${posterior.serie})` : "";
  // Km: obligatorios, número entero ≥ 0 y no menos que los km de la última asignación de esa unidad
  const errKm = (f: Fila) => {
    const v = (km[f.clave] ?? "").trim();
    if (!v) return "Indica los km";
    if (!/^\d+$/.test(v)) return "Solo números enteros";
    const antes = actual(f)?.km;
    return antes != null && Number(v) < antes ? `No puede ser menor que ${antes.toLocaleString("es-ES")} km` : "";
  };
  const conKm = linea ? cambian : unidades;
  const hayErrKm = conKm.some((f) => errKm(f));
  const guardar = () => {
    setIntentado(true);
    if (!errLinea && !errFecha && !hayErrKm) onAsignar(linea, cuando.toISOString(), Object.fromEntries(cambian.map((f) => [f.clave, Number(km[f.clave])])));
  };
  const campoKm = (f: Fila, id: string, conLabel: boolean) => {
    const input = (
      <input id={id} className="lm-input" inputMode="numeric" placeholder="Kilómetros" value={km[f.clave] ?? ""}
        aria-label={conLabel ? undefined : `Kilometraje de la unidad ${f.serie}`} aria-invalid={intentado && !!errKm(f)}
        onChange={(e) => setKm((k) => ({ ...k, [f.clave]: e.target.value }))} />
    );
    return conLabel
      ? <Field label="Kilometraje" required htmlFor={id} error={intentado ? errKm(f) : ""}>{input}</Field>
      : <div className="lm-field">{input}{intentado && errKm(f) && <span className="lm-field__support lm-field__support--error" role="alert">{errKm(f)}</span>}</div>;
  };

  const flotas = [...new Set(unidades.map((f) => f.flota))];
  const resumen = una ? `Unidad ${una.serie} · ${una.flota}`
    : `Asignar línea a unidades de ${flotas.length === 1 ? "la flota" : "las flotas"} ${enumerar(flotas)}: ${enumerar(unidades.map((f) => f.serie))}.`;
  const actualUna = una ? actual(una) : undefined;
  return (
    <Dialog large={!una} title={una ? "Editar línea" : "Asignar línea"} message={resumen} onClose={onClose}
      footer={<>
        <Button variant="outlined" onClick={onClose}>Cancelar</Button>
        <Button onClick={guardar}>{una ? "Guardar" : "Asignar"}</Button>
      </>}>
      <div className="stack gap-20">
        {una && (actualUna
          ? <span>Línea actual: <strong>{nombreLinea(actualUna.lineaId)}</strong> desde {fechaHora(actualUna.fecha)}</span>
          : <span className="row gap-10">Línea actual: <Tag tone="attention">Sin asignar</Tag></span>)}
        <Field label="Línea" required htmlFor="al-nueva" error={intentado ? errLinea : ""}>
          <select id="al-nueva" className="lm-select" value={linea} aria-invalid={intentado && !!errLinea} onChange={(e) => setLinea(e.target.value)}>
            <option value="">Elige una línea</option>
            {LINEAS.map((l) => <option key={l.id} value={l.id}>{l.nombre}</option>)}
          </select>
        </Field>
        <div className="row gap-15" style={{ alignItems: "flex-end" }}>
          <Field label="Fecha" required htmlFor="al-fecha" error={intentado ? errFecha : ""} style={{ flex: 1 }}>
            <input id="al-fecha" type="date" className="lm-input" value={fecha} aria-invalid={intentado && !!errFecha} onChange={(e) => setFecha(e.target.value)} />
          </Field>
          <Field label="Hora" required htmlFor="al-hora" style={{ width: 140 }}>
            <input id="al-hora" type="time" className="lm-input" value={hora} onChange={(e) => setHora(e.target.value)} />
          </Field>
          <Button variant="text" onClick={ponerAhora}>Ahora</Button>
        </div>
        {una ? (cambian.length > 0 || !linea) && campoKm(una, "al-km", true) : conKm.length > 0 && (
          <table className="lm-table">
            <thead><tr><th>Unidad</th><th>Kilometraje</th></tr></thead>
            <tbody>
              {conKm.map((f) => (
                <tr key={f.clave}>
                  <td className="emph">{f.serie}</td>
                  <td style={{ width: "55%" }}>{campoKm(f, `al-km-${f.serie}`, false)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {linea && yaEstan > 0 && cambian.length > 0 && (
          <Banner type="info">{yaEstan} {yaEstan === 1 ? "unidad ya está" : "unidades ya están"} en {nombreLinea(linea)}: no cambian. Se asignará a {cambian.length}.</Banner>
        )}
      </div>
    </Dialog>
  );
}
