"use client";

// (Prueba) Pie «PROTOTIPO · Ver estado» para ver una pantalla con datos, cargando, vacía o con error.
// (30-11-2026) Sacado de Configuración de flotas para usarlo también en Estructuras.

import { useEffect, useState } from "react";
import { Button } from "../ds";

export type Demo = "normal" | "vacio" | "error" | "cargando";

/** Estado de demo, que también se puede fijar con ?demo=vacio|error|cargando en la URL. */
export function useDemo() {
  const [demo, setDemo] = useState<Demo>("normal");
  useEffect(() => {
    const d = new URLSearchParams(window.location.search).get("demo") as Demo | null;
    if (d) setDemo(d);
  }, []);
  return [demo, setDemo] as const;
}

export function PieDemo({ demo, setDemo, onReset }: { demo: Demo; setDemo: (d: Demo) => void; onReset: () => void }) {
  return (
    <footer className="row gap-10 wrap" style={{ marginTop: "var(--lm-space-40)", color: "var(--lm-sys-on-surface-variant)" }}>
      <span className="lm-label-medium">PROTOTIPO · Ver estado:</span>
      {(["normal", "cargando", "vacio", "error"] as Demo[]).map((d) => (
        <button key={d} className="lm-chip" aria-pressed={demo === d} onClick={() => setDemo(d)}>
          {{ normal: "Con datos", cargando: "Cargando", vacio: "Vacío", error: "Error" }[d]}
        </button>
      ))}
      <span className="grow" />
      <Button variant="text" icon="restart_alt" onClick={onReset}>Restablecer datos de ejemplo</Button>
    </footer>
  );
}
