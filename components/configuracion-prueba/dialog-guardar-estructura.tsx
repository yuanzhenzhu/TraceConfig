"use client";

// (Prueba, 30-11-2026) «¿Guardar cambios en la estructura?», según el Figma Main Trace 1268:82300 (dialog-2 de 864 px):
// texto sobre la Recepción en unidad, tabla Unidades afectadas | Flota y tres botones:
// Cancelar (text), Guardar (outlined) y Guardar e ir a Recepción (filled).
// (03-12-2026) «Recepción en unidad» pasa a llamarse «Alta componente en unidad» (Figma 1268:82300): cambia el texto y el botón.
// Si solo se han eliminado componentes, no hay nada que recepcionar: cambia el texto y no sale «Guardar e ir a Recepción».

import { useEffect, useId, useRef } from "react";
import { Button, IconButton } from "../ds";

export function DialogGuardarEstructura({ filas, hayAnadidos, onGuardar, onGuardarYRecepcion, onClose }: {
  filas: { flota: string; unidades: number }[];
  hayAnadidos: boolean;
  onGuardar: () => void;
  onGuardarYRecepcion: () => void;
  onClose: () => void;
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
      <div ref={ref} tabIndex={-1} className="lm-dialog lm-dialog--l" role="dialog" aria-modal="true" aria-labelledby={titleId}
        style={{ background: "var(--lm-sys-surface)", outline: "none" }}>
        <div className="lm-dialog__head">
          <div className="row gap-10">
            <h2 id={titleId} className="lm-headline-small grow" style={{ margin: 0 }}>¿Guardar cambios en la estructura?</h2>
            <IconButton icon="close" label="Cerrar" onClick={onClose} />
          </div>
        </div>
        <div className="lm-dialog__body">
          <p className="lm-body-large" style={{ margin: 0 }}>
            {hayAnadidos
              ? <>Los componentes añadidos quedarán pendientes de dar de alta. Es necesario completar la configuración en: <strong>Configuración &gt; Alta componente en unidad</strong></>
              : "Los cambios se aplicarán a todas las unidades de las flotas que usan la estructura"}
          </p>
          <table className="lm-table">
            <thead><tr><th>Unidades afectadas</th><th>Flota</th></tr></thead>
            <tbody>
              {filas.map((f) => <tr key={f.flota}><td>{f.unidades}</td><td>{f.flota}</td></tr>)}
            </tbody>
          </table>
        </div>
        <div className="lm-dialog__foot">
          <Button variant="text" onClick={onClose}>Cancelar</Button>
          {hayAnadidos ? (
            <>
              <Button variant="outlined" onClick={onGuardar}>Guardar</Button>
              <Button onClick={onGuardarYRecepcion}>Guardar e ir a Alta componente</Button>
            </>
          ) : <Button onClick={onGuardar}>Guardar</Button>}
        </div>
      </div>
    </div>
  );
}
