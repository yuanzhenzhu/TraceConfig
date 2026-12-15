"use client";

// HU-01: listado de flotas y configuraciones.
// (Prueba) Una configuración es una flota con una estructura: no tiene nombre ni descripción propios.

import { useRouter } from "next/navigation";
import { Fragment, useMemo, useState } from "react";
import {
  Banner, Button, Dialog, EmptyState, Field, IconButton, InfoTooltip, Loading, Menu, Tag, useSnackbar,
} from "@/components/ds";
import { type Configuracion, type Flota } from "@/lib/model";
import { PieDemo, useDemo } from "@/components/configuracion-prueba/pie-demo";
import { Paginador, usePaginacion } from "@/components/configuracion-prueba/paginador";
import { MenuSubmenu, type ItemSub } from "@/components/configuracion-prueba/menu-submenu";
import { DialogAviso } from "@/components/configuracion-prueba/dialog-aviso";
import { useStore } from "@/lib/store";
import { etiquetaCfg } from "@/components/configuracion-prueba/nombre";
import { TareasPendientes, type Tarea } from "@/components/configuracion-prueba/tareas";
import { Vacio } from "@/components/configuracion-prueba/vacio";

// (30-11-2026) Unidades va alineada a la derecha: 32 px de margen para que no quede pegada a la columna Configuración
const SEP_UNIDADES = { paddingRight: "var(--lm-space-40)" };

