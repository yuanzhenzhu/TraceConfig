// (Prueba, 18-11-2026) Propiedades de hueco: se separan la definición (qué propiedades tiene cada hueco, por
// estructura) y los valores (por flota y estructura, es decir, por configuración).

import { recorrer, type Configuracion, type Estructura, type PropsHueco } from "@/lib/model";

/** Huecos de la estructura que tienen alguna propiedad definida. */
export function huecosConPropiedades(est: Estructura) {
  let n = 0;
  recorrer(est.raiz, (h) => { if (Object.keys(est.propsHueco?.[h.id] ?? {}).length) n++; });
  return n;
}

/** (02-12-2026) Huecos con valor: los que tienen valor en todas las propiedades que les define la estructura. */
export function huecosConValor(est: Estructura, valores: PropsHueco | undefined) {
  let n = 0;
  recorrer(est.raiz, (h) => {
    const props = Object.keys(est.propsHueco?.[h.id] ?? {});
    if (props.length && props.every((p) => (valores?.[h.id]?.[p] ?? "").trim())) n++;
  });
  return n;
}

/** Valores (hueco y propiedad) que define la estructura y cuántos tienen valor en la configuración. */
export function valoresRellenos(est: Estructura, valores: PropsHueco | undefined) {
  let total = 0, rellenos = 0;
  recorrer(est.raiz, (h) => {
    Object.keys(est.propsHueco?.[h.id] ?? {}).forEach((p) => {
      total++;
      if ((valores?.[h.id]?.[p] ?? "").trim()) rellenos++;
    });
  });
  return { total, rellenos };
}

export const configsCon = (configs: Configuracion[], estId: string) => configs.filter((c) => c.guardada && c.estructuraId === estId);
