"use client";

// Propiedades de categoría: un único juego para todo el cliente, que se aplica a todas las flotas.
// Se editan aquí (todas las categorías) o en el paso 4 del asistente (las categorías de su estructura).
// (02-12-2026) Se abre en modo consulta con «Editar» arriba a la derecha; al editar, el botón desaparece y salen
// Cancelar y Guardar (con el pop up de confirmación). Sin barra inferior.

import { useEffect, useState } from "react";
import { BannerInfo } from "@/components/configuracion-prueba/banner-info";
import { Button, Dialog, Loading, useSnackbar } from "@/components/ds";
import { EditorPropsCategoria } from "@/components/configuracion-prueba/propiedades";
import { CATEGORIAS, categoriasDe, type PropsCategoria } from "@/lib/model";
import { useStore } from "@/lib/store";

export default function PropiedadesCategoriaPage() {
  const store = useStore();
  const snack = useSnackbar();
  const [borrador, setBorrador] = useState<PropsCategoria | null>(null);
  const [confirmar, setConfirmar] = useState(false);
  const [editando, setEditando] = useState(false);

  useEffect(() => { if (store.listo && !borrador) setBorrador(structuredClone(store.propsCategoria)); }, [store.listo, store.propsCategoria, borrador]);

  if (!store.listo || !borrador) return <main className="lm-page"><Loading text="Cargando propiedades de categoría" /></main>;

  // Todas las categorías del cliente: las del catálogo y las que aparecen en alguna estructura.
  const categorias = [...new Set([...store.estructuras.flatMap((e) => categoriasDe(e.raiz).map((x) => x.categoria)), ...CATEGORIAS])];
  const flotas = store.flotas.filter((f) => store.configs.some((c) => c.flotaId === f.id && c.guardada));
  const cambiado = JSON.stringify(borrador) !== JSON.stringify(store.propsCategoria);

  const guardar = () => {
    store.guardarPropsCategoria(borrador);
    setConfirmar(false);
    setEditando(false);
    snack(`Propiedades de categoría guardadas en ${flotas.length} flotas`);
  };

  const cancelar = () => { setBorrador(structuredClone(store.propsCategoria)); setEditando(false); };

  return (
    <main className="lm-page">
      <div className="lm-header">
        <div className="lm-header__titles">
          <h1 className="lm-headline-small" style={{ margin: 0 }}>Propiedades de categoría</h1>
        </div>
        {/* (02-12-2026) La carga de valores con plantilla ya no va aquí: es el apartado Valores de propiedades de categoría de Registros */}
        <div className="lm-header__actions">
          {editando ? (
            <>
              <Button variant="outlined" onClick={cancelar}>Cancelar</Button>
              <Button disabled={!cambiado} onClick={() => setConfirmar(true)}>Guardar</Button>
            </>
          ) : (
            <Button icon="edit" onClick={() => setEditando(true)}>Editar</Button>
          )}
        </div>
      </div>

      <div className="stack gap-20">
        {/* (02-12-2026) Sin leyenda bajo el título; panel de info lila como en el Figma 1131:15772 (igual que el paso 4 del asistente) */}
        <BannerInfo dosLineas titulo={`Se aplican a todas las flotas (${flotas.length})`}>
          {flotas.map((f) => f.nombre).join(", ") || "Todavía no hay flotas configuradas"}. Las plantillas de carga incluirán una columna por cada propiedad asignada.
        </BannerInfo>
        <section className="lm-surface lm-surface--p24 stack gap-20">
          <EditorPropsCategoria categorias={categorias} valor={borrador} onChange={setBorrador} soloLectura={!editando} />
        </section>
      </div>

      {confirmar && (
        <Dialog title={`¿Aplicar los cambios en ${flotas.length} flotas?`} onClose={() => setConfirmar(false)}
          message="Las propiedades de categoría son comunes: el cambio se aplica a todas las flotas y a sus plantillas."
          footer={<>
            <Button variant="outlined" onClick={() => setConfirmar(false)}>Cancelar</Button>
            <Button onClick={guardar}>Aplicar en {flotas.length} flotas</Button>
          </>} />
      )}
    </main>
  );
}
