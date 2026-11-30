"use client";

// (Prueba, 30-11-2026) floating-banner del sistema (design-system.md: «Aviso flotante»), tipo Error,
// según el Figma Main Trace 1268:82235: abajo a la izquierda, 400 px, icono cancel, título, texto y cerrar.

import { Icon, IconButton } from "../ds";

export function AvisoFlotante({ titulo, texto, onClose }: { titulo: string; texto: string; onClose: () => void }) {
  return (
    <div role="alert"
      style={{
        position: "fixed", left: "var(--lm-space-40)", bottom: "var(--lm-space-40)", zIndex: 50,
        width: "calc(var(--lm-space-100) * 4 + var(--lm-space-20))", maxWidth: "calc(100vw - 2 * var(--lm-space-40))",
        display: "flex", alignItems: "flex-start",
        background: "var(--lm-danger-container)", color: "var(--lm-on-danger-container)",
        borderRadius: "var(--lm-corner-20)", boxShadow: "var(--lm-elevation-3)",
      }}>
      <span style={{ padding: "var(--lm-space-30) var(--lm-space-20)", color: "var(--lm-danger)", display: "flex" }}>
        <Icon name="cancel" />
      </span>
      <div className="stack gap-5 grow" style={{ padding: "var(--lm-space-20) var(--lm-space-20) var(--lm-space-20) 0" }}>
        <div className="row gap-10">
          <span className="lm-banner__title grow">{titulo}</span>
          <IconButton icon="close" label="Cerrar aviso" onClick={onClose} />
        </div>
        <span className="lm-body-medium">{texto}</span>
      </div>
    </div>
  );
}
