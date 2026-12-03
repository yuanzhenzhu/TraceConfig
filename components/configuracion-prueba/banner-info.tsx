"use client";

// (Prueba, 30-11-2026) Banner Info tal y como está en el Figma Main Trace (1291:36466 y la imagen del paso 1):
// fondo secondary-container y texto on-secondary-container, en una línea (banner small).
// El Banner info del ds.tsx común es azul (info-container); para no tocar lo común, la prueba usa este.

import type { ReactNode } from "react";
import { Icon } from "../ds";

// Con dosLineas, el título va arriba y el texto debajo (banner con texto largo)
// (03-12-2026) accion: botón de texto abajo a la derecha (p. ej. «Ver plantillas»)
export function BannerInfo({ titulo, children, dosLineas, accion }: { titulo: string; children?: ReactNode; dosLineas?: boolean; accion?: ReactNode }) {
  return (
    <div className="lm-banner" role="status"
      style={{ background: "var(--lm-sys-secondary-container)", color: "var(--lm-sys-on-secondary-container)" }}>
      <Icon name="info" />
      <div className="lm-banner__body">
        {dosLineas ? (
          <>
            <span className="lm-banner__title">{titulo}</span>
            {children && <span>{children}</span>}
            {accion && <span className="row" style={{ justifyContent: "flex-end", marginTop: "var(--lm-space-10)" }}>{accion}</span>}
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
