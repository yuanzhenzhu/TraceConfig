"use client";

// (Prueba, 18-11-2026) Cambio de número de serie (Figma Main-Trace 1142:53037 y 1142:53222).
// Al entrar se cargan todos los activos del cliente, ordenados por categoría. Se filtra por nº de serie y categoría
// (botón Buscar). Cada nº de serie se edita con el lápiz o con el menú de 3 puntos «Editar número de serie»:
// dialog con el nº nuevo y snackbar al guardar. Para muchos a la vez, «Cambio de nº de serie con plantilla» abre el
// asistente de 4 pasos (./plantilla). Los activos y sus nº de serie son ficticios.
// (03-12-2026) Como en el Figma 1142:53222: sin lápiz ni menú en las filas. Botón «Editar» a la derecha de los filtros:
// los nº de serie pasan a ser campos y el botón cambia a Cancelar y Guardar. El botón de plantilla pasa a tonal.

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Button, EmptyState, Field, IconButton, Loading, SearchInput, useSnackbar } from "@/components/ds";
import { generarActivos, type Activo } from "@/lib/activos";
import { CATEGORIAS } from "@/lib/model";
import { useStore } from "@/lib/store";
import { etiquetaCfg } from "@/components/configuracion-prueba/nombre";
import { useCambiosSerie } from "@/components/configuracion-prueba/series";
import { Vacio } from "@/components/configuracion-prueba/vacio";

// (02-12-2026) Paginador completo como en Líneas y Recepción en unidad: 10 por defecto (10, 25 o 50)
const POR_PAGINA = [10, 25, 50];

