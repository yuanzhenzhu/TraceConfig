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

// (02-12-2026) Sin los chips «PROTOTIPO · Ver estado» (Con datos, Cargando, Vacío, Error): solo queda Restablecer datos.
// Los estados se siguen pudiendo ver con ?demo=vacio|error|cargando en la URL.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function PieDemo({ demo, setDemo, onReset }: { demo: Demo; setDemo: (d: Demo) => void; onReset: () => void }) {
  return (
    <footer className="row gap-10 wrap" style={{ marginTop: "var(--lm-space-40)", color: "var(--lm-sys-on-surface-variant)" }}>
      <span className="grow" />
      <Button variant="text" icon="restart_alt" onClick={onReset}>Restablecer datos de ejemplo</Button>
    </footer>
  );
}
