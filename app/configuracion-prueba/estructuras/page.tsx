"use client";

// HU-39 y HU-43: catálogo de estructuras del cliente.
// (Prueba, 18-11-2026) Arriba, panel plegable «Flotas sin estructura (N)» si hay flotas creadas sin estructura
// (Figma Main-Trace 1142:56049 plegado, 1129:13262 desplegado), con la acción Asignar estructura en cada una.

import { useRouter } from "next/navigation";
import { Fragment, useState } from "react";
import { Banner, Breadcrumb, Button, Dialog, Field, Icon, IconButton, InfoTooltip, Loading, Tag, useSnackbar } from "@/components/ds";
import { etiquetaCfg } from "@/components/configuracion-prueba/nombre";
import { MenuSubmenu } from "@/components/configuracion-prueba/menu-submenu";
import type { Configuracion, Estructura } from "@/lib/model";
import { DialogAviso } from "@/components/configuracion-prueba/dialog-aviso";
import { useStore } from "@/lib/store";
import { PieDemo, useDemo } from "@/components/configuracion-prueba/pie-demo";
import { Vacio } from "@/components/configuracion-prueba/vacio";

export default function EstructurasPage() {
  const store = useStore();
  const router = useRouter();
  const snack = useSnackbar();
  // (30-11-2026) Estados de prototipo como en Configuración de flotas: con datos, cargando, vacío y error
  const [demo, setDemo] = useDemo();
  const [abiertas, setAbiertas] = useState<Record<string, boolean>>({});
  // (30-11-2026) Modificar › Nombre y descripción, en un dialog
  const [editando, setEditando] = useState<Estructura | null>(null);
  // Modificar › Estructura con alguna configuración en 2/3: aviso
  const [bloqueada, setBloqueada] = useState<{ est: Estructura; pendientes: Configuracion[] } | null>(null);
  const [verSinEstructura, setVerSinEstructura] = useState(false);
  const sinEstructura = store.flotas.filter((f) => !store.configs.some((c) => c.flotaId === f.id && c.guardada));

  const estructuras = demo === "vacio" ? [] : store.estructuras;
  // (30-11-2026) Sin buscador: se listan todas las estructuras
  const lista = estructuras;

  return (
    <main className="lm-page">
      <div className="lm-header">
        <div className="lm-header__titles">
          <Breadcrumb items={[{ label: "Configuración", href: "/configuracion-prueba" }, { label: "Estructuras" }]} />
          <h1 className="lm-headline-small" style={{ margin: 0 }}>Estructuras</h1>
          <span className="muted">Catálogo común del cliente. Un cambio en una estructura afecta a todas las configuraciones que la usan.</span>
        </div>
        <div className="lm-header__actions">
          <Button icon="add" onClick={() => router.push("/configuracion-prueba/estructuras/nueva")}>Nueva estructura</Button>
        </div>
      </div>

      {store.listo && demo === "normal" && sinEstructura.length > 0 && (
        <section className="lm-surface lm-surface--p16" style={{ marginBottom: "var(--lm-space-20)" }}>
          <button type="button" className="row gap-10" aria-expanded={verSinEstructura} aria-controls="flotas-sin-estructura"
            onClick={() => setVerSinEstructura((v) => !v)}
            style={{ width: "100%", background: "transparent", border: 0, padding: "var(--lm-space-5) 0", cursor: "pointer", color: "inherit", textAlign: "left" }}>
            <span className="lm-title-small grow">Flotas sin estructura ({sinEstructura.length})</span>
            <Icon name={verSinEstructura ? "expand_less" : "expand_more"} />
          </button>
          {verSinEstructura && (
            <table id="flotas-sin-estructura" className="lm-table" style={{ marginTop: "var(--lm-space-15)" }}>
              <thead>
                <tr><th>Flota</th><th className="num">Unidades</th><th>Configuración</th><th className="actions"><span className="sr-only">Acciones</span></th></tr>
              </thead>
              <tbody>
                {sinEstructura.map((f) => (
                  <tr key={f.id}>
                    <td>
                      <span className="row gap-5">
                        <span className="emph">{f.nombre}</span>
                        {f.descripcion && <InfoTooltip text={f.descripcion} label={`Descripción de ${f.nombre}`} />}
                      </span>
                    </td>
                    <td className="num">—</td>
                    <td><Tag tone="attention">1/3</Tag></td>
                    <td className="actions">
                      <Button variant="outlined" icon="settings" small onClick={() => router.push(`/configuracion-prueba/asignar/${f.id}`)}>Configurar</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      )}

      <section className="lm-surface lm-surface--p16">
        {!store.listo || demo === "cargando" ? <Loading text="Cargando estructuras" /> : demo === "error" ? (
          <Banner type="error" title="No se han podido cargar las estructuras"
            actions={<Button variant="outlined" small icon="sync" onClick={() => setDemo("normal")}>Reintentar</Button>}>
            Comprueba la conexión e inténtalo de nuevo
          </Banner>
        ) : estructuras.length === 0 ? (
          <Vacio title="Todavía no hay estructuras" text="Crea la primera estructura para poder configurar flotas" />
        ) : (
          // (30-11-2026) Según el Figma Main Trace 1123:49269: desplegar (48 px) | Estructura | Flota | Unidades (tres columnas iguales) | acciones (48 px).
          // Con varias flotas, «Varios» y se despliegan debajo (una por fila, sin enlace al asistente). Ancho fijo para que no se mueva al desplegar.
          <table className="lm-table" style={{ tableLayout: "fixed" }}>
            <colgroup>
              <col style={{ width: "var(--lm-space-55)" }} />
              <col />
              <col />
              <col />
              <col style={{ width: "var(--lm-space-55)" }} />
            </colgroup>
            <thead>
              <tr>
                <th><span className="sr-only">Desplegar</span></th>
                <th>Estructura</th>
                <th>Flota</th><th>Unidades</th>
                <th className="actions"><span className="sr-only">Acciones</span></th>
              </tr>
            </thead>
            <tbody>
              {lista.map((e) => {
                const usos = store.usosDe(e.id);
                const unidades = usos.reduce((s, c) => s + (c.unidades ?? 0), 0);
                // Flotas que usan la estructura, con sus unidades
                const flotas = [...new Set(usos.map((c) => c.flotaId))].map((id) => ({
                  id, nombre: store.flotas.find((x) => x.id === id)?.nombre ?? "—",
                  unidades: usos.filter((c) => c.flotaId === id).reduce((s, c) => s + (c.unidades ?? 0), 0),
                }));
                const abierta = !!abiertas[e.id] && flotas.length > 1;
                return (
                  <Fragment key={e.id}>
                    <tr>
                      <td>{flotas.length > 1 && (
                        <IconButton compact icon={abierta ? "expand_less" : "expand_more"} label={`${abierta ? "Plegar" : "Ver"} flotas que usan ${e.nombre}`}
                          aria-expanded={abierta} onClick={() => setAbiertas((a) => ({ ...a, [e.id]: !abierta }))} />
                      )}</td>
                      <td>
                        <span className="row gap-5">
                          <span className="emph">{e.nombre}</span>
                          <InfoTooltip text={e.descripcion || "Sin descripción"} label={`Descripción de ${e.nombre}`} />
                        </span>
                      </td>
                      <td className={flotas.length === 0 ? "muted" : undefined}>{flotas.length === 0 ? "—" : flotas.length === 1 ? flotas[0].nombre : "Varios"}</td>
                      <td className={unidades ? undefined : "muted"}>{unidades || "—"}</td>
                      <td className="actions">
                        <span className="row gap-5" style={{ justifyContent: "flex-end" }}>
                          {/* (30-11-2026) Menú del Figma: Consultar y Modificar › Nombre y descripción / Estructura.
                              La estructura solo se puede modificar si todas las configuraciones que la usan tienen sus plantillas (ninguna en 2/3);
                              si no, al pulsar «Estructura» sale el aviso «No se puede modificar la estructura». */}
                          <MenuSubmenu label={`Acciones de ${e.nombre}`} items={[
                            { label: "Consultar", icon: "search", onSelect: () => router.push(`/configuracion-prueba/estructuras/${e.id}?consultar=1`) },
                            { label: "Modificar", icon: "edit", sub: [
                              { label: "Nombre y descripción", onSelect: () => setEditando(e) },
                              { label: "Estructura", onSelect: () => {
                                const pendientes = usos.filter((c) => c.estado !== "activa");
                                if (pendientes.length) setBloqueada({ est: e, pendientes }); else router.push(`/configuracion-prueba/estructuras/${e.id}`);
                              } },
                            ] },
                          ]} />
                        </span>
                      </td>
                    </tr>
                    {abierta && flotas.map((f) => (
                      <tr key={f.id} className="is-child">
                        <td />
                        <td />
                        <td>{f.nombre}</td>
                        <td>{f.unidades || "—"}</td>
                        <td />
                      </tr>
                    ))}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        )}
      </section>

      <PieDemo demo={demo} setDemo={setDemo} onReset={() => { store.restablecer(); snack("Datos de ejemplo restablecidos"); }} />

      {bloqueada && (
        <DialogAviso titulo="No se puede modificar la estructura"
          mensaje={bloqueada.pendientes.length === 1
            ? `${etiquetaCfg(store, bloqueada.pendientes[0])} está en proceso de configuración. Hasta que termine, no se puede modificar ${bloqueada.est.nombre}`
            : `${enumerar(bloqueada.pendientes.map((c) => etiquetaCfg(store, c)))} están en proceso de configuración. Hasta que terminen, no se puede modificar ${bloqueada.est.nombre}`}
          accion="Completar configuración" onClose={() => setBloqueada(null)}
          onAccion={() => {
            const { pendientes } = bloqueada; setBloqueada(null);
            router.push(pendientes.length === 1 ? `/configuracion-prueba/${pendientes[0].id}` : "/configuracion-prueba");
          }} />
      )}

      {editando && (
        <DialogNombre est={editando} otras={store.estructuras.filter((x) => x.id !== editando.id).map((x) => x.nombre)}
          onClose={() => setEditando(null)}
          onGuardar={(nombre, descripcion) => { store.guardarEstructura({ ...editando, nombre, descripcion }); snack(`Estructura "${nombre}" guardada`); setEditando(null); }} />
      )}
    </main>
  );
}

function DialogNombre({ est, otras, onClose, onGuardar }: { est: Estructura; otras: string[]; onClose: () => void; onGuardar: (nombre: string, descripcion: string) => void }) {
  const [nombre, setNombre] = useState(est.nombre);
  const [descripcion, setDescripcion] = useState(est.descripcion);
  const [intentado, setIntentado] = useState(false);
  const repetido = otras.some((n) => n.trim().toLowerCase() === nombre.trim().toLowerCase());
  const err = !nombre.trim() ? "Indica el nombre de la estructura" : repetido ? "Ya existe una estructura con este nombre" : "";
  return (
    <Dialog title="Modificar nombre y descripción" onClose={onClose}
      footer={<>
        <Button variant="outlined" onClick={onClose}>Cancelar</Button>
        <Button onClick={() => { setIntentado(true); if (!err) onGuardar(nombre.trim(), descripcion.trim()); }}>Guardar</Button>
      </>}>
      <Field label="Nombre" required htmlFor="en-nombre" error={intentado ? err : ""}>
        <input id="en-nombre" className="lm-input" value={nombre} aria-invalid={intentado && !!err} onChange={(e) => setNombre(e.target.value)} />
      </Field>
      <Field label="Descripción" htmlFor="en-desc">
        <input id="en-desc" className="lm-input" value={descripcion} onChange={(e) => setDescripcion(e.target.value)} />
      </Field>
    </Dialog>
  );
}

/** «A», «A y B», «A, B y C» */
const enumerar = (l: string[]) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} y ${l[l.length - 1]}`);
