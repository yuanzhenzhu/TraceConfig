"use client";

// (Prueba, 30-11-2026) matMenu con un nivel de submenú (p. ej. «Añadir» › Unidad / Configuración).
// Mismo aspecto que el Menu del sistema (clases lm-menu); el submenú se abre a la izquierda, porque el menú
// está en la última columna de la tabla. Se abre al pasar el ratón, al hacer clic o con la flecha derecha/izquierda.

import { useEffect, useRef, useState } from "react";
import { Icon, IconButton } from "../ds";

type Accion = { label: string; icon?: string; onSelect: () => void; danger?: boolean; disabled?: boolean };
export type ItemSub = Accion | { label: string; icon: string; sub: Accion[] } | "divider";

export function MenuSubmenu({ items, label }: { items: ItemSub[]; label: string }) {
  const [open, setOpen] = useState(false);
  const [sub, setSub] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) { setSub(null); return; }
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { if (sub) setSub(null); else setOpen(false); } };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", onKey); };
  }, [open, sub]);

  const elegir = (a: Accion) => { setOpen(false); a.onSelect(); };

  return (
    <div className="lm-menu-wrap" ref={ref}>
      <IconButton icon="more_vert" label={label} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)} />
      {open && (
        <div className="lm-menu" role="menu">
          {items.map((it, i) => {
            if (it === "divider") return <hr key={i} />;
            if ("sub" in it) {
              const abierto = sub === it.label;
              return (
                <div key={it.label} style={{ position: "relative", display: "flex", flexDirection: "column" }}
                  onMouseEnter={() => setSub(it.label)} onMouseLeave={() => setSub(null)}>
                  <button role="menuitem" aria-haspopup="menu" aria-expanded={abierto}
                    onClick={() => setSub(abierto ? null : it.label)}
                    onKeyDown={(e) => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); setSub(it.label); } }}>
                    <Icon name={it.icon} /><span className="grow">{it.label}</span><Icon name="chevron_right" />
                  </button>
                  {abierto && (
                    <div className="lm-menu" role="menu" aria-label={it.label} style={{ right: "100%", top: 0 }}>
                      {it.sub.map((s) => (
                        <button key={s.label} role="menuitem" className={s.danger ? "is-danger" : ""} disabled={s.disabled} onClick={() => elegir(s)}>
                          {s.icon && <Icon name={s.icon} />}{s.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            }
            return (
              <button key={it.label} role="menuitem" className={it.danger ? "is-danger" : ""} disabled={it.disabled}
                onMouseEnter={() => setSub(null)} onClick={() => elegir(it)}>
                {it.icon && <Icon name={it.icon} />}{it.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
