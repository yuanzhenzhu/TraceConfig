"use client";

// Almacenes del cliente: listado, añadir, modificar y eliminar. Diseño de referencia: pantalla Talleres (Consultas).
// (18-12-2026) Dos variantes según el cliente, que se eligen en el pie «PROTOTIPO»:
// - Cliente externo: listado con nombre, ubicación y descripción; se puede añadir, modificar y eliminar.
// - Cliente interno: tabla de solo consulta con los almacenes cargados de GMAO; no se puede añadir nada.

import { useEffect, useState } from "react";
import {
  Banner, Button, Dialog, Field, IconButton, Loading, Menu, useSnackbar,
} from "@/components/ds";
import { nuevoId, type Almacen } from "@/lib/model";
import { useStore } from "@/lib/store";
import { Vacio } from "@/components/configuracion-prueba/vacio";
import { ALMACENES_GMAO } from "@/components/configuracion-prueba/almacenes-gmao";

type Demo = "normal" | "vacio" | "error" | "cargando";
type Cliente = "externo" | "interno";
const POR_PAGINA = [10, 25, 50];

export default function AlmacenesPage() {
  const store = useStore();
  const snack = useSnackbar();
  const [demo, setDemo] = useState<Demo>("normal");
  const [cliente, setCliente] = useState<Cliente>("externo");
  const [porPagina, setPorPagina] = useState(10);
  const [pagina, setPagina] = useState(0);
  const [editando, setEditando] = useState<Almacen | "nuevo" | null>(null);
  const [aEliminar, setAEliminar] = useState<Almacen | null>(null);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const d = q.get("demo") as Demo | null;
    if (d) setDemo(d);
    if (q.get("cliente") === "interno") setCliente("interno");
  }, []);

  const interno = cliente === "interno";
  const total = demo === "vacio" ? 0 : interno ? ALMACENES_GMAO.length : store.almacenes.length;
  const paginas = Math.max(1, Math.ceil(total / porPagina));
  const desde = total ? pagina * porPagina + 1 : 0;
  const hasta = Math.min((pagina + 1) * porPagina, total);
  const corte = <T,>(l: T[]) => (demo === "vacio" ? [] : l.slice(pagina * porPagina, (pagina + 1) * porPagina));
  const cambiarCliente = (c: Cliente) => { setCliente(c); setPagina(0); };

  return (
    <main className="lm-page">
      <div className="lm-header">
        <div className="lm-header__titles">
          <h1 className="lm-headline-small" style={{ margin: 0 }}>Almacenes</h1>
          {interno && <span className="lm-body-medium muted">Almacenes cargados de GMAO. Solo se pueden consultar</span>}
        </div>
        {!interno && (
          <div className="lm-header__actions">
            <Button icon="add" onClick={() => setEditando("nuevo")}>Añadir almacén</Button>
          </div>
        )}
      </div>

      <section className="lm-surface lm-surface--p16">
        {!store.listo || demo === "cargando" ? (
          <Loading text="Cargando almacenes" />
        ) : demo === "error" ? (
          <Banner type="error" title="No se han podido cargar los almacenes"
            actions={<Button variant="outlined" small icon="sync" onClick={() => setDemo("normal")}>Reintentar</Button>}>
            Comprueba la conexión e inténtalo de nuevo
          </Banner>
        ) : total === 0 ? (
          interno
            ? <Vacio title="No hay almacenes en GMAO" text="Cuando se den de alta en GMAO aparecerán aquí" />
            : <Vacio title="Todavía no hay almacenes" text="Añade los almacenes donde se guardan o se mantienen los activos" />
        ) : (
          <>
            {interno ? (
              <table className="lm-table">
                <thead>
                  <tr>
                    <th>Nombre de almacén</th><th>Ubicación</th><th>Descripción</th><th>External ID</th><th>Clase</th><th>Tipo</th>
                  </tr>
                </thead>
                <tbody>
                  {corte(ALMACENES_GMAO).map((a) => (
                    <tr key={a.id}>
                      <td>{a.nombre}</td><td>{a.ubicacion}</td><td>{a.descripcion}</td>
                      <td style={{ whiteSpace: "nowrap" }}>{a.externalId}</td><td>{a.clase}</td><td>{a.tipo}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <table className="lm-table">
                <thead>
                  <tr>
                    <th>Nombre de almacén</th><th>Ubicación</th><th>Descripción</th>
                    <th className="actions"><span className="sr-only">Acciones</span></th>
                  </tr>
                </thead>
                <tbody>
                  {corte(store.almacenes).map((a) => (
                    <tr key={a.id}>
                      <td>{a.nombre}</td>
                      <td>{a.ubicacion || <span className="muted">—</span>}</td>
                      <td>{a.descripcion || <span className="muted">—</span>}</td>
                      <td className="actions">
                        <Menu label={`Acciones de ${a.nombre}`} items={[
                          { label: "Modificar", icon: "edit", onSelect: () => setEditando(a) },
                          "divider",
                          { label: "Eliminar", icon: "delete", danger: true, onSelect: () => setAEliminar(a) },
                        ]} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            <div className="lm-paginator">
              <span className="row gap-10">
                <label htmlFor="alm-pp">Elementos por página</label>
                <select id="alm-pp" className="lm-select lm-select--dense" value={porPagina} onChange={(e) => { setPorPagina(Number(e.target.value)); setPagina(0); }}>
                  {POR_PAGINA.map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </span>
              <span>{desde} - {hasta} de {total}</span>
              <span className="row">
                <IconButton icon="first_page" label="Primera página" disabled={pagina === 0} onClick={() => setPagina(0)} />
                <IconButton icon="chevron_left" label="Página anterior" disabled={pagina === 0} onClick={() => setPagina((p) => p - 1)} />
                <IconButton icon="chevron_right" label="Página siguiente" disabled={pagina >= paginas - 1} onClick={() => setPagina((p) => p + 1)} />
                <IconButton icon="last_page" label="Última página" disabled={pagina >= paginas - 1} onClick={() => setPagina(paginas - 1)} />
              </span>
            </div>
          </>
        )}
      </section>

      <footer className="row gap-10 wrap" style={{ marginTop: "var(--lm-space-40)", color: "var(--lm-sys-on-surface-variant)" }}>
        <span className="lm-label-medium">PROTOTIPO · Ver estado:</span>
        {(["normal", "cargando", "vacio"] as Demo[]).map((d) => (
          <button key={d} className="lm-chip" aria-pressed={demo === d} onClick={() => setDemo(d)}>
            {{ normal: "Con datos", cargando: "Cargando", vacio: "Vacío", error: "Error" }[d]}
          </button>
        ))}
        <span className="lm-label-medium" style={{ marginLeft: "var(--lm-space-20)" }}>Cliente:</span>
        {(["externo", "interno"] as Cliente[]).map((c) => (
          <button key={c} className="lm-chip" aria-pressed={cliente === c} onClick={() => cambiarCliente(c)}>
            {c === "externo" ? "Cliente externo" : "Cliente interno"}
          </button>
        ))}
      </footer>

      {editando && (
        <DialogAlmacen
          almacen={editando === "nuevo" ? undefined : editando}
          ocupados={store.almacenes.filter((x) => editando === "nuevo" || x.id !== editando.id).map((x) => x.nombre.trim().toLowerCase())}
          onClose={() => setEditando(null)}
          onGuardar={(a) => {
            store.guardarAlmacen(a);
            snack(editando === "nuevo" ? `${a.nombre} añadido` : `Cambios guardados en ${a.nombre}`);
            setEditando(null);
          }} />
      )}

      {aEliminar && (
        <Dialog title="¿Eliminar el almacén?" onClose={() => setAEliminar(null)}
          message={`Se eliminará "${aEliminar.nombre}". Esta acción no se puede deshacer.`}
          footer={<>
            <Button variant="outlined" onClick={() => setAEliminar(null)}>Cancelar</Button>
            <Button variant="danger" onClick={() => { store.eliminarAlmacen(aEliminar.id); snack(`${aEliminar.nombre} eliminado`); setAEliminar(null); }}>Eliminar</Button>
          </>} />
      )}
    </main>
  );
}

/** Añadir o modificar un almacén (cliente externo). Solo el nombre es obligatorio.
 *  (18-12-2026) Se añade Descripción y se quitan Contacto, Teléfono y Uso; si el almacén ya los tenía, se conservan sin mostrarse. */
function DialogAlmacen({ almacen, ocupados, onClose, onGuardar }: {
  almacen?: Almacen; ocupados: string[]; onClose: () => void; onGuardar: (a: Almacen) => void;
}) {
  const [nombre, setNombre] = useState(almacen?.nombre ?? "");
  const [ubicacion, setUbicacion] = useState(almacen?.ubicacion ?? "");
  const [descripcion, setDescripcion] = useState(almacen?.descripcion ?? "");
  const errNombre = !nombre.trim() ? "Indica el nombre del almacén" : ocupados.includes(nombre.trim().toLowerCase()) ? "Ya existe un almacén con este nombre" : "";
  const valido = !errNombre;
  const guardar = () => {
    if (!valido) return;
    onGuardar({
      id: almacen?.id ?? nuevoId("alm"), nombre: nombre.trim(), ubicacion: ubicacion.trim(), descripcion: descripcion.trim(),
      contacto: almacen?.contacto ?? "", telefono: almacen?.telefono ?? "", usos: almacen?.usos ?? [],
    });
  };

  return (
    <Dialog title={almacen ? `Modificar ${almacen.nombre}` : "Añadir almacén"} onClose={onClose}
      footer={<>
        <Button variant="outlined" onClick={onClose}>Cancelar</Button>
        <Button disabled={!valido} onClick={guardar}>{almacen ? "Guardar" : "Añadir"}</Button>
      </>}>
      <div className="stack gap-20">
        <Field label="Nombre de almacén" required htmlFor="al-nombre" error={nombre && errNombre ? errNombre : ""}>
          <input id="al-nombre" className="lm-input" value={nombre} aria-invalid={!!nombre && !!errNombre} placeholder="Por ejemplo: Almacén Cocheras Sur" onChange={(e) => setNombre(e.target.value)} />
        </Field>
        <Field label="Ubicación" htmlFor="al-ubic">
          <input id="al-ubic" className="lm-input" value={ubicacion} placeholder="Por ejemplo: Beasain" onChange={(e) => setUbicacion(e.target.value)} />
        </Field>
        <Field label="Descripción" htmlFor="al-desc">
          <textarea id="al-desc" className="lm-input" rows={3} maxLength={300} value={descripcion} placeholder="Por ejemplo: Repuestos del tranvía de Zaragoza" onChange={(e) => setDescripcion(e.target.value)} />
        </Field>
      </div>
    </Dialog>
  );
}
