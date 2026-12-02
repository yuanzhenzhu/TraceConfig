"use client";

// (Prueba, 24-11-2026) Paso 1 del asistente, Estructura y unidades: tarjeta simple «Configuración N» con
// Nº de unidades, Estructura, icono de info y Guardar. Sirve para crear la configuración (Asignar estructura) y,
// dentro del asistente, para cambiar las unidades (la estructura ya está confirmada) o consultarlas. No muestra la estructura.

import { useState, type ReactNode } from "react";
import { Button, IconButton, InfoTooltip } from "../ds";
import { DialogVerEstructura } from "./dialog-ver-estructura";
import { useStore } from "@/lib/store";
import type { Estructura } from "@/lib/model";

export function TarjetaConfiguracion({ titulo, unidades, estructuraId, opciones, estructuraFija, soloLectura, minUnidades, aviso, onGuardar, onEstructura, conBorde }: {
  /** (02-12-2026) Sin título: ya no se muestra «Configuración N» */
  titulo?: string;
  unidades?: number | null;
  estructuraId?: string;
  /** Estructuras que se pueden elegir (si la estructura está fija, solo se muestra la suya) */
  opciones: Estructura[];
  estructuraFija?: boolean;
  soloLectura?: boolean;
  /** Al añadir unidades: el nuevo total tiene que ser mayor que las que ya hay */
  minUnidades?: number;
  aviso?: ReactNode;
  onGuardar?: (unidades: number, estructuraId: string) => void;
  /** Al elegir otra estructura (para la etiqueta del título de la página) */
  onEstructura?: (estructuraId: string) => void;
  /** Tarjeta con borde dentro de otra superficie, en lugar de superficie propia */
  conBorde?: boolean;
}) {
  const store = useStore();
  const [texto, setTexto] = useState(unidades ? String(unidades) : "");
  const [estId, setEstId] = useState(estructuraId ?? "");
  const [intentado, setIntentado] = useState(false);
  // (02-12-2026) Con una estructura elegida, el icono de info abre su visualización
  const [ver, setVer] = useState(false);
  const elegida = store.estructura(estId);
  const lista = estructuraFija && elegida ? [elegida] : opciones;
  const hay = lista.length > 0;

  const n = Number(texto);
  const errUnidades = !intentado ? ""
    : !texto.trim() ? "Indica el número de unidades"
    : !Number.isInteger(n) || n < 1 || n > 999 ? "Indica un número entero entre 1 y 999"
    : minUnidades !== undefined && n <= minUnidades ? `Indica un número mayor que las ${minUnidades} unidades actuales` : "";
  const errEstructura = intentado && !estId ? "Elige una estructura" : "";
  const valido = !!texto.trim() && Number.isInteger(n) && n >= 1 && n <= 999 && (minUnidades === undefined || n > minUnidades) && !!estId;

  const guardar = () => { setIntentado(true); if (valido) onGuardar?.(n, estId); };

  return (
    <section className={conBorde ? "stack gap-20" : "lm-surface lm-surface--p24 stack gap-20"}
      style={conBorde ? { padding: "var(--lm-space-15)", border: "1px solid var(--lm-sys-outline-variant)", borderRadius: "var(--lm-corner-30)" } : undefined}>
      {titulo && <h2 className="lm-title-small" style={{ margin: 0 }}>{titulo}</h2>}
      {aviso}
      {/* (24-11-2026) Ya confirmada: los mismos campos, no editables (sin borde de foco ni cursor de escritura)
          pero con el valor bien legible (on-surface al 100%, no al 38% del estado Disabled). */}
      {soloLectura && (
        <div className="row gap-20 wrap" style={{ alignItems: "flex-start" }}>
          <Campo>
            <input id="cfg-unid-ro" className="lm-input" aria-label="Nº de unidades" placeholder="Nº de unidades" value={unidades ?? ""} readOnly aria-readonly="true" tabIndex={-1} style={{ ...ALTO, ...NO_EDITABLE }} />
          </Campo>
          <Campo>
            <input id="cfg-est-ro" className="lm-input" aria-label="Estructura" placeholder="Estructura" value={elegida?.nombre ?? ""} readOnly aria-readonly="true" tabIndex={-1} style={{ ...ALTO, ...NO_EDITABLE }} />
          </Campo>
          {elegida && (
            <span className="row" style={{ height: "var(--lm-space-50)" }}>
              <IconButton icon="info" label={`Ver la estructura ${elegida.nombre}`} onClick={() => setVer(true)} />
            </span>
          )}
        </div>
      )}
      {/* Sin estructuras disponibles solo se muestra el aviso */}
      {hay && !soloLectura && <div className="row gap-20 wrap" style={{ alignItems: "flex-start" }}>
        <Campo error={errUnidades} support={minUnidades !== undefined ? `Ahora tiene ${minUnidades} unidades. Indica el nuevo total` : undefined}>
          <input id="cfg-unid" className="lm-input" inputMode="numeric" value={texto} placeholder="Nº de unidades" aria-label="Nº de unidades" aria-required="true" readOnly={soloLectura}
            aria-invalid={!!errUnidades} style={ALTO} onChange={(e) => setTexto(e.target.value.replace(/[^\d]/g, ""))} />
        </Campo>
        <Campo error={errEstructura}>
          <select id="cfg-est" className="lm-select" value={estId} disabled={!hay || estructuraFija || soloLectura} aria-label="Estructura" aria-required="true"
            aria-invalid={!!errEstructura} style={{ ...ALTO, ...(estId ? {} : { color: "var(--lm-sys-on-surface-variant)" }) }} onChange={(e) => { setEstId(e.target.value); onEstructura?.(e.target.value); }}>
            <option value="">{hay ? "Estructura" : "No hay estructuras disponibles"}</option>
            {lista.map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}
          </select>
        </Campo>
        <span className="row gap-20" style={{ height: "var(--lm-space-50)" }}>
          {elegida
            ? <IconButton icon="info" label={`Ver la estructura ${elegida.nombre}`} onClick={() => setVer(true)} />
            : <InfoTooltip label="Información de la estructura" text="Elige la estructura de esta configuración. Una vez guardada no se podrá cambiar" />}
          {!soloLectura && <Button onClick={guardar}>Guardar</Button>}
        </span>
      </div>}
      {ver && elegida && <DialogVerEstructura estructura={elegida} onClose={() => setVer(false)} />}
    </section>
  );
}

/** (Prueba, 30-11-2026) Campos sin etiqueta encima: el nombre va dentro, como placeholder (matFormField de 40 px del Figma).
 *  La etiqueta queda en aria-label; el error o el texto de ayuda siguen saliendo debajo. */
function Campo({ children, error, support }: { children: React.ReactNode; error?: string; support?: string }) {
  return (
    <div className="lm-field" style={{ width: "calc(var(--lm-space-100) * 4 + var(--lm-space-20))" }}>
      {children}
      {error ? <span className="lm-field__support lm-field__support--error" role="alert">{error}</span>
        : support ? <span className="lm-field__support">{support}</span> : null}
    </div>
  );
}
const ALTO: React.CSSProperties = { height: "var(--lm-space-50)" };

/** Campo no editable pero legible: contenedor como Disabled (on-surface al 12 %), contenido on-surface al 100 %. */
const NO_EDITABLE: React.CSSProperties = {
  color: "var(--lm-sys-on-surface)",
  borderColor: "color-mix(in srgb, var(--lm-sys-on-surface) 12%, transparent)",
  background: "var(--lm-sys-surface-container-low)",
  cursor: "default",
  pointerEvents: "none",
};
