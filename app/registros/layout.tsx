"use client";

// (02-12-2026) Registros con menú lateral, como Configuración (prueba). De momento un solo apartado:
// Valores de propiedades de categoría, que antes era un botón en Configuración › Propiedades de categoría.
// Usa los mismos datos que la prueba de Configuración (StoreProvider variante="prueba"), porque las propiedades
// de cada categoría se definen allí.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { StoreProvider } from "@/lib/store";

const APARTADOS = [
  { href: "/registros/valores-propiedades-categoria", label: "Valores de propiedades de categoría" },
  // (02-12-2026) Dar de alta componentes en un almacén con su nº de serie
  { href: "/registros/recepcion-almacen", label: "Recepción en almacén" },
];

// Mismas medidas que el menú de Configuración (prueba): 44 px de alto y texto body/large
const ITEM: React.CSSProperties = {
  height: "calc(var(--lm-space-50) + var(--lm-space-5))", gap: "var(--lm-space-10)",
  color: "var(--lm-sys-on-secondary-container)", fontWeight: 400,
};

export default function RegistrosLayout({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  return (
    <div className="lm-shell">
      <aside className="lm-sidenav" aria-label="Apartados de Registros">
        <span className="lm-title-large" style={{ padding: "0 var(--lm-space-20)" }}>Registros</span>
        <nav className="stack" style={{ marginTop: "var(--lm-space-10)" }}>
          {APARTADOS.map((a) => {
            const on = path.startsWith(a.href);
            return (
              <Link key={a.href} href={a.href} className="lm-navlist-item lm-body-large" aria-current={on ? "page" : undefined} style={ITEM}>
                {a.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <div className="lm-shell__body"><StoreProvider variante="prueba">{children}</StoreProvider></div>
    </div>
  );
}
