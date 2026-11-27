"use client";

// Prueba de Configuración (copia para probar alternativas, se entra por el icono de timbre): navlist lateral con sus apartados.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ds";

// (Prueba, 27-11-2026) Menú lateral según el diseño del usuario:
// - «Configuración de flota» (antes Flotas) con sus apartados debajo, sin icono y alineados con el texto:
//   Estructuras, Drivers, Propiedades de categoría, Propiedades de hueco y Nº de serie (antes Cambio de número de serie).
// - Líneas y Almacén (antes Almacenes), con icono.
// - Separada abajo, «Recepción en unidad» con el icono de añadir.
type Apartado = { href: string; label: string; icon?: string; sub?: boolean; separado?: boolean; activo: (p: string) => boolean };
const empieza = (r: string) => (p: string) => p.startsWith(`/configuracion-prueba/${r}`);
const APARTADOS: Apartado[] = [
  { href: "/configuracion-prueba", label: "Configuración de flota", icon: "train", activo: (p) => p === "/configuracion-prueba" || /^\/configuracion-prueba\/(cfg|asignar)/.test(p) },
  { href: "/configuracion-prueba/estructuras", label: "Estructuras", sub: true, activo: empieza("estructuras") },
  { href: "/configuracion-prueba/drivers", label: "Drivers", sub: true, activo: empieza("drivers") },
  { href: "/configuracion-prueba/propiedades-categoria", label: "Propiedades de categoría", sub: true, activo: empieza("propiedades-categoria") },
  { href: "/configuracion-prueba/propiedades-hueco", label: "Propiedades de hueco", sub: true, activo: empieza("propiedades-hueco") },
  { href: "/configuracion-prueba/cambio-numero-serie", label: "Nº de serie", sub: true, activo: empieza("cambio-numero-serie") },
  { href: "/configuracion-prueba/asignacion-linea", label: "Líneas", icon: "share", activo: empieza("asignacion-linea") },
  { href: "/configuracion-prueba/almacenes", label: "Almacén", icon: "domain", activo: empieza("almacenes") },
  { href: "/configuracion-prueba/recepcion-unidad", label: "Recepción en unidad", icon: "add", separado: true, activo: empieza("recepcion-unidad") },
];

export default function ConfiguracionLayout({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  return (
    <div className="lm-shell">
      <aside className="lm-sidenav" aria-label="Apartados de Configuración">
        <span className="lm-title-large" style={{ padding: "0 var(--lm-space-20)" }}>Configuración</span>
        <nav className="stack gap-5">
          {APARTADOS.map((a) => {
            const on = a.activo(path);
            return (
              <Link key={a.href} href={a.href} className="lm-navlist-item" aria-current={on ? "page" : undefined}
                style={a.separado ? { marginTop: "var(--lm-space-30)" } : undefined}>
                {a.icon ? <Icon name={a.icon} filled={on} /> : <span aria-hidden style={{ width: "var(--lm-space-30)", flex: "none" }} />}
                {a.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <div className="lm-shell__body">{children}</div>
    </div>
  );
}
