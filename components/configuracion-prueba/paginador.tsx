"use client";

// (Prueba, 02-12-2026) matPaginator común de las tablas de la prueba: 10 elementos por página por defecto (10, 25 o 50),
// «1 - 10 de N» y primera, anterior, siguiente y última página. Se vuelve a la primera página cuando cambia la lista.

import { useEffect, useId, useState, type ReactNode } from "react";
import { IconButton } from "../ds";

const OPCIONES = [10, 25, 50];

export function usePaginacion<T>(lista: T[], inicial = 10) {
  const [pagina, setPagina] = useState(0);
  const [porPagina, setPorPagina] = useState(inicial);
  const total = lista.length;
  const ultima = Math.max(0, Math.ceil(total / porPagina) - 1);
  // Si la lista se acorta (filtros), no quedarse en una página vacía
  useEffect(() => { if (pagina > ultima) setPagina(ultima); }, [pagina, ultima]);
  const visibles = lista.slice(pagina * porPagina, (pagina + 1) * porPagina);
  return { visibles, pagina: { pagina, setPagina, porPagina, setPorPagina, total, ultima } };
}

/** Tabla con paginador: recibe la lista entera y pinta `children` con la página visible, y debajo el paginador. */
export function Paginada<T>({ lista, children }: { lista: T[]; children: (visibles: T[]) => ReactNode }) {
  const { visibles, pagina } = usePaginacion(lista);
  return <>{children(visibles)}<Paginador {...pagina} /></>;
}

export function Paginador({ pagina, setPagina, porPagina, setPorPagina, total, ultima }: ReturnType<typeof usePaginacion>["pagina"]) {
  const id = useId();
  if (total === 0) return null;
  return (
    <div className="lm-paginator">
      <span className="row gap-10">
        <label htmlFor={id}>Elementos por página</label>
        <select id={id} className="lm-select lm-select--dense" value={porPagina} onChange={(e) => { setPorPagina(Number(e.target.value)); setPagina(0); }}>
          {OPCIONES.map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
      </span>
      <span>{pagina * porPagina + 1} - {Math.min((pagina + 1) * porPagina, total)} de {total.toLocaleString("es-ES")}</span>
      <span className="row">
        <IconButton icon="first_page" label="Primera página" disabled={pagina === 0} onClick={() => setPagina(0)} />
        <IconButton icon="chevron_left" label="Página anterior" disabled={pagina === 0} onClick={() => setPagina(pagina - 1)} />
        <IconButton icon="chevron_right" label="Página siguiente" disabled={pagina >= ultima} onClick={() => setPagina(pagina + 1)} />
        <IconButton icon="last_page" label="Última página" disabled={pagina >= ultima} onClick={() => setPagina(ultima)} />
      </span>
    </div>
  );
}
