"use client";

// (Prueba, 30-11-2026) Estado vacío solo con texto: el empty-state del sistema sin icono y sin botón.
// Se usa en los estados vacíos de la prueba («Todavía no hay…», «No hay huecos vacíos»…).
// «No hay resultados» y «No se ha encontrado…» siguen con el EmptyState del sistema.

import type { ReactNode } from "react";

export function Vacio({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="lm-empty">
      <span className="lm-title-medium">{title}</span>
      {text && <span className="lm-empty__text">{text}</span>}
      {action}
    </div>
  );
}
