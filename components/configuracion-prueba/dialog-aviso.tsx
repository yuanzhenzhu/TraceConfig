"use client";

// (Prueba, 30-11-2026) dialog-2 con estado (pieza «dialog-status»), según el Figma Main Trace 1263:66596:
// círculo de 100 px con el icono priority_high en warning-container-variant, título y mensaje centrados,
// botón de cerrar arriba a la derecha y footer centrado (Cancelar outlined + acción filled).

import { useEffect, useId, useRef } from "react";
import { Button, IconButton } from "../ds";

export function DialogAviso({ titulo, mensaje, accion, onAccion, onClose }: {
  titulo: string; mensaje: string; accion: string; onAccion: () => void; onClose: () => void;
}) {
  const titleId = useId();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    ref.current?.focus();
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="lm-scrim" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={ref} tabIndex={-1} className="lm-dialog" role="alertdialog" aria-modal="true" aria-labelledby={titleId}
        style={{ position: "relative", width: "auto", maxWidth: "var(--lm-dialog-width-s)", padding: "var(--lm-space-30)", outline: "none", alignItems: "center", gap: "var(--lm-space-30)", textAlign: "center" }}>
        <span style={{ position: "absolute", top: "var(--lm-space-30)", right: "var(--lm-space-30)" }}>
          <IconButton icon="close" label="Cerrar" onClick={onClose} />
        </span>
        {/* Círculo de 100 px (96 + 4) con el icono a 60 px (icon-2xl) */}
        <span aria-hidden style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "calc(var(--lm-space-100) + var(--lm-space-5))", height: "calc(var(--lm-space-100) + var(--lm-space-5))", borderRadius: "var(--lm-corner-full)", background: "var(--lm-warning-container-variant)", color: "var(--lm-on-warning-container)", fontSize: "var(--lm-icon-2xl)" }}>
          <span className="lm-icon" style={{ fontSize: "inherit" }}>priority_high</span>
        </span>
        {/* Texto a 480 px como máximo (96 × 5), como en el Figma */}
        <div className="stack gap-10" style={{ alignItems: "center", maxWidth: "calc(var(--lm-space-100) * 5)" }}>
          <h2 id={titleId} className="lm-headline-small" style={{ margin: 0 }}>{titulo}</h2>
          <p className="lm-body-large" style={{ margin: 0 }}>{mensaje}</p>
        </div>
        <div className="row gap-20" style={{ justifyContent: "center" }}>
          <Button variant="outlined" onClick={onClose}>Cancelar</Button>
          <Button onClick={onAccion}>{accion}</Button>
        </div>
      </div>
    </div>
  );
}
