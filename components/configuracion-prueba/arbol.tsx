"use client";

// Vista y editor de estructuras (HU-05, HU-07, HU-08, HU-09).

import { useEffect, useMemo, useState, type DragEvent, type ReactNode } from "react";
import { AvisoFlotante } from "./aviso-flotante";
import { Banner, Button, Icon, IconButton, Menu, SearchInput, Tag, useSnackbar } from "../ds";
import {
  CATEGORIAS, buscar, clonar, contarHuecos, insertarHijo, nodo, nombreSiguiente, quitar, recorrer,
  type Nodo,
} from "@/lib/model";

// (Prueba, 18-11-2026) Sin iconos de categoría en árboles, tablas y botones.

/* ---------- Fila de árbol genérica ---------- */
export function ArbolFilas({
  raiz, render, abiertosIni = 2, filtro, abrir,
}: {
  raiz: Nodo;
  render: (n: Nodo, nivel: number) => ReactNode; // contenido a la derecha del nombre
  abiertosIni?: number;
  filtro?: (n: Nodo) => boolean;
  /** (21-12-2026) Elemento que hay que desplegar (al añadir, pegar o mover algo dentro). n cambia en cada uso */
  abrir?: { id: string; n: number };
}) {
  const [cerrados, setCerrados] = useState<Record<string, boolean>>(() => {
    const c: Record<string, boolean> = {};
    recorrer(raiz, (n, nivel) => { if (nivel >= abiertosIni && n.hijos.length) c[n.id] = true; });
    return c;
  });
  useEffect(() => {
    if (abrir) setCerrados((c) => (c[abrir.id] ? { ...c, [abrir.id]: false } : c));
  }, [abrir]);
  const filas: { n: Nodo; nivel: number }[] = [];
  const ir = (n: Nodo, nivel: number) => {
    if (!filtro || filtro(n)) filas.push({ n, nivel });
    if (!cerrados[n.id]) n.hijos.forEach((h) => ir(h, nivel + 1));
  };
  ir(raiz, 1);
  return (
    <div role="tree" className="stack">
      {filas.map(({ n, nivel }) => (
        <div key={n.id} role="treeitem" aria-level={nivel} aria-expanded={n.hijos.length ? !cerrados[n.id] : undefined}
          className="row gap-10" style={{ minHeight: "var(--lm-space-50)", paddingLeft: `calc(${nivel - 1} * var(--lm-space-30))`, borderBottom: "1px solid var(--lm-sys-outline-variant)" }}>
          {n.hijos.length ? (
            <IconButton compact icon={cerrados[n.id] ? "chevron_right" : "expand_more"} label={`${cerrados[n.id] ? "Desplegar" : "Plegar"} ${n.nombre}`}
              onClick={() => setCerrados((c) => ({ ...c, [n.id]: !c[n.id] }))} />
          ) : <span style={{ width: "var(--lm-space-40)" }} />}
          {render(n, nivel)}
        </div>
      ))}
    </div>
  );
}

/** (02-12-2026) sinLeyendas: sin «N huecos dentro» (visualización desde el icono de info del paso 1) */
export function Etiqueta({ n, sinLeyendas }: { n: Nodo; sinLeyendas?: boolean }) {
  return (
    <span className="row gap-10 grow">
      <span className={n.hijos.length ? "lm-body-medium-emphasized" : ""} style={{ fontWeight: n.hijos.length ? 500 : 400 }}>{n.nombre}</span>
      {n.nombre !== n.categoria && !n.nombre.startsWith(n.categoria + " ") && <Tag tone="neutral">{n.categoria}</Tag>}
      {!sinLeyendas && n.hijos.length > 0 && <span className="lm-body-small muted">{contarHuecos(n) - 1} {contarHuecos(n) - 1 === 1 ? "hueco" : "huecos"} dentro</span>}
    </span>
  );
}

