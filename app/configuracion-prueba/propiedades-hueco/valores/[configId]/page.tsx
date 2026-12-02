"use client";

// (Prueba, 18-11-2026) Valores de propiedades de hueco de una flota con una estructura (una configuración).
// Se ven por hueco y se cambian aquí; se guardan solo para esta flota. La definición (qué propiedades tiene cada hueco)
// es de la estructura y se cambia en Propiedades de hueco › Definición por estructura.
// (02-12-2026) Cancelar y Guardar arriba a la derecha (sin barra inferior). Guardar abre un pop up de resumen
// («Estás cambiando los valores… de <flota> con <estructura>») con Cancelar y OK; al aceptar se vuelve a Valores por flota.

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Banner, Breadcrumb, Button, Dialog, EmptyState, Loading, Tag, useSnackbar } from "@/components/ds";
import { ListaPropsHueco } from "@/components/configuracion-prueba/propiedades";
import { valoresRellenos } from "@/components/configuracion-prueba/props-hueco";
import type { PropsHueco } from "@/lib/model";
import { useStore } from "@/lib/store";
import { Vacio } from "@/components/configuracion-prueba/vacio";

export default function ValoresHuecoPage() {
  const { configId } = useParams<{ configId: string }>();
  const store = useStore();
  const router = useRouter();
  const snack = useSnackbar();
  const c = store.configs.find((x) => x.id === configId);
  const est = c ? store.estructura(c.estructuraId) : undefined;
  const flota = c ? store.flotas.find((f) => f.id === c.flotaId) : undefined;
  const [borrador, setBorrador] = useState<PropsHueco | null>(null);
  const [confirmar, setConfirmar] = useState(false);

  useEffect(() => { if (c && !borrador) setBorrador(structuredClone(c.valoresHueco ?? {})); }, [c, borrador]);

  const volver = "/configuracion-prueba/propiedades-hueco?pestana=valores";
  if (!store.listo || (c && !borrador)) return <main className="lm-page"><Loading text="Cargando valores" /></main>;
  if (!c || !est || !flota) {
    return (
      <main className="lm-page">
        <EmptyState icon="search_off" title="No se ha encontrado la configuración" text="Puede que se haya eliminado o que el enlace no sea correcto"
          action={<Button onClick={() => router.push(volver)}>Volver a Propiedades de hueco</Button>} />
      </main>
    );
  }

  const def = est.propsHueco ?? {};
  const hayDef = Object.values(def).some((x) => Object.keys(x).length);
  const { total, rellenos } = valoresRellenos(est, borrador!);
  const cambiado = JSON.stringify(borrador) !== JSON.stringify(c.valoresHueco ?? {});
  const otras = store.configs.filter((x) => x.guardada && x.estructuraId === est.id && x.id !== c.id);
  // Valores (hueco y propiedad) que cambian respecto a lo guardado
  const antes = c.valoresHueco ?? {};
  let cambios = 0;
  new Set([...Object.keys(antes), ...Object.keys(borrador!)]).forEach((h) => {
    new Set([...Object.keys(antes[h] ?? {}), ...Object.keys(borrador![h] ?? {})]).forEach((p) => {
      if ((antes[h]?.[p] ?? "") !== (borrador![h]?.[p] ?? "")) cambios++;
    });
  });
  const guardar = () => {
    store.actualizarConfig(c.id, { valoresHueco: borrador! });
    snack(`Valores de propiedades de hueco guardados en ${flota.nombre} · ${est.nombre}`);
    setConfirmar(false);
    router.push(volver);
  };

  return (
    <main className="lm-page">
      <div className="lm-header">
        <div className="lm-header__titles">
          <Breadcrumb items={[{ label: "Propiedades de hueco", href: volver }, { label: `${flota.nombre} · ${est.nombre}` }]} />
          <span className="row gap-15">
            <h1 className="lm-headline-small" style={{ margin: 0 }}>{flota.nombre} · {est.nombre}</h1>
            {hayDef && (rellenos === total ? <Tag tone="success">Completos</Tag> : <Tag tone="attention">{rellenos} de {total} con valor</Tag>)}
          </span>
          {cambiado && <span className="lm-body-small muted">Cambios sin guardar</span>}
        </div>
        {hayDef && (
          <div className="lm-header__actions">
            <Button variant="outlined" onClick={() => router.push(volver)}>Cancelar</Button>
            <Button disabled={!cambiado} onClick={() => setConfirmar(true)}>Guardar</Button>
          </div>
        )}
      </div>

      <section className="lm-surface lm-surface--p24 stack gap-20">
        {!hayDef ? (
          <Vacio title={`${est.nombre} no tiene propiedades de hueco`} text="Defínelas primero en la estructura para poder darles valor"
            action={<Link className="lm-btn lm-btn--outlined" href={`/configuracion-prueba/propiedades-hueco/estructura/${est.id}`}>Definir propiedades de hueco</Link>} />
        ) : (
          <>
            {otras.length > 0 && (
              <Banner type="info">
                Estos valores son solo de {flota.nombre}. {otras.map((x) => store.flotas.find((f) => f.id === x.flotaId)?.nombre).join(", ")} también {otras.length === 1 ? "usa" : "usan"} {est.nombre}, con sus propios valores.
              </Banner>
            )}
            <ListaPropsHueco raiz={est.raiz} definicion={def} valor={borrador!} onChange={setBorrador} />
          </>
        )}
      </section>

      {confirmar && (
        <Dialog title="¿Guardar los valores de propiedades de hueco?" onClose={() => setConfirmar(false)}
          message={`Estás cambiando los valores de propiedades de hueco de ${flota.nombre} con ${est.nombre}: ${cambios} ${cambios === 1 ? "valor" : "valores"}. Quedarán ${rellenos} de ${total} con valor. ¿Estás seguro?`}
          footer={<>
            <Button variant="outlined" onClick={() => setConfirmar(false)}>Cancelar</Button>
            <Button onClick={guardar}>OK</Button>
          </>} />
      )}
    </main>
  );
}
