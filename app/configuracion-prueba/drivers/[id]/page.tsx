"use client";

// Modificar los drivers de una configuración (flota + estructura). Solo le afecta a ella.
// El cálculo de media no es de cada configuración: tiene su propio apartado en Drivers.
// (02-12-2026) Se abre en modo consulta con «Editar» arriba a la derecha; al editar, el botón desaparece y salen
// Cancelar y Guardar. Sin barra inferior. Etiqueta «Completada» en vez de «En uso».

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Banner, Breadcrumb, Button, EmptyState, Loading, Tag, useSnackbar } from "@/components/ds";
import { EditorDrivers } from "@/components/configuracion-prueba/drivers";
import { driversIniciales, type DriversConfig } from "@/lib/model";
import { useStore } from "@/lib/store";
import { etiquetaCfg } from "@/components/configuracion-prueba/nombre";

export default function EditarDriversPage() {
  const { id } = useParams<{ id: string }>();
  const store = useStore();
  const router = useRouter();
  const snack = useSnackbar();
  const c = store.configs.find((x) => x.id === id);
  const est = c ? store.estructura(c.estructuraId) : undefined;
  const [borrador, setBorrador] = useState<DriversConfig | null>(null);
  const [editando, setEditando] = useState(false);

  useEffect(() => {
    if (!store.listo || borrador || !c || !est) return;
    setBorrador(structuredClone(c.drivers && c.drivers.estructuraId === est.id ? c.drivers : driversIniciales(est.raiz)));
  }, [store.listo, borrador, c, est]);

  if (!store.listo || (c && est && !borrador)) return <main className="lm-page"><Loading text="Cargando drivers" /></main>;
  if (!c || !est || !borrador) {
    return (
      <main className="lm-page">
        <EmptyState icon="search_off" title="No se ha encontrado la configuración" text="Puede que se haya descartado o que todavía no tenga estructura"
          action={<Button onClick={() => router.push("/configuracion-prueba/drivers")}>Volver a Drivers</Button>} />
      </main>
    );
  }

  const flota = store.flotas.find((f) => f.id === c.flotaId);
  const nombre = etiquetaCfg(store, c);
  const original = c.drivers ? JSON.stringify([c.drivers.drivers, c.drivers.heredables]) : "";
  const cambiado = JSON.stringify([borrador.drivers, borrador.heredables]) !== original;
  const otras = store.usosDe(est.id).filter((x) => x.id !== c.id);

  const inicial = () => structuredClone(c.drivers && c.drivers.estructuraId === est.id ? c.drivers : driversIniciales(est.raiz));
  const cancelar = () => { setBorrador(inicial()); setEditando(false); };
  const guardar = () => {
    store.actualizarConfig(c.id, { drivers: { ...borrador, estructuraId: est.id } });
    snack(`Drivers de ${nombre} guardados`);
    setEditando(false);
  };

  return (
    <main className="lm-page">
      <div className="lm-header">
        <div className="lm-header__titles">
          <Breadcrumb items={[{ label: "Drivers", href: "/configuracion-prueba/drivers" }, { label: nombre }]} />
          <span className="row gap-15">
            <h1 className="lm-headline-small" style={{ margin: 0 }}>Drivers de {nombre}</h1>
            {c.estado === "activa" ? <Tag tone="success">Completada</Tag> : <Tag tone="attention">2/3</Tag>}
          </span>
          <span className="muted">{flota?.nombre} · {est.nombre} · {c.unidades} unidades</span>
        </div>
        <div className="lm-header__actions">
          {editando ? (
            <>
              <Button variant="outlined" onClick={cancelar}>Cancelar</Button>
              <Button disabled={!cambiado} onClick={guardar}>Guardar</Button>
            </>
          ) : (
            <Button icon="edit" onClick={() => setEditando(true)}>Editar</Button>
          )}
        </div>
      </div>

      <div className="stack gap-20">
        <Banner type="info" title="Solo afecta a esta configuración">
          {otras.length
            ? `${est.nombre} también la usan ${otras.map((x) => etiquetaCfg(store, x)).join(", ")}, con sus propios drivers: no cambian.`
            : `Ninguna otra configuración usa ${est.nombre}.`}
          {c.estado === "activa" && " Al ser una configuración completada, las plantillas nuevas pedirán los valores iniciales de los drivers que añadas."}
        </Banner>
        <section className="lm-surface lm-surface--p24 stack gap-20">
          <EditorDrivers raiz={est.raiz} valor={borrador} onChange={setBorrador} soloLectura={!editando} />
        </section>
      </div>
    </main>
  );
}