export default function ListadoPage() {
  const store = useStore();
  const router = useRouter();
  const snack = useSnackbar();

  const [demo, setDemo] = useDemo();
  const [fFlota, setFFlota] = useState("");
  const [fEstructura, setFEstructura] = useState("");
  const [abiertas, setAbiertas] = useState<Record<string, boolean>>({});
  const [dialogFlota, setDialogFlota] = useState(false);
  const [aDescartar, setADescartar] = useState<Configuracion | null>(null);
  // (03-12-2026) Eliminar flota: solo si no está terminada (ninguna configuración completada)
  const [flotaAEliminar, setFlotaAEliminar] = useState<Flota | null>(null);
  const sinTerminar = (f: Flota) => !deFlota(f).some((c) => c.estado === "activa");
  const itemEliminarFlota = (f: Flota) => ({ label: "Eliminar flota", icon: "delete", danger: true, onSelect: () => setFlotaAEliminar(f) });
  // (30-11-2026) Aviso «Faltan plantillas por subir» al pedir Añadir › Unidad con la configuración en 2/3
  const [sinPlantillas, setSinPlantillas] = useState<Configuracion | null>(null);
  // Modificar nombre y descripción de una flota (las configuraciones no tienen)
  const [editando, setEditando] = useState<Flota | null>(null);


  const configs = store.configs.filter((c) => c.guardada);
  const deFlota = (f: Flota) => configs.filter((c) => c.flotaId === f.id);

  // (30-11-2026) Al entrar, la lista muestra solo las flotas, todas plegadas: sus configuraciones salen debajo al desplegar cada una.
  // (Antes las flotas con alguna configuración en 2/3 salían desplegadas.)

  const filas = useMemo(() => {
    return store.flotas
      .map((f) => {
        const cs = configs.filter((c) => c.flotaId === f.id)
          .filter((c) => !fEstructura || c.estructuraId === fEstructura);
        return { f, cs };
      })
      .filter(({ f }) => !fFlota || f.id === fFlota)
      .filter(({ cs }) => !fEstructura || cs.length > 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store.flotas, store.configs, fFlota, fEstructura]);

  // (02-12-2026) Paginador común: 10 por defecto, con Elementos por página y primera/última página
  const { visibles, pagina: pag } = usePaginacion(filas);
  const setPagina = pag.setPagina;
  const hayFiltros = !!(fFlota || fEstructura);
  const flotasDemo = demo === "vacio" ? [] : visibles;

  // (Prueba) Las configuraciones se crean en Asignar estructura: cada una es una estructura y su nº de unidades.
  // (Prueba, 24-11-2026) Columna Configuración: 1/3 (flota creada, sin estructura), 2/3 (estructura y unidades asignadas, faltan plantillas) y En uso (plantillas cargadas).
  // Panel Progreso (N/3): icono info junto a 1/3 y 2/3, con una sola acción, Configurar:
  // en 1/3 lleva a Asignar estructura y en 2/3 retoma el asistente.
  const SUB_ESTRUCTURA = "Drivers, propiedades de hueco, propiedades de categoría";
  const tareas = (n: 1 | 2): Tarea[] => [
    { titulo: "Flota", estado: "hecha" },
    { titulo: "Estructuras y unidades", estado: n === 2 ? "hecha" : "pendiente" },
    // (03-12-2026) Fila opcional aparte, como en el Figma 1199:67231
    { titulo: SUB_ESTRUCTURA, estado: "pendiente", opcional: true },
    { titulo: "Plantillas", estado: "pendiente" },
  ];

  const nuevaConfig = (flotaId: string) => router.push(`/configuracion-prueba/asignar/${flotaId}`);
  const configurar = (c: Configuracion) => router.push(`/configuracion-prueba/${c.id}`);
  // Añadir unidad: solo con la configuración en uso; en 2/3 sale el aviso de plantillas pendientes
  const anadirUnidad = (c: Configuracion) => (c.estado === "activa" ? router.push(`/configuracion-prueba/${c.id}?paso=1&modo=anadir`) : setSinPlantillas(c));
  // (30-11-2026) Flota con una sola configuración: va en una sola fila, sin desplegar.
  // Menú: Añadir › Unidad / Configuración, además de Configurar o Consultar y Modificar nombre y descripción.
  const menuUnica = (f: Flota, c: Configuracion): ItemSub[] => [
    c.estado === "activa"
      ? { label: "Consultar", icon: "visibility", onSelect: () => router.push(`/configuracion-prueba/${c.id}?paso=1`) }
      : { label: "Configurar", icon: "settings", onSelect: () => configurar(c) },
    { label: "Añadir", icon: "add", sub: [
      // (15-12-2026) Textos del submenú Añadir: «Unidades a flota» y «Estructura a flota»
      { label: "Unidades a flota", onSelect: () => anadirUnidad(c) },
      { label: "Estructura a flota", onSelect: () => nuevaConfig(f.id) },
    ] },
    { label: "Modificar nombre y descripción", icon: "edit", onSelect: () => setEditando(f) },
    ...(c.estado === "activa" ? [] : ["divider" as const, { label: "Eliminar estructura de la flota", icon: "delete", danger: true, onSelect: () => setADescartar(c) }, itemEliminarFlota(f)]),
  ];

  return (
    <main className="lm-page">
      <div className="lm-header">
        <div className="lm-header__titles">
          <h1 className="lm-headline-small" style={{ margin: 0 }}>Configuración de flotas</h1>
        </div>
        <div className="lm-header__actions">
          <Button icon="add" onClick={() => setDialogFlota(true)}>Añadir flota</Button>
        </div>
      </div>

      <section className="lm-surface lm-surface--p16">
        <div className="lm-filters">
          <Field label="Flota" htmlFor="f-flota">
            <select id="f-flota" className="lm-select lm-select--dense" value={fFlota} onChange={(e) => { setFFlota(e.target.value); setPagina(0); }}>
              <option value="">Todas</option>
              {store.flotas.map((f) => <option key={f.id} value={f.id}>{f.nombre}</option>)}
            </select>
          </Field>
          <Field label="Estructura" htmlFor="f-est">
            <select id="f-est" className="lm-select lm-select--dense" value={fEstructura} onChange={(e) => { setFEstructura(e.target.value); setPagina(0); }}>
              <option value="">Todas</option>
              {store.estructuras.map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}
            </select>
          </Field>
          {hayFiltros && (
            <Button variant="text" icon="restart_alt" onClick={() => { setFFlota(""); setFEstructura(""); }}>
              Restablecer
            </Button>
          )}
        </div>

        {!store.listo || demo === "cargando" ? (
          <Loading text="Cargando flotas" />
        ) : demo === "error" ? (
          <Banner type="error" title="No se han podido cargar las flotas"
            actions={<Button variant="outlined" small icon="sync" onClick={() => setDemo("normal")}>Reintentar</Button>}>
            Comprueba la conexión e inténtalo de nuevo
          </Banner>
        ) : store.flotas.length === 0 || demo === "vacio" ? (
          <Vacio title="Todavía no hay flotas"
            text="Añade una flota para empezar a configurar sus estructuras y unidades" />
        ) : flotasDemo.length === 0 ? (
          <EmptyState icon="search_off" title="No hay resultados" text="Ninguna flota coincide con los filtros seleccionados"
            action={<Button variant="outlined" onClick={() => { setFFlota(""); setFEstructura(""); }}>Restablecer filtros</Button>} />
        ) : (
          <>
            {/* (30-11-2026) Columnas de ancho fijo: al desplegar una flota la tabla no se mueve (un nombre largo pasa a otra línea) */}
            <table className="lm-table" style={{ tableLayout: "fixed" }}>
              <colgroup>
                <col style={{ width: "var(--lm-space-55)" }} />
                <col style={{ width: "24%" }} />
                <col style={{ width: "24%" }} />
                <col style={{ width: "12%" }} />
                <col style={{ width: "18%" }} />
                <col style={{ width: "17%" }} />
              </colgroup>
              <thead>
                <tr>
                  <th style={{ width: 48 }}><span className="sr-only">Desplegar</span></th>
                  <th>Flota</th>
                  <th>Estructura</th>
                  <th className="num" style={SEP_UNIDADES}>Unidades</th>
                  <th>Configuración</th>
                  <th className="actions"><span className="sr-only">Acciones</span></th>
                </tr>
              </thead>
              <tbody>
                {flotasDemo.map(({ f, cs }) => {
                  const todas = deFlota(f);
                  const activas = todas.filter((c) => c.estado === "activa").length;
                  const enConf = todas.length - activas;
                  const unica = todas.length === 1 ? todas[0] : null;
                  const abierta = !unica && !!abiertas[f.id] && cs.length > 0;
                  const total = todas.reduce((s, c) => s + (c.unidades ?? 0), 0);
                  return (
                    <Fragment key={f.id}>
                      <tr>
                        <td>
                          {todas.length > 1 && (
                            <IconButton compact icon={abierta ? "expand_less" : "expand_more"}
                              label={`${abierta ? "Plegar" : "Desplegar"} configuraciones de ${f.nombre}`}
                              aria-expanded={abierta} onClick={() => setAbiertas((a) => ({ ...a, [f.id]: !abierta }))} />
                          )}
                        </td>
                        <td>
                          <span className="row gap-5">
                            <span className="emph">{f.nombre}</span>
                            {f.descripcion && <InfoTooltip text={f.descripcion} label={`Descripción de ${f.nombre}`} />}
                          </span>
                        </td>
                        <td className="muted">{todas.length === 0 ? "—" : todas.length === 1 ? store.estructura(todas[0].estructuraId)?.nombre : `${todas.length} estructuras`}</td>
                        <td className="num" style={SEP_UNIDADES}>{total || "—"}</td>
                        <td>
                          <span className="row gap-5 wrap">
                            {todas.length === 0 && <span className="row gap-5"><Tag tone="attention">1/3</Tag><TareasPendientes titulo="Progreso (1/3)" label={`Progreso de ${f.nombre}`} tareas={tareas(1)} accion={{ label: "Configurar", onClick: () => nuevaConfig(f.id) }} /></span>}
                            {/* (Prueba, 24-11-2026) Resumen de la flota: con alguna configuración sin terminar, «N avisos» en amarillo
                                (con una sola configuración, su 2/3); si todas están en uso, «Completada» en verde (antes «En uso», 02-12-2026). */}
                            {todas.length > 0 && (enConf === 0
                              ? <Tag tone="success">Completada</Tag>
                              : unica
                              ? <span className="row gap-5"><Tag tone="attention">2/3</Tag><TareasPendientes titulo="Progreso (2/3)" label={`Progreso de ${f.nombre}`} tareas={tareas(2)} accion={{ label: "Configurar", onClick: () => configurar(unica) }} /></span>
                              : <Tag tone="attention">{enConf} {enConf === 1 ? "aviso" : "avisos"}</Tag>)}
                          </span>
                        </td>
                        <td className="actions">
                          <span className="row gap-5" style={{ justifyContent: "flex-end" }}>
                            {todas.length === 0 && <Button variant="outlined" icon="settings" small onClick={() => nuevaConfig(f.id)}>Configurar</Button>}
                            {unica?.estado === "en-configuracion" && <Button variant="outlined" icon="settings" small onClick={() => configurar(unica)}>Configurar</Button>}
                            {unica ? <MenuSubmenu label={`Acciones de ${f.nombre}`} items={menuUnica(f, unica)} /> : <Menu label={`Acciones de ${f.nombre}`} items={[
                              // (30-11-2026) Si la fila tiene el botón Configurar, el menú también lo ofrece
                              ...(todas.length === 0 ? [{ label: "Configurar", icon: "settings", onSelect: () => nuevaConfig(f.id) }] : []),
                              // (30-11-2026) En 1/3 (sin configuraciones) solo Configurar: «Añadir estructura a flota» (antes «Añadir configuración», 15-12-2026) sale cuando ya tiene alguna
                              ...(todas.length > 0 ? [{ label: "Añadir estructura a flota", icon: "add", onSelect: () => nuevaConfig(f.id) }] : []),
                              { label: "Modificar nombre y descripción", icon: "edit", onSelect: () => setEditando(f) },
                              ...(sinTerminar(f) ? ["divider" as const, itemEliminarFlota(f)] : []),
                            ]} />}
                          </span>
                        </td>
                      </tr>
                      {abierta && cs.map((c) => {
                        const est = store.estructura(c.estructuraId);
                        return (
                          <tr key={c.id} className="is-child">
                            <td />
                            <td />
                            <td>
                              {est ? (
                                <span className="row gap-5">
                                  <span className="emph">{est.nombre}</span>
                                  {est.descripcion && <InfoTooltip text={est.descripcion} label={`Descripción de ${est.nombre}`} />}
                                </span>
                              ) : <span className="muted">Sin elegir</span>}
                            </td>
                            <td className="num" style={SEP_UNIDADES}>{c.unidades ?? "—"}</td>
                            <td>
                              <span className="row gap-10">
                                {c.estado === "activa"
                                  ? <Tag tone="success">Completada</Tag>
                                  : <span className="row gap-5"><Tag tone="attention">2/3</Tag><TareasPendientes titulo="Progreso (2/3)" label={`Progreso de ${etiquetaCfg(store, c)}`} tareas={tareas(2)} accion={{ label: "Configurar", onClick: () => router.push(`/configuracion-prueba/${c.id}`) }} /></span>}
                              </span>
                            </td>
                            <td className="actions">
                              <span className="row gap-5" style={{ justifyContent: "flex-end" }}>
                                {c.estado === "en-configuracion" && (
                                  <Button variant="outlined" icon="settings" small onClick={() => router.push(`/configuracion-prueba/${c.id}`)}>Configurar</Button>
                                )}
                                <Menu label={`Acciones de ${etiquetaCfg(store, c)}`} items={[
                                  ...(c.estado === "activa"
                                    ? [
                                      { label: "Consultar", icon: "visibility", onSelect: () => router.push(`/configuracion-prueba/${c.id}?paso=1`) },
                                      { label: "Añadir unidad", icon: "add", onSelect: () => router.push(`/configuracion-prueba/${c.id}?paso=1&modo=anadir`) },
                                    ]
                                    : [
                                      // (15-12-2026) En 2/3 también sale «Añadir unidad», con el aviso «Faltan plantillas por subir»,
                                      // igual que en la fila de una flota con una sola estructura. «Eliminar» pasa a «Eliminar estructura de la flota».
                                      { label: "Configurar", icon: "settings", onSelect: () => router.push(`/configuracion-prueba/${c.id}`) },
                                      { label: "Añadir unidad", icon: "add", onSelect: () => anadirUnidad(c) },
                                      "divider" as const,
                                      { label: "Eliminar estructura de la flota", icon: "delete", danger: true, onSelect: () => setADescartar(c) },
                                    ]),
                                ]} />
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
            <Paginador {...pag} />
          </>
        )}
      </section>

      <PieDemo demo={demo} setDemo={setDemo} onReset={() => { store.restablecer(); snack("Datos de ejemplo restablecidos"); }} />

      {dialogFlota && (
        <DialogNuevaFlota
          existentes={store.flotas.map((f) => f.nombre.trim().toLowerCase())}
          onClose={() => setDialogFlota(false)}
          onCrear={({ nombre, descripcion }) => {
            // Se crea la flota y queda en el listado en 1/3, con la acción Configurar.
            const f = store.crearFlota({ nombre, descripcion });
            setDialogFlota(false);
            snack(`Flota ${f.nombre} creada`);
          }}
        />
      )}

      {editando && (
        <DialogNombre
          titulo={`Modificar ${editando.nombre}`}
          nombre={editando.nombre}
          descripcion={editando.descripcion}
          ocupados={store.flotas.filter((x) => x.id !== editando.id).map((x) => x.nombre.trim().toLowerCase())}
          onClose={() => setEditando(null)}
          onGuardar={(nombre, descripcion) => {
            store.actualizarFlota(editando.id, { nombre, descripcion });
            snack(`Cambios guardados en ${nombre}`);
            setEditando(null);
          }} />
      )}

      {sinPlantillas && (
        <DialogAviso titulo="Faltan plantillas por subir"
          mensaje="Para añadir unidades a la flota, la configuración debe tener todas sus plantillas cargadas"
          accion="Completar configuración" onClose={() => setSinPlantillas(null)}
          onAccion={() => { const c = sinPlantillas; setSinPlantillas(null); configurar(c); }} />
      )}

      {flotaAEliminar && (() => {
        const n = deFlota(flotaAEliminar).length;
        return (
          <Dialog title={`¿Eliminar la flota ${flotaAEliminar.nombre}?`} onClose={() => setFlotaAEliminar(null)}
            message={`Se eliminará la flota ${flotaAEliminar.nombre}${n ? ` y ${n === 1 ? "su configuración sin terminar" : `sus ${n} configuraciones sin terminar`}, con lo que tenga configurado` : ""}. Las estructuras siguen en el catálogo. Esta acción no se puede deshacer.`}
            footer={<>
              <Button variant="outlined" onClick={() => setFlotaAEliminar(null)}>Cancelar</Button>
              <Button variant="danger" onClick={() => { store.eliminarFlota(flotaAEliminar.id); snack(`Flota ${flotaAEliminar.nombre} eliminada`); setFlotaAEliminar(null); }}>Eliminar</Button>
            </>} />
        );
      })()}

      {/* (15-12-2026) Textos de «Eliminar estructura de la flota»: título, mensaje y snackbar hablan de la estructura y la flota */}
      {aDescartar && (
        <Dialog title="¿Eliminar la estructura de la flota?" onClose={() => setADescartar(null)}
          message={`Se eliminará ${store.estructura(aDescartar.estructuraId)?.nombre ?? "la estructura"} de la flota ${store.flotas.find((x) => x.id === aDescartar.flotaId)?.nombre ?? ""} con lo que tenga configurado: unidades, drivers y datos cargados. La estructura sigue en el catálogo. Esta acción no se puede deshacer.`}
          footer={<>
            <Button variant="outlined" onClick={() => setADescartar(null)}>Cancelar</Button>
            <Button variant="danger" onClick={() => { store.descartarConfig(aDescartar.id); snack(`${store.estructura(aDescartar.estructuraId)?.nombre ?? "Estructura"} eliminada de ${store.flotas.find((x) => x.id === aDescartar.flotaId)?.nombre ?? "la flota"}`); setADescartar(null); }}>Eliminar</Button>
          </>} />
      )}
    </main>
  );
}

/** Modificar el nombre y la descripción de una flota. */
function DialogNombre({ titulo, nombre: ini, descripcion: iniDesc, ocupados, onClose, onGuardar }: {
  titulo: string; nombre: string; descripcion: string; ocupados: string[];
  onClose: () => void; onGuardar: (nombre: string, descripcion: string) => void;
}) {
  const [nombre, setNombre] = useState(ini);
  const [descripcion, setDescripcion] = useState(iniDesc);
  const [intentado, setIntentado] = useState(false);
  const err = !nombre.trim() ? "Indica el nombre" : ocupados.includes(nombre.trim().toLowerCase()) ? "Ya existe otro con este nombre" : "";
  const cambiado = nombre.trim() !== ini || descripcion.trim() !== iniDesc;
  const guardar = () => { setIntentado(true); if (err) return; onGuardar(nombre.trim(), descripcion.trim()); };
  return (
    <Dialog title={titulo} onClose={onClose}
      footer={<>
        <Button variant="outlined" onClick={onClose}>Cancelar</Button>
        <Button disabled={!cambiado} onClick={guardar}>Guardar</Button>
      </>}>
      <div className="stack gap-20">
        <Field label="Nombre" required htmlFor="dn-nombre" error={intentado ? err : ""}>
          <input id="dn-nombre" className="lm-input" value={nombre}aria-invalid={intentado && !!err} onChange={(e) => setNombre(e.target.value)} />
        </Field>
        <Field label="Descripción" htmlFor="dn-desc">
          <input id="dn-desc" className="lm-input" value={descripcion} placeholder="Por ejemplo: Flota de metro de la línea 4" onChange={(e) => setDescripcion(e.target.value)} />
        </Field>
      </div>
    </Dialog>
  );
}

/**
 * (Prueba) Añadir flota: nombre y descripción. La flota queda en 1/3 en el listado
 * y desde allí se le asigna (Asignar estructura).
 */
function DialogNuevaFlota({ existentes, onClose, onCrear }: {
  existentes: string[]; onClose: () => void;
  onCrear: (datos: { nombre: string; descripcion: string }) => void;
}) {
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [intentado, setIntentado] = useState(false);

  const errNombre = !nombre.trim() ? "Indica el nombre de la flota" : existentes.includes(nombre.trim().toLowerCase()) ? "Ya existe una flota con este nombre" : "";
  const crear = () => {
    setIntentado(true);
    if (errNombre) return;
    onCrear({ nombre: nombre.trim(), descripcion: descripcion.trim() });
  };
  return (
    <Dialog title="Añadir flota" onClose={onClose}
      footer={<>
        <Button variant="outlined" onClick={onClose}>Cancelar</Button>
        <Button onClick={crear}>Aceptar</Button>
      </>}>
      <div className="stack gap-20">
        <Field label="Nombre de flota" required htmlFor="nf-nombre" error={intentado ? errNombre : ""}>
          <input id="nf-nombre" className="lm-input" value={nombre} aria-invalid={intentado && !!errNombre} onChange={(e) => setNombre(e.target.value)} placeholder="Por ejemplo: Metro Línea 4" />
        </Field>
        <Field label="Descripción" htmlFor="nf-desc">
          <input id="nf-desc" className="lm-input" value={descripcion} onChange={(e) => setDescripcion(e.target.value)} placeholder="Por ejemplo: Flota de metro de la línea 4" />
        </Field>
      </div>
    </Dialog>
  );
}

/** Controles para revisar los estados de pantalla del prototipo (no forman parte del producto). */
