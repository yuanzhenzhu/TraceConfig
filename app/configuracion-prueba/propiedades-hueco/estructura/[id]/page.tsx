"use client";

// (Prueba, 18-11-2026) Definición de propiedades de hueco de una estructura: qué propiedades tiene cada hueco.
// La comparten todas las flotas que usan la estructura; los valores son de cada flota (Valores por flota).
// (02-12-2026) Se abre en modo consulta con «Editar» arriba a la derecha; al editar, el botón desaparece y salen
// Cancelar y Guardar. Sin banner de flotas que la usan y sin barra inferior.

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Breadcrumb, Button, EmptyState, Loading, useSnackbar } from "@/components/ds";
import { MatrizPropsHueco } from "@/components/configuracion-prueba/propiedades";
import { configsCon } from "@/components/configuracion-prueba/props-hueco";
import type { PropsHueco } from "@/lib/model";
import { useStore } from "@/lib/store";

export default function DefinicionHuecoPage() {
  const { id } = useParams<{ id: string }>();
  const store = useStore();
  const router = useRouter();
  const snack = useSnackbar();
  const est = store.estructura(id);
  const [borrador, setBorrador] = useState<PropsHueco | null>(null);
  const [editando, setEditando] = useState(false);

  useEffect(() => { if (est && !borrador) setBorrador(structuredClone(est.propsHueco ?? {})); }, [est, borrador]);

  const volver = "/configuracion-prueba/propiedades-hueco";
  if (!store.listo || (est && !borrador)) return <main className="lm-page"><Loading text="Cargando estructura" /></main>;
  if (!est) {
    return (
      <main className="lm-page">
        <EmptyState icon="search_off" title="No se ha encontrado la estructura" action={<Button onClick={() => router.push(volver)}>Volver a Propiedades de hueco</Button>} />
      </main>
    );
  }

  const usos = configsCon(store.configs, est.id);
  const flotas = [...new Set(usos.map((c) => store.flotas.find((f) => f.id === c.flotaId)?.nombre ?? ""))];
  const cambiado = JSON.stringify(borrador) !== JSON.stringify(est.propsHueco ?? {});
  const cancelar = () => { setBorrador(structuredClone(est.propsHueco ?? {})); setEditando(false); };
  const guardar = () => {
    store.guardarEstructura({ ...est, propsHueco: borrador! });
    setEditando(false);
    snack(flotas.length ? `Propiedades de hueco de ${est.nombre} guardadas (${flotas.length} ${flotas.length === 1 ? "flota" : "flotas"})` : `Propiedades de hueco de ${est.nombre} guardadas`);
  };

  return (
    <main className="lm-page">
      <div className="lm-header">
        <div className="lm-header__titles">
          <Breadcrumb items={[{ label: "Propiedades de hueco", href: volver }, { label: est.nombre }]} />
          <h1 className="lm-headline-small" style={{ margin: 0 }}>Definición de propiedades de hueco · {est.nombre}</h1>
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

      <section className="lm-surface lm-surface--p24 stack gap-20">
        <MatrizPropsHueco raiz={est.raiz} valor={borrador!} onChange={setBorrador} soloLectura={!editando} />
      </section>

    </main>
  );
}