/* ---------- Vista de solo lectura ---------- */
export function ArbolVista({ raiz, sinLeyendas }: { raiz: Nodo; sinLeyendas?: boolean }) {
  return <ArbolFilas raiz={raiz} render={(n) => <Etiqueta n={n} sinLeyendas={sinLeyendas} />} />;
}

/* ---------- Editor ---------- */
/** Ancho de las cajas de inicio (240 px) */
const CAJA = "calc(var(--lm-space-100) * 2.5)";

export function EditorEstructura({
  raiz, onChange, soloExtremos, onUsarExistente, sinAviso,
}: { raiz: Nodo; onChange: (r: Nodo) => void; soloExtremos?: boolean; onUsarExistente?: () => void; sinAviso?: boolean }) {
  const snack = useSnackbar();
  const [sel, setSel] = useState<string>(raiz.id);
  // (21-12-2026) Al añadir, pegar o mover algo dentro de un elemento, ese elemento se despliega para que se vea
  const [abrir, setAbrir] = useState<{ id: string; n: number }>();
  const desplegar = (id: string) => setAbrir((a) => ({ id, n: (a?.n ?? 0) + 1 }));
  const [busca, setBusca] = useState("");
  const [portapapeles, setPortapapeles] = useState<Nodo | null>(null);
  const [sobre, setSobre] = useState<string | null>(null);
  // (Prueba, 30-11-2026) Estructura en uso: al intentar mover o eliminar un nivel intermedio sale el aviso flotante (Figma 1268:81626)
  const [avisoExtremos, setAvisoExtremos] = useState(false);
  // (Prueba, 30-11-2026) Al pulsar «Desde cero» se pasa al árbol con Tren como primer nivel, vacío
  const [desdeCero, setDesdeCero] = useState(false);
  const seleccionado = buscar(raiz, sel) ?? raiz;
  const categorias = useMemo(() => CATEGORIAS.filter((c) => c !== "Tren" && c.toLowerCase().includes(busca.toLowerCase())), [busca]);

  const anadir = (padreId: string, categoria: string) => {
    const padre = buscar(raiz, padreId);
    if (!padre) return;
    const nuevo = nodo(categoria, nombreSiguiente(padre, categoria));
    onChange(insertarHijo(raiz, padreId, nuevo));
    desplegar(padreId);
    snack(`${nuevo.nombre} añadido en ${padre.nombre}`);
  };
  const pegar = (padreId: string) => {
    if (!portapapeles) return;
    const padre = buscar(raiz, padreId)!;
    const copia = clonar(portapapeles);
    copia.nombre = nombreSiguiente(padre, copia.categoria);
    onChange(insertarHijo(raiz, padreId, copia));
    desplegar(padreId);
    snack(`${copia.nombre} pegado en ${padre.nombre}`);
  };
  const eliminar = (n: Nodo) => {
    if (soloExtremos && n.hijos.length) { setAvisoExtremos(true); return; }
    onChange(quitar(raiz, n.id));
    if (sel === n.id) setSel(raiz.id);
    snack(`${n.nombre} eliminado`);
  };
  const mover = (id: string, destino: string) => {
    if (id === destino) return;
    const n = buscar(raiz, id);
    if (!n || buscar(n, destino)) { snack("No se puede mover un elemento dentro de sí mismo"); return; }
    const destinoN = buscar(quitar(raiz, id), destino)!;
    const movido = { ...n, nombre: nombreSiguiente(destinoN, n.categoria) };
    onChange(insertarHijo(quitar(raiz, id), destino, movido));
    desplegar(destino);
  };

  const onDrop = (e: DragEvent, destino: string) => {
    e.preventDefault(); setSobre(null);
    const cat = e.dataTransfer.getData("lm/categoria");
    const id = e.dataTransfer.getData("lm/nodo");
    if (cat) anadir(destino, cat);
    else if (id && soloExtremos) setAvisoExtremos(true);
    else if (id) mover(id, destino);
  };

  return (
    <div className="stack gap-15">
      {/* (Prueba, 30-11-2026) Con sinAviso (Modificar estructura) no se pinta el aviso: la página muestra un solo panel de info */}
      {sinAviso ? null : soloExtremos ? (
        <Banner type="attention" title="Solo se puede modificar por los extremos">
          La estructura ya está en uso. Puedes añadir elementos nuevos y eliminar extremos, pero no mover ni eliminar niveles intermedios.
        </Banner>
      ) : onUsarExistente ? null : (
        <Banner type="info">
          Arrastra categorías al árbol o selecciona un elemento y pulsa una categoría. Cuando guardes las unidades, la estructura solo podrá modificarse por los extremos.
        </Banner>
      )}
      {avisoExtremos && (
        <AvisoFlotante titulo="Solo se puede modificar por los extremos" onClose={() => setAvisoExtremos(false)}
          texto="Puedes añadir elementos nuevos y eliminar extremos, pero no mover ni eliminar niveles intermedios" />
      )}
      <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", gap: "var(--lm-space-20)", alignItems: "start" }}>
        <aside className="lm-card stack gap-10" aria-label="Lista de categorías">
          {/* (02-12-2026) Sin leyendas, como en el Figma 1129:10614: sin título «Categorías» ni «Se añadirán dentro de» */}
          <SearchInput label="Buscar componente" placeholder="Buscar componente" value={busca} onChange={setBusca} />
          <div className="stack" style={{ maxHeight: 420, overflow: "auto" }}>
            {categorias.map((c) => (
              <button key={c} draggable onDragStart={(e) => e.dataTransfer.setData("lm/categoria", c)}
                onClick={() => anadir(seleccionado.id, c)}
                className="lm-palette-item row gap-10"
                title={`Añadir ${c} en ${seleccionado.nombre}`}>
                <span className="grow">{c}</span>
                <Icon name="add" size="m" />
              </button>
            ))}
            {categorias.length === 0 && <span className="lm-body-small muted">No hay categorías con ese nombre</span>}
          </div>
        </aside>

        {/* (Prueba, 30-11-2026) Estructura nueva y vacía: zona de inicio del Figma Main Trace 1129:10658.
            Zona discontinua donde se suelta el primer componente, con dos tarjetas: «Desde cero» y «Partir desde una estructura». */}
        {raiz.hijos.length === 0 && onUsarExistente && !desdeCero ? (
          <section aria-label="Árbol de la estructura"
            onDragOver={(e) => { e.preventDefault(); setSobre(raiz.id); }}
            onDragLeave={() => setSobre(null)}
            onDrop={(e) => onDrop(e, raiz.id)}
            className="row"
            style={{
              justifyContent: "center", alignItems: "center", flexWrap: "wrap", minHeight: "calc(var(--lm-space-100) * 4)",
              padding: "var(--lm-space-20)", borderRadius: "var(--lm-corner-30)",
              border: `1px dashed ${sobre === raiz.id ? "var(--lm-sys-primary)" : "var(--lm-sys-outline-variant)"}`,
              background: sobre === raiz.id ? "var(--lm-sys-secondary-container)" : undefined,
            }}>
            {/* (02-12-2026) Cajas según el Figma 1352:35459: 240 px, 16 px de gap, misma altura (stretch), padding 16,
                título title/small y texto body/small en on-surface-variant. Desde cero también se puede pulsar (árbol con Tren) */}
            <div className="row gap-20" style={{ alignItems: "stretch" }}>
              <button type="button" onClick={() => { setDesdeCero(true); setSel(raiz.id); }} aria-label="Empezar desde cero"
                className="stack gap-10" style={{ width: CAJA, padding: "var(--lm-space-20)", borderRadius: "var(--lm-corner-30)", border: "1px dashed var(--lm-sys-outline-variant)", color: "var(--lm-sys-on-surface-variant)", background: "var(--lm-sys-surface)", textAlign: "left", justifyContent: "flex-start", cursor: "pointer", font: "inherit" }}>
                <span className="lm-title-small">Desde cero</span>
                <span className="lm-body-small">Arrastra un componente de la lista y suéltalo <span style={{ fontWeight: 500 }}>aquí</span>. Será el primer componente del árbol.</span>
              </button>
              <div className="stack gap-20" style={{ width: CAJA, padding: "var(--lm-space-20)", borderRadius: "var(--lm-corner-30)", background: "var(--lm-sys-surface-container-low)", color: "var(--lm-sys-on-surface-variant)", alignItems: "flex-start" }}>
                <div className="stack gap-10">
                  <span className="lm-title-small">Partir desde una estructura</span>
                  <span className="lm-body-small">Copia una estructura existente como base. La original no se modifica</span>
                </div>
                <Button variant="text" small onClick={onUsarExistente}>Usar estructura existente</Button>
              </div>
            </div>
          </section>
        ) : (
        <section className="lm-card" aria-label="Árbol de la estructura">
          <div className="row gap-10" style={{ marginBottom: "var(--lm-space-10)" }}>
            <span className="lm-title-small grow">Estructura · {contarHuecos(raiz)} {contarHuecos(raiz) === 1 ? "hueco" : "huecos"}</span>
            {portapapeles && <Tag tone="info" icon="content_copy">Copiado: {portapapeles.nombre}</Tag>}
          </div>
          <ArbolFilas raiz={raiz} abiertosIni={3} abrir={abrir} render={(n) => {
            const esRaiz = n.id === raiz.id;
            const activo = sel === n.id;
            return (
              <div
                className="row gap-10 grow"
                draggable={!esRaiz}
                onDragStart={(e) => e.dataTransfer.setData("lm/nodo", n.id)}
                onDragOver={(e) => { e.preventDefault(); setSobre(n.id); }}
                onDragLeave={() => setSobre((s) => (s === n.id ? null : s))}
                onDrop={(e) => onDrop(e, n.id)}
                onClick={() => setSel(n.id)}
                style={{
                  cursor: "pointer", borderRadius: "var(--lm-corner-20)", padding: "0 var(--lm-space-10)", minHeight: "var(--lm-space-50)",
                  background: sobre === n.id ? "var(--lm-sys-secondary-container)" : activo ? "color-mix(in srgb, var(--lm-sys-primary) 10%, transparent)" : undefined,
                  outline: sobre === n.id ? "2px dashed var(--lm-sys-primary)" : undefined,
                }}
                aria-selected={activo}
              >
                {/* (03-12-2026) Sin «N huecos dentro» al crear o modificar la estructura */}
                <Etiqueta n={n} sinLeyendas />
                <Menu label={`Acciones de ${n.nombre}`} items={[
                  { label: "Copiar", icon: "content_copy", onSelect: () => { setPortapapeles(n); snack(`${n.nombre} copiado`); }, disabled: esRaiz },
                  { label: portapapeles ? `Pegar ${portapapeles.nombre} dentro` : "Pegar dentro", icon: "add", onSelect: () => pegar(n.id), disabled: !portapapeles },
                  "divider",
                  { label: "Eliminar", icon: "delete", danger: true, onSelect: () => eliminar(n), disabled: esRaiz },
                ]} />
              </div>
            );
          }} />
          {raiz.hijos.length === 0 && (
            <div className="lm-center" style={{ padding: "var(--lm-space-50)" }}>
              <span>Arrastra aquí la primera categoría, por ejemplo <strong>Coche</strong></span>
            </div>
          )}
        </section>
        )}
      </div>
    </div>
  );
}

export function ResumenArbol({ raiz, max }: { raiz: Nodo; max?: number }) {
  const c: Record<string, number> = {};
  recorrer(raiz, (n) => { c[n.categoria] = (c[n.categoria] ?? 0) + 1; });
  const todas = Object.entries(c).filter(([k]) => k !== raiz.categoria);
  const vis = max ? todas.slice(0, max) : todas;
  return (
    <span className="row gap-5 wrap">
      {vis.map(([k, v]) => <Tag key={k} tone="neutral" num={v}>{k}</Tag>)}
      {max && todas.length > max && <span className="lm-body-small muted">+{todas.length - max} más</span>}
    </span>
  );
}
