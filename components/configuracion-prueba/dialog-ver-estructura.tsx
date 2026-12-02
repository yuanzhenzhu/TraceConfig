"use client";

// (Prueba, 02-12-2026) Visualización de la estructura elegida en el paso 1 (icono de info de la tarjeta).
// Mismo diseño que «Cargar estructura existente» (dialog-2 grande, 864 px, con cerrar en la cabecera),
// pero solo para ver: título «<Estructura>», el árbol con scroll, sin selector ni filtros, y un único botón OK.

import { useEffect, useId, useRef } from "react";
import { Button, IconButton } from "../ds";
import { ArbolVista } from "./arbol";
import type { Estructura } from "@/lib/model";

export function DialogVerEstructura({ estructura, onClose }: { estructura: Estructura; onClose: () => void }) {
  const titleId = useId();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    ref.current?.querySelector<HTMLElement>(".lm-dialog__foot button")?.focus();
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="lm-scrim" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={ref} className="lm-dialog lm-dialog--l" role="dialog" aria-modal="true" aria-labelledby={titleId}
        style={{ background: "var(--lm-sys-surface)" }}>
        <div className="lm-dialog__head">
          <div className="row gap-10">
            <h2 id={titleId} className="lm-headline-small grow" style={{ margin: 0 }}>{estructura.nombre}</h2>
            <IconButton icon="close" label="Cerrar" onClick={onClose} />
          </div>
        </div>
        <div className="lm-dialog__body">
          {/* Árbol: 400 px (96 × 4 + 16) con scroll, como la vista previa de Cargar estructura existente */}
          <div aria-label={`Estructura ${estructura.nombre}`} role="region"
            style={{ background: "var(--lm-sys-surface-container-lowest)", borderRadius: "var(--lm-corner-30)", padding: "var(--lm-space-20)",
              height: "calc(var(--lm-space-100) * 4 + var(--lm-space-20))", overflow: "auto" }}>
            <ArbolVista raiz={estructura.raiz} sinLeyendas />
          </div>
        </div>
        <div className="lm-dialog__foot">
          <Button onClick={onClose}>OK</Button>
        </div>
      </div>
    </div>
  );
}
