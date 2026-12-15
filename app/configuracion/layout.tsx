"use client";

// (02-12-2026) Configuración (icono de rueda): copia de la Prueba de Configuración (app/configuracion-prueba, icono de timbre)
// sin ningún dato de configuración (StoreProvider variante «limpia») y sin estados de prototipo, salvo los del paso Plantillas.
// Sustituye a la Configuración anterior (en el historial de Git). Navlist lateral con sus apartados.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ds";
import { StoreProvider } from "@/lib/store";
import { ModoProvider } from "@/components/configuracion-prueba/modo";

// (Prueba, 27-11-2026) Menú lateral según el diseño del usuario.
// (30-11-2026) Ajustado al Figma «Main Trace» (nodo 1123:6910):
// - «Configuración de flotas» con sus apartados debajo, sin icono y con sangría de 48 px:
//   Estructuras, Drivers, Propiedades de categoría y Propiedades de hueco (Nº de serie pasa a apartado principal el 15-12-2026).
// - Líneas, Almacenes y Recepción en unidad, con icono y seguidos (sin separación).
// - Elementos de 44 px, texto body/large, sin hueco entre ellos; 24 px entre el título y la lista.
// Iconos: el Figma usa polyline, garage y compare_arrows, que no están en la lista del sistema (§7):
// se usan los más cercanos de la lista: share, domain y swap_vert.
// (03-12-2026) Figma 1266:67133: «Configuraciones de flota»; menú de 364 px con fondo surface-bright y sin borde,
// 40 px arriba, 32 px a los lados y 24 px abajo, y 24 px entre el título y la lista (solo en Configuración: .lm-sidenav es común).
// El contenido va sobre surface-container, como en el Figma, para que se distinga del menú.
type Apartado = { href: string; label: string; icon?: string; sub?: boolean; activo: (p: string) => boolean };
const empieza = (r: string) => (p: string) => p.startsWith(`/configuracion/${r}`);
// (15-12-2026) Figma 1468:63267: Nº de serie es apartado principal, con el icono pin (caja con 123)
const APARTADOS: Apartado[] = [
  { href: "/configuracion", label: "Configuraciones de flota", icon: "train", activo: (p) => p === "/configuracion" || /^\/configuracion\/(cfg|asignar)/.test(p) },
  { href: "/configuracion/estructuras", label: "Estructuras", sub: true, activo: empieza("estructuras") },
  { href: "/configuracion/drivers", label: "Drivers", sub: true, activo: empieza("drivers") },
  { href: "/configuracion/propiedades-categoria", label: "Propiedades de categoría", sub: true, activo: empieza("propiedades-categoria") },
  { href: "/configuracion/propiedades-hueco", label: "Propiedades de hueco", sub: true, activo: empieza("propiedades-hueco") },
  { href: "/configuracion/cambio-numero-serie", label: "Nº de serie", icon: "pin", activo: empieza("cambio-numero-serie") },
  { href: "/configuracion/asignacion-linea", label: "Líneas", icon: "share", activo: empieza("asignacion-linea") },
  { href: "/configuracion/almacenes", label: "Almacenes", icon: "domain", activo: empieza("almacenes") },
  { href: "/configuracion/recepcion-unidad", label: "Alta componente en unidad", icon: "swap_vert", activo: empieza("recepcion-unidad") },
];

// Medidas del Figma con tokens: 44 px de alto (40 + 4), 16 px a los lados y 48 px de sangría en los apartados
const ITEM: React.CSSProperties = {
  height: "calc(var(--lm-space-50) + var(--lm-space-5))", gap: "var(--lm-space-10)",
  color: "var(--lm-sys-on-secondary-container)", fontWeight: 400,
};

const SIDENAV: React.CSSProperties = {
  background: "var(--lm-sys-surface-bright)", borderRight: "none",
  padding: "var(--lm-space-50) var(--lm-space-40) var(--lm-space-30)", gap: "var(--lm-space-30)",
};

export default function ConfiguracionLayout({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  return (
    <div className="lm-shell" style={{ gridTemplateColumns: "364px 1fr" }}>
      <aside className="lm-sidenav" aria-label="Apartados de Configuración" style={SIDENAV}>
        <span className="lm-title-large">Configuración</span>
        <nav className="stack">
          {APARTADOS.map((a) => {
            const on = a.activo(path);
            return (
              <Link key={a.href} href={a.href} className="lm-navlist-item lm-body-large" aria-current={on ? "page" : undefined}
                style={a.sub ? { ...ITEM, paddingLeft: "var(--lm-space-55)" } : ITEM}>
                {a.icon && <Icon name={a.icon} filled={on} />}
                {a.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      {/* (30-11-2026) La prueba tiene su propia copia de los datos (Tranvía Norte en 1/3 y Cercanías Sur en 2/3) */}
      <div className="lm-shell__body" style={{ background: "var(--lm-sys-surface-container)" }}><StoreProvider variante="limpia"><ModoProvider base="/configuracion" demos={false}>{children}</ModoProvider></StoreProvider></div>
    </div>
  );
}
