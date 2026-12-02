"use client";

// (Prueba, 02-12-2026) Registros › Recepción en almacén: sección en proceso de discovery.
// La primera prueba (elegir almacén, componente y nº; plantillas del componente y sus hijos; árbol de lo que se recibe)
// no convenció y se ha retirado; queda en el historial de Git (commit d228825).

import { Vacio } from "@/components/configuracion-prueba/vacio";

export default function RecepcionAlmacenPage() {
  return (
    <main className="lm-page">
      <div className="lm-header">
        <div className="lm-header__titles">
          <h1 className="lm-headline-small" style={{ margin: 0 }}>Recepción en almacén</h1>
        </div>
      </div>
      <section className="lm-surface lm-surface--p24">
        <Vacio title="En proceso de discovery" text="Esta sección se está definiendo. Pronto podrás dar de alta componentes en un almacén con su nº de serie" />
      </section>
    </main>
  );
}
