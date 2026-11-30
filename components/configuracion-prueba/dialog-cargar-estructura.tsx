"use client";

// (Prueba, 30-11-2026) «Cargar estructura existente», según el Figma Main Trace:
// - 1128:53488 sin elegir: selector «Estructura» y, debajo, «Selecciona una estructura» (estado vacío solo con texto).
// - 1129:9899 elegida: texto «Se creará una copia editable…», selector, casilla «Copiar nombre como punto de partida»
//   y la vista previa del árbol con scroll.
// dialog-2 grande (864 px) con botón de cerrar en la cabecera; Cancelar (outlined) y la acción (filled).

import { useEffect, useId, useRef, useState } from "react";
import { Button, IconButton } from "../ds";
import { ArbolVista } from "./arbol";
import { contarHuecos, type Estructura } from "@/lib/model";

export function DialogCargarEstructura({ estructuras, onUsar, onClose }: {
  estructuras: Estructura[];
  onUsar: (est: Estructura, copiarNombre: boolean) => void;
  onClose: () => void;
}) {
  const titleId = useId();
  const ref = useRef<HTMLDivElement>(null);
  const [id, setId] = useState("");
  const [copiarNombre, setCopiarNombre] = useState(false);
  const est = estructuras.find((e) => e.id === id);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    ref.current?.querySelector<HTMLElement>("select")?.focus();
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="lm-scrim" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={ref} className="lm-dialog lm-dialog--l" role="dialog" aria-modal="true" aria-labelledby={titleId}
        style={{ background: "var(--lm-sys-surface)" }}>
        <div className="lm-dialog__head">
          <div className="row gap-10">
            <h2 id={titleId} className="lm-headline-small grow" style={{ margin: 0 }}>Cargar estructura existente</h2>
            <IconButton icon="close" label="Cerrar" onClick={onClose} />
          </div>
          {est && <p className="lm-body-large" style={{ margin: 0 }}>Se creará una copia editable. La estructura original no cambia</p>}
        </div>
        <div className="lm-dialog__body">
          <div className="row gap-20">
            <select className="lm-select" aria-label="Estructura" value={id} onChange={(e) => setId(e.target.value)}
              style={{ width: "calc(var(--lm-space-100) * 3 + var(--lm-space-40))" }}>
              <option value="" disabled>Estructura</option>
              {estructuras.map((e) => <option key={e.id} value={e.id}>{e.nombre} · {contarHuecos(e.raiz)} huecos</option>)}
            </select>
            {est && (
              <label className="lm-check">
                <input type="checkbox" checked={copiarNombre} onChange={(e) => setCopiarNombre(e.target.checked)} />Copiar nombre como punto de partida
              </label>
            )}
          </div>
          {/* Vista previa: 400 px (96 × 4 + 16) con scroll */}
          <div aria-label={est ? `Vista previa de ${est.nombre}` : "Vista previa"} role="region"
            style={{ background: "var(--lm-sys-surface-container-lowest)", borderRadius: "var(--lm-corner-30)", padding: "var(--lm-space-20)",
              height: "calc(var(--lm-space-100) * 4 + var(--lm-space-20))", overflow: "auto" }}>
            {est ? <ArbolVista raiz={est.raiz} /> : (
              <div className="lm-empty" style={{ height: "100%" }}>
                <span className="lm-body-large muted">Selecciona una estructura</span>
              </div>
            )}
          </div>
        </div>
        <div className="lm-dialog__foot">
          <Button variant="outlined" onClick={onClose}>Cancelar</Button>
          <Button disabled={!est} onClick={() => est && onUsar(est, copiarNombre)}>Usar estructura</Button>
        </div>
      </div>
    </div>
  );
}
