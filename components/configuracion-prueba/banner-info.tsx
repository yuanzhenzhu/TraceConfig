"use client";

// (Prueba, 30-11-2026) Banner Info tal y como está en el Figma Main Trace (1291:36466 y la imagen del paso 1):
// fondo secondary-container y texto on-secondary-container, en una línea (banner small).
// El Banner info del ds.tsx común es azul (info-container); para no tocar lo común, la prueba usa este.

import type { ReactNode } from "react";
import { Icon } from "../ds";

// Con dosLineas, el título va arriba y el texto debajo (banner con texto largo)
// (03-12-2026) accion: botón de texto abajo a la derecha (p. ej. «Ver plantillas»)
export function BannerInfo({ titulo, children, dosLineas, accion }: { titulo: string; children?: ReactNode; dosLineas?: boolean; accion?: ReactNode }) {
  // (03-12-2026) Con acción, como el Figma 1266:67133 pero algo más bajo (16 px arriba, botón pegado al texto), icono arriba a la izquierda,
  // título label-large en semibold, texto body-medium y el botón de texto abajo a la derecha, fuera del texto.
  if (accion) {
    return (
      <div role="status" className="row" style={{ alignItems: "stretch", borderRadius: "var(--lm-corner-20)",
        background: "var(--lm-sys-secondary-container)", color: "var(--lm-sys-on-secondary-container)" }}>
        <span style={{ padding: "var(--lm-space-20) var(--lm-space-5) var(--lm-space-20) var(--lm-space-20)" }}><Icon name="info" /></span>
        <div className="stack grow" style={{ justifyContent: "space-between" }}>
          <div className="stack gap-5" style={{ padding: "var(--lm-space-20) var(--lm-space-20) 0" }}>
            <span className="lm-label-large" style={{ fontWeight: 600 }}>{titulo}</span>
            {children && <span className="lm-body-medium">{children}</span>}
          </div>
          <div className="row" style={{ justifyContent: "flex-end", padding: "0 var(--lm-space-10) var(--lm-space-5)" }}>{accion}</div>
        </div>
      </div>
    );
  }
  return (
    <div className="lm-banner" role="status"
      style={{ background: "var(--lm-sys-secondary-container)", color: "var(--lm-sys-on-secondary-container)" }}>
      <Icon name="info" />
      <div className="lm-banner__body">
        {dosLineas ? (
          <>
            <span className="lm-banner__title">{titulo}</span>
            {children && <span>{children}</span>}
          </>
        ) : (
          <span className="row gap-10" style={{ flexWrap: "wrap" }}>
            <span className="lm-banner__title">{titulo}</span>
            {children && <span>{children}</span>}
          </span>
        )}
      </div>
    </div>
  );
}
