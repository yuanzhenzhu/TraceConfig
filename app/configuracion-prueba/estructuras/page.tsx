"use client";

// HU-39 y HU-43: catálogo de estructuras del cliente.
// (Prueba, 18-11-2026) Arriba, panel plegable «Flotas sin estructura (N)» si hay flotas creadas sin estructura
// (Figma Main-Trace 1142:56049 plegado, 1129:13262 desplegado), con la acción Asignar estructura en cada una.

import { useRouter } from "next/navigation";
import { Fragment, useState } from "react";
import { Banner, Breadcrumb, Button, Dialog, EmptyState, Icon, IconButton, InfoTooltip, Loading, Menu, Tag, useSnackbar } from "@/components/ds";
import { useStore } from "@/lib/store";
import { PieDemo, useDemo } from "@/components/configuracion-prueba/pie-demo";

export default function EstructurasPage() {
  const store = useStore();
  const router = useRouter();
  const snack = useSnackbar();
  // (30-11-2026) Estados de prototipo como en Configuración de flotas: con datos, cargando, vacío y error
  const [demo, setDemo] = useDemo();
  const [abiertas, setAbiertas] = useState<Record<string, boolean>>({});
  const [aEliminar, setAEliminar] = useState<string | null>(null);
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
          <EmptyState icon="table_rows" title="Todavía no hay estructuras" text="Crea la primera estructura para poder configurar flotas"
            action={<Button variant="outlined" icon="add" onClick={() => router.push("/configuracion-prueba/estructuras/nueva")}>Nueva estructura</Button>} />
        ) : (
          // (30-11-2026) Columnas Estructura, Flota y Unidades; con varias flotas, se despliegan debajo (una por fila, sin enlace al asistente).
          // Ancho fijo para que la tabla no se mueva al desplegar.
          <table className="lm-table" style={{ tableLayout: "fixed" }}>
            <colgroup>
              <col style={{ width: "var(--lm-space-55)" }} />
              <col style={{ width: "34%" }} />
              <col style={{ width: "34%" }} />
              <col style={{ width: "16%" }} />
              <col />
            </colgroup>
            <thead>
              <tr>
                <th><span className="sr-only">Desplegar</span></th>
                <th>Estructura</th>
                <th>Flota</th><th className="num" style={{ paddingRight: "var(--lm-space-40)" }}>Unidades</th>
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
                      <td className={flotas.length === 1 ? undefined : "muted"}>{flotas.length === 0 ? "—" : flotas.length === 1 ? flotas[0].nombre : `${flotas.length} flotas`}</td>
                      <td className="num" style={{ paddingRight: "var(--lm-space-40)" }}>{unidades || "—"}</td>
                      <td className="actions">
                        <span className="row gap-5" style={{ justifyContent: "flex-end" }}>
                          <Menu label={`Acciones de ${e.nombre}`} items={[
                            { label: "Modificar", icon: "edit", onSelect: () => router.push(`/configuracion-prueba/estructuras/${e.id}`) },
                            "divider",
                            { label: "Eliminar", icon: "delete", danger: true, disabled: usos.length > 0, onSelect: () => setAEliminar(e.id) },
                          ]} />
                        </span>
                      </td>
                    </tr>
                    {abierta && flotas.map((f) => (
                      <tr key={f.id} className="is-child">
                        <td />
                        <td />
                        <td>{f.nombre}</td>
                        <td className="num" style={{ paddingRight: "var(--lm-space-40)" }}>{f.unidades || "—"}</td>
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

      {aEliminar && (
        <Dialog title="¿Eliminar la estructura?" onClose={() => setAEliminar(null)}
          message="No la usa ninguna configuración. Esta acción no se puede deshacer."
          footer={<>
            <Button variant="outlined" onClick={() => setAEliminar(null)}>Cancelar</Button>
            <Button variant="danger" onClick={() => { store.eliminarEstructura(aEliminar); snack("Estructura eliminada"); setAEliminar(null); }}>Eliminar</Button>
          </>} />
      )}
    </main>
  );
}
