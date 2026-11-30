"use client";

// Paso 4 (Propiedades de categoría). El cálculo de media está en Configuración › Drivers (components/media.tsx).
// - Propiedades de categoría: únicas para todo el cliente; se editan aquí o en su apartado.
// - Propiedades de hueco: de cada estructura; se editan en el paso 1, junto a la estructura.

import { BannerInfo } from "./banner-info";
import { EditorPropsCategoria } from "./propiedades";
import { useStore } from "@/lib/store";
import type { PasoProps } from "./pasos-1-3";

/* ---------- Paso 4 ---------- */
/** Propiedades de categoría: un único juego para todo el cliente. Se editan aquí (las categorías de esta estructura) y en su apartado. */
export function Paso4({ est, soloLectura }: PasoProps) {
  const store = useStore();
  // (30-11-2026) Se nombran todas las flotas del cliente: las propiedades de categoría son comunes a todas
  const flotas = store.flotas.map((f) => f.nombre);
  return (
    <section className="lm-surface lm-surface--p24 stack gap-20">
      <h2 className="lm-title-medium" style={{ margin: 0 }}>Propiedades de categoría</h2>
      {/* (30-11-2026) Panel de info lila con el título y, debajo, las flotas y qué pasa con las plantillas */}
      {!soloLectura && <BannerInfo dosLineas titulo={`Se aplican a todas las flotas (${flotas.length})`}>
        {flotas.join(", ")}. Las plantillas de carga incluirán una columna por cada propiedad asignada.
      </BannerInfo>}
      <EditorPropsCategoria soloLectura={soloLectura} raiz={est!.raiz} valor={store.propsCategoria} onChange={(v) => store.guardarPropsCategoria(v)} />
    </section>
  );
}
