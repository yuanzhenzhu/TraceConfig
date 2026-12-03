"use client";

// (Prueba, 24-11-2026) Recepción en unidad, con dos pestañas:
// - Vista por unidad: Flota, Unidad, Estructura y % de rellenado. Al pinchar una unidad se ven las categorías con
//   huecos vacíos en ella, y en cada una se descarga la plantilla y se sube.
// - Vista por categoría: Categoría, Flota y % de rellenado, con descargar y subir directamente en la fila.
// (02-12-2026) Las dos vistas con matPaginator: 10 elementos por página por defecto (10, 25 o 50), como en Líneas.
// Los huecos vacíos salen solo de una estructura modificada (ficticios, ver recepcion.ts); los de montajes o desmontajes no aparecen.

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Button, Field, IconButton, Loading, useSnackbar } from "@/components/ds";
import { useStore } from "@/lib/store";
import { porCategoria, porUnidad, porcentaje, recibirTodos, huecosPendientes, useRecepcion, type FilaCategoria } from "@/components/configuracion-prueba/recepcion";
import { DialogSubirRecepcion, Rellenado, descargarPlantillaRecepcion } from "@/components/configuracion-prueba/recepcion-plantilla";
import { Vacio } from "@/components/configuracion-prueba/vacio";

type Vista = "unidad" | "categoria";
const CLAVE_VISTA = "lm-prueba-recepcion-vista";
const POR_PAGINA = [10, 25, 50];

