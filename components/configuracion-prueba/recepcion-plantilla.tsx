"use client";

// (Prueba, 24-11-2026) Recepción en unidad: descargar la plantilla de los huecos vacíos y subirla rellena.
// Un archivo con «error» en el nombre simula una plantilla con errores.

import { useEffect, useId, useRef, useState } from "react";
import { Banner, Button, Dialog, Icon, IconButton, Spinner, Tag } from "../ds";
import { PROPS_CATEGORIA, PROPS_HUECO } from "@/lib/model";
import { porcentaje, type HuecoPendiente } from "./recepcion";

const nombreProp = (id: string) => PROPS_CATEGORIA.find((p) => p.id === id)?.nombre ?? PROPS_HUECO.find((p) => p.id === id)?.nombre ?? id;

/** CSV (separador ;) con una fila por hueco vacío: unidad, hueco, nº de serie, km y propiedades. */
export function descargarPlantillaRecepcion(nombre: string, hs: HuecoPendiente[]) {
  const props = [...new Set(hs.flatMap((h) => [...h.propsCategoria, ...h.propsHueco]))];
  const cab = ["Unidad", "Hueco", "Categoría", "Nº de serie", "Km", ...props.map(nombreProp)];
  const csv = "﻿" + [cab, ...hs.map((h) => [h.unidad, h.hueco, h.categoria, "", "", ...props.map(() => "")])]
    .map((f) => f.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(";")).join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url; a.download = `alta-componente-${nombre}.csv`.toLowerCase().replace(/·/g, "").replace(/\s+/g, "-").replace(/-+/g, "-");
  a.click(); URL.revokeObjectURL(url);
}

// (09-12-2026) Figma 1291:39487: dialog-2 de 568 px «Subir plantilla <categoría>» con cerrar, uploader con borde discontinuo
// y botón tonal «Subir archivo», «Formatos admitidos: .xlsx, .csv / Hasta 1 archivo(s)» debajo y Cancelar + Subir.
// Sin el texto «N huecos vacíos…». El caso de errores sigue igual.
export function DialogSubirRecepcion({ categoria, onClose, onCargada }: { categoria: string; onClose: () => void; onCargada: () => void }) {
  const [archivo, setArchivo] = useState<File | null>(null);
  const [estado, setEstado] = useState<"nada" | "validando" | "errores">("nada");
  const input = useRef<HTMLInputElement>(null);
  const subir = () => {
    setEstado("validando");
    setTimeout(() => { if (archivo!.name.toLowerCase().includes("error")) setEstado("errores"); else onCargada(); }, 1200);
  };
  const titleId = useId();
  const validando = estado === "validando";
  const cerrar = validando ? () => {} : onClose;
  useEffect(() => {
    if (estado === "errores") return; // el Dialog de errores ya cierra con Escape
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") cerrar(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });
  if (estado !== "errores") {
    return (
      <div className="lm-scrim" onMouseDown={(e) => { if (e.target === e.currentTarget) cerrar(); }}>
        <div className="lm-dialog" role="dialog" aria-modal="true" aria-labelledby={titleId}
          style={{ background: "var(--lm-sys-surface)", width: "var(--lm-dialog-width-s)", maxWidth: "calc(100vw - var(--lm-space-40))" }}>
          <div className="lm-dialog__head">
            <div className="row gap-10">
              <h2 id={titleId} className="lm-headline-small grow" style={{ margin: 0 }}>Subir plantilla {categoria}</h2>
              <IconButton icon="close" label="Cerrar" disabled={validando} onClick={onClose} />
            </div>
          </div>
          <div className="lm-dialog__body">
            {validando ? (
              <div className="lm-center" style={{ padding: "var(--lm-space-30)" }}><Spinner label="Validando plantilla" /><span>Validando {archivo?.name}</span></div>
            ) : (
              <div className="stack">
                <div className="stack gap-15" style={{ alignItems: "center", padding: "var(--lm-space-20)", border: "1px dashed var(--lm-sys-outline)", borderRadius: "var(--lm-corner-30)" }}
                  onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); if (e.dataTransfer.files[0]) setArchivo(e.dataTransfer.files[0]); }}>
                  {archivo ? (
                    <span className="row gap-10"><Icon name="attach_file" /><strong>{archivo.name}</strong><IconButton compact icon="close" label="Quitar archivo" onClick={() => setArchivo(null)} /></span>
                  ) : (
                    <Button variant="tonal" small icon="file_upload" onClick={() => input.current?.click()}>Subir archivo</Button>
                  )}
                  <input ref={input} type="file" accept=".xlsx,.csv" hidden onChange={(e) => setArchivo(e.target.files?.[0] ?? null)} />
                </div>
                <span className="lm-body-small muted" style={{ paddingTop: "var(--lm-space-5)" }}>Formatos admitidos: .xlsx, .csv / Hasta 1 archivo(s)</span>
              </div>
            )}
          </div>
          <div className="lm-dialog__foot">
            <Button variant="outlined" disabled={validando} onClick={onClose}>Cancelar</Button>
            <Button disabled={!archivo || validando} onClick={subir}>Subir</Button>
          </div>
        </div>
      </div>
    );
  }
  return (
    <Dialog large title={`Subir plantilla ${categoria}`} onClose={onClose}
      footer={<>
        <Button variant="outlined" onClick={onClose}>Cancelar</Button>
        <Button icon="file_upload" onClick={() => { setArchivo(null); setEstado("nada"); }}>Subir otra</Button>
      </>}>
      {(
        <div className="stack gap-15">
          <Banner type="error" title="La plantilla tiene errores">No se ha recibido ningún hueco. Corrige las filas indicadas y súbela de nuevo.</Banner>
          <table className="lm-table">
            <thead><tr><th>Fila</th><th>Columna</th><th>Error</th></tr></thead>
            <tbody>
              <tr><td>4</td><td>Km</td><td>Los km son obligatorios</td></tr>
              <tr><td>9</td><td>Nº de serie</td><td>Ya existe un activo con este nº de serie</td></tr>
            </tbody>
          </table>
        </div>
      )}
    </Dialog>
  );
}

/** % de rellenado: verde al 100 %, amarillo si falta algo */
export function Rellenado({ total, vacios }: { total: number; vacios: number }) {
  const p = porcentaje(total, vacios);
  return <Tag tone={p === 100 ? "success" : "attention"}>{p} %</Tag>;
}