export default function CambioNumeroSeriePage() {
  const store = useStore();
  const router = useRouter();
  const snack = useSnackbar();
  const { cambios, aplicar } = useCambiosSerie();
  const [texto, setTexto] = useState("");
  const [cat, setCat] = useState("");
  const [filtro, setFiltro] = useState({ texto: "", cat: "" });
  const [pagina, setPagina] = useState(0);
  const [porPagina, setPorPagina] = useState(10);
  // Modo edición: borrador con los nº de serie cambiados (id del activo → nº nuevo)
  const [editando, setEditando] = useState(false);
  const [borrador, setBorrador] = useState<Record<string, string>>({});
  const [intentado, setIntentado] = useState(false);

  const serie = (a: Activo) => cambios[a.id] ?? a.serie;
  const orden = (c: string) => { const i = CATEGORIAS.indexOf(c); return i < 0 ? 999 : i; };
  // Todos los activos del cliente, ordenados por categoría (en el orden del catálogo) y luego por nº de serie
  const activos = useMemo(() => generarActivos(store.flotas, store.configs, store.estructuras, store.almacenes)
    .sort((a, b) => orden(a.categoria) - orden(b.categoria) || a.serie.localeCompare(b.serie, "es")),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  [store.flotas, store.configs, store.estructuras, store.almacenes]);
  const categorias = [...new Set(activos.map((a) => a.categoria))];
  const ubicacion = (a: Activo) => {
    if (a.donde === "almacen") return store.almacenes.find((x) => x.id === a.almacenId)?.nombre ?? "Almacén";
    const c = store.configs.find((x) => x.id === a.configId);
    return `${c ? etiquetaCfg(store, c) : ""} · Unidad ${a.unidad} › ${a.hueco}`;
  };

  const lista = activos.filter((a) => (!filtro.cat || a.categoria === filtro.cat)
    && (!filtro.texto || serie(a).toLowerCase().includes(filtro.texto.toLowerCase())));
  const visibles = lista.slice(pagina * porPagina, (pagina + 1) * porPagina);
  const ultima = Math.max(0, Math.ceil(lista.length / porPagina) - 1);
  // Valor que se ve en cada campo y errores (vacío o repetido con otro activo)
  const valorDe = (a: Activo) => borrador[a.id] ?? serie(a);
  const cambiados = activos.filter((a) => borrador[a.id] !== undefined && borrador[a.id].trim() !== serie(a));
  const errorDe = (a: Activo) => {
    if (borrador[a.id] === undefined) return "";
    const v = borrador[a.id].trim();
    if (!v) return "Indica el nº de serie";
    return activos.some((x) => x.id !== a.id && valorDe(x).trim().toLowerCase() === v.toLowerCase()) ? "Ya existe un activo con este nº de serie" : "";
  };
  const conError = cambiados.filter((a) => errorDe(a));
  const cancelar = () => { setBorrador({}); setIntentado(false); setEditando(false); };
  const guardar = () => {
    setIntentado(true);
    if (conError.length) return;
    aplicar(Object.fromEntries(cambiados.map((a) => [a.id, borrador[a.id].trim()])));
    snack(cambiados.length === 1 ? `Nº de serie cambiado: ${serie(cambiados[0])} → ${borrador[cambiados[0].id].trim()}` : `${cambiados.length} nº de serie cambiados`);
    cancelar();
  };
  const buscar = () => { setFiltro({ texto: texto.trim(), cat }); setPagina(0); };
  const restablecer = () => { setTexto(""); setCat(""); setFiltro({ texto: "", cat: "" }); setPagina(0); };

  return (
    <main className="lm-page">
      <div className="lm-header">
        <div className="lm-header__titles">
          <h1 className="lm-headline-small" style={{ margin: 0 }}>Nº de serie</h1>
          <span className="muted">Cambia el nº de serie de activos ya dados de alta, montados en una unidad o guardados en un almacén.</span>
        </div>
        <div className="lm-header__actions">
          <Button variant="tonal" icon="file_upload" disabled={editando} onClick={() => router.push("/configuracion-prueba/cambio-numero-serie/plantilla")}>Cambio de nº de serie con plantilla</Button>
        </div>
      </div>

      <section className="lm-surface lm-surface--p16">
        <form className="lm-filters" style={{ alignItems: "flex-end" }} onSubmit={(e) => { e.preventDefault(); buscar(); }}>
          <div style={{ width: 280 }}><SearchInput label="Buscar nº de serie" placeholder="Buscar nº de serie" value={texto} onChange={setTexto} /></div>
          <Field label="Categoría" htmlFor="ns-cat">
            <select id="ns-cat" className="lm-select lm-select--dense" value={cat} onChange={(e) => setCat(e.target.value)}>
              <option value="">Todas las categorías</option>
              {categorias.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </Field>
          <Button type="submit" variant="tonal" icon="search">Buscar</Button>
          {(filtro.texto || filtro.cat) && <Button variant="text" icon="restart_alt" onClick={restablecer}>Restablecer</Button>}
          <span className="grow" />
          {editando ? (
            <>
              <Button variant="outlined" onClick={cancelar}>Cancelar</Button>
              <Button disabled={!cambiados.length} onClick={guardar}>Guardar</Button>
            </>
          ) : (
            <Button icon="edit" disabled={!store.listo || activos.length === 0} onClick={() => setEditando(true)}>Editar</Button>
          )}
        </form>
        {intentado && conError.length > 0 && (
          <p className="lm-body-small" role="alert" style={{ color: "var(--lm-sys-error)", margin: "0 0 var(--lm-space-10)" }}>
            Corrige {conError.length === 1 ? "el nº de serie marcado" : `los ${conError.length} nº de serie marcados`} para guardar
          </p>
        )}

        {!store.listo ? <Loading text="Cargando activos" /> : activos.length === 0 ? (
          <Vacio title="Todavía no hay activos" text="Los activos aparecen al dar de alta las configuraciones o al guardarlos en un almacén" />
        ) : lista.length === 0 ? (
          <EmptyState icon="search_off" title="No hay resultados" text="Ningún activo coincide con los filtros"
            action={<Button variant="outlined" onClick={restablecer}>Restablecer filtros</Button>} />
        ) : (
          <>
            <table className="lm-table">
              <thead><tr><th style={{ width: 280 }}>Nº de serie</th><th>Categoría</th><th>Ubicación</th></tr></thead>
              <tbody>
                {visibles.map((a) => (
                  <tr key={a.id}>
                    <td>
                      {editando ? (() => {
                        const e = intentado ? errorDe(a) : "";
                        return (
                          <span className="stack">
                            <input className="lm-input lm-input--dense" aria-label={`Nº de serie de ${a.categoria} en ${ubicacion(a)}`} aria-invalid={!!e}
                              value={valorDe(a)} onChange={(ev) => setBorrador((b) => ({ ...b, [a.id]: ev.target.value }))} />
                            {e && <span className="lm-field__support lm-field__support--error">{e}</span>}
                          </span>
                        );
                      })() : <span className="emph">{serie(a)}</span>}
                    </td>
                    <td>{a.categoria}</td>
                    <td className="muted">{ubicacion(a)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="lm-paginator">
              <span className="row gap-10">
                <label htmlFor="ns-pp">Elementos por página</label>
                <select id="ns-pp" className="lm-select lm-select--dense" value={porPagina} onChange={(e) => { setPorPagina(Number(e.target.value)); setPagina(0); }}>
                  {POR_PAGINA.map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </span>
              <span>{pagina * porPagina + 1} - {Math.min((pagina + 1) * porPagina, lista.length)} de {lista.length.toLocaleString("es-ES")}</span>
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
    </main>
  );
}
