"use client";

// (02-12-2026) Los componentes de configuracion-prueba se usan en dos sitios:
// - /configuracion-prueba (icono de timbre): la prueba, con datos de ejemplo y estados de prototipo.
// - /configuracion (icono de rueda): la misma pantalla, sin configuraciones de ejemplo y sin estados de prototipo
//   (salvo los del paso Plantillas).
// Este contexto da la ruta base para los enlaces y si se muestran los estados de prototipo.

import { createContext, useContext, type ReactNode } from "react";

type Modo = { base: string; demos: boolean };
const ModoCtx = createContext<Modo>({ base: "/configuracion-prueba", demos: true });

export function ModoProvider({ base, demos, children }: Modo & { children: ReactNode }) {
  return <ModoCtx.Provider value={{ base, demos }}>{children}</ModoCtx.Provider>;
}

export const useModo = () => useContext(ModoCtx);