export default function RecepcionUnidadPage() {
  const store = useStore();
  const router = useRouter();
  const snack = useSnackbar();
  const { recibidos, recibir, restablecer } = useRecepcion();
  const [vista, setVista] = useState<Vista>("unidad");
  const [fFlota, setFFlota] = useState("");
  // (24-11-2026) La pestaña y el filtro se mantienen al entrar en una unidad y volver (en esta pestaña del navegador)
  const [leido, setLeido] = useState(false);
  useEffect(() => {
    try {
      const g = JSON.parse(sessionStorage.getItem(CLAVE_VISTA) ?? "{}");
      if (g.vista === "unidad" || g.vista === "categoria") setVista(g.vista);
      if (typeof g.flota === "string") setFFlota(g.flota);
    } catch { /* sin almacenamiento */ }
    setLeido(true);
  }, []);
  useEffect(() => {
    if (!leido) return;
    try { sessionStorage.setItem(CLAVE_VISTA, JSON.stringify({ vista, flota: fFlota })); } catch { /* solo en esta vista */ }
  }, [vista, fFlota, leido]);
  const [subiendo, setSubiendo] = useState<FilaCategoria | null>(null);
  const [pagina, setPagina] = useState(0);
  const [porPagina, setPorPagina] = useState(10);
  // Al cambiar de pestaña o de flota se vuelve a la primera página
  useEffect(() => { setPagina(0); }, [vista, fFlota]);

  const huecos = useMemo(() => huecosPendientes(store.configs, store.estructuras, store.propsCategoria), [store.configs, store.estructuras, store.propsCategoria]);
  const unidades = porUnidad(huecos, recibidos, store.configs, store.estructuras)
    .filter((u) => !fFlota || u.flotaId === fFlota)
    .sort((a, b) => porcentaje(a.total, a.pendientes.length) - porcentaje(b.total, b.pendientes.length));
  const categorias = porCategoria(huecos, recibidos, store.configs, store.estructuras)
    .filter((x) => !fFlota || x.flotaId === fFlota)
    .sort((a, b) => porcentaje(a.total, a.pendientes.length) - porcentaje(b.total, b.pendientes.length));
  const total = vista === "unidad" ? unidades.length : categorias.length;
  const ultima = Math.max(0, Math.ceil(total / porPagina) - 1);
  const trozo = <T,>(l: T[]) => l.slice(pagina * porPagina, (pagina + 1) * porPagina);
  const nombreFlota = (id: string) => store.flotas.find((f) => f.id === id)?.nombre ?? "";
  const flotas = store.flotas.filter((f) => huecos.some((h) => h.flotaId === f.id));

  return (
    <main className="lm-page">
      <div className="lm-header">
        <div className="lm-header__titles">
          <h1 className="lm-headline-small" style={{ margin: 0 }}>Recepción en unidad</h1>
        </div>
      </div>

      <div className="lm-tabs" role="tablist">
        <button role="tab" className="lm-tab" aria-selected={vista === "unidad"} onClick={() => setVista("unidad")}>Vista por unidad</button>
        <button role="tab" className="lm-tab" aria-selected={vista === "categoria"} onClick={() => setVista("categoria")}>Vista por categoría</button>
      </div>

      <section className="lm-surface lm-surface--p16">
        <div className="lm-filters">
          <Field label="Flota" htmlFor="ru-flota">
            <select id="ru-flota" className="lm-select lm-select--dense" value={fFlota} onChange={(e) => setFFlota(e.target.value)}>
              <option value="">Todas</option>
              {flotas.map((f) => <option key={f.id} value={f.id}>{f.nombre}</option>)}
            </select>
          </Field>
          {fFlota && <Button variant="text" icon="restart_alt" onClick={() => setFFlota("")}>Restablecer</Button>}
        </div>

        {!store.listo ? <Loading text="Cargando unidades" /> : huecos.length === 0 ? (
          <Vacio title="No hay huecos vacíos" text="Todas las unidades en uso tienen sus huecos con datos" />
        ) : vista === "unidad" ? (
          <table className="lm-table">
            <thead><tr><th>Flota</th><th>Unidad</th><th>Estructura</th><th>Rellenado</th><th className="actions"><span className="sr-only">Acciones</span></th></tr></thead>
            <tbody>
              {trozo(unidades).map((u) => (
                <tr key={`${u.configId}|${u.unidad}`} style={{ cursor: "pointer" }} onClick={() => router.push(`/configuracion-prueba/recepcion-unidad/${u.configId}/${u.unidad}`)}>
                  <td>{nombreFlota(u.flotaId)}</td>
                  <td className="emph">{u.unidad}</td>
                  <td>{store.estructura(u.estructuraId)?.nombre}</td>
                  <td><Rellenado total={u.total} vacios={u.pendientes.length} /></td>
                  <td className="actions">
                    <IconButton icon="chevron_right" label={`Ver los huecos vacíos de la unidad ${u.unidad}`} onClick={(e) => { e.stopPropagation(); router.push(`/configuracion-prueba/recepcion-unidad/${u.configId}/${u.unidad}`); }} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table className="lm-table">
            <thead><tr><th>Categoría</th><th>Flota</th><th>Rellenado</th><th className="actions">Acciones</th></tr></thead>
            <tbody>
              {trozo(categorias).map((x) => (
                <tr key={`${x.categoria}|${x.flotaId}`}>
                  <td className="emph">{x.categoria}</td>
                  <td>{nombreFlota(x.flotaId)}</td>
                  <td><Rellenado total={x.total} vacios={x.pendientes.length} /></td>
                  <td className="actions">
                    {x.pendientes.length > 0 ? (
                      <span className="row gap-5" style={{ justifyContent: "flex-end" }}>
                        <IconButton icon="file_download" label={`Descargar plantilla de ${x.categoria} de ${nombreFlota(x.flotaId)}`}
                          onClick={() => { descargarPlantillaRecepcion(`${x.categoria}-${nombreFlota(x.flotaId)}`, x.pendientes); snack(`Plantilla de ${x.categoria} descargada`); }} />
                        <Button variant="outlined" small icon="file_upload" onClick={() => setSubiendo(x)}>Subir</Button>
                      </span>
                    ) : <span className="muted">Completa</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {store.listo && huecos.length > 0 && total > 0 && (
          <div className="lm-paginator">
            <span className="row gap-10">
              <label htmlFor="ru-pp">Elementos por página</label>
              <select id="ru-pp" className="lm-select lm-select--dense" value={porPagina} onChange={(e) => { setPorPagina(Number(e.target.value)); setPagina(0); }}>
                {POR_PAGINA.map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </span>
            <span>{pagina * porPagina + 1} - {Math.min((pagina + 1) * porPagina, total)} de {total}</span>
            <span className="row">
              <IconButton icon="first_page" label="Primera página" disabled={pagina === 0} onClick={() => setPagina(0)} />
              <IconButton icon="chevron_left" label="Página anterior" disabled={pagina === 0} onClick={() => setPagina((p) => p - 1)} />
              <IconButton icon="chevron_right" label="Página siguiente" disabled={pagina >= ultima} onClick={() => setPagina((p) => p + 1)} />
              <IconButton icon="last_page" label="Última página" disabled={pagina >= ultima} onClick={() => setPagina(ultima)} />
            </span>
          </div>
        )}
      </section>

      <footer className="row gap-10 wrap" style={{ marginTop: "var(--lm-space-40)", color: "var(--lm-sys-on-surface-variant)" }}>
        <span className="lm-label-medium">PROTOTIPO · Salen los huecos que añadas al modificar una estructura en uso y, de ejemplo, una categoría nueva (Sensor) en Metro Línea 1 y otra (Cámara) en Tranvía Norte.</span>
        <span className="grow" />
        <Button variant="text" icon="restart_alt" onClick={() => { restablecer(); snack("Recepción restablecida"); }}>Restablecer recepción</Button>
      </footer>

      {subiendo && (
        <DialogSubirRecepcion titulo={`${subiendo.categoria} (${nombreFlota(subiendo.flotaId)})`} n={subiendo.pendientes.length} onClose={() => setSubiendo(null)}
          onCargada={() => {
            recibir(recibirTodos(subiendo.pendientes));
            snack(`${subiendo.pendientes.length} ${subiendo.pendientes.length === 1 ? "hueco" : "huecos"} de ${subiendo.categoria} recibido${subiendo.pendientes.length === 1 ? "" : "s"}`);
            setSubiendo(null);
          }} />
      )}
    </main>
  );
}
