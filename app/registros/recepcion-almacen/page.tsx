"use client";

// (Prueba, 02-12-2026) Registros › Recepción en almacén: dar de alta componentes en un almacén y asignarles nº de serie.
// 1. Se elige el almacén, el componente (categoría) y cuántos se reciben.
// 2. Panel de plantillas: una para el componente y otra por cada categoría hija que tenga en la estructura
//    (se toma de la primera estructura del catálogo donde aparece con hijos). Como en el paso 5 de Configuración,
//    un nivel se puede subir cuando el anterior está cargado. Mientras no se haya cargado ninguna, se puede cambiar la selección.
// 3. Cada plantilla cargada actualiza la vista «Componentes que se reciben» (árbol con su nº de serie).
// Prototipo: los nº de serie se generan (ficticios) al subir; un archivo con «error» en el nombre simula una plantilla con errores.

import { useMemo, useState } from "react";
import { Banner, Button, Dialog, Field, Icon, IconButton, Tag, useSnackbar } from "@/components/ds";
import { ArbolVista } from "@/components/configuracion-prueba/arbol";
import { DialogSubida } from "@/components/configuracion-prueba/pasos-7-8";
import { CATEGORIAS, recorrer, type EstadoPlantilla, type Nodo } from "@/lib/model";
import { useStore } from "@/lib/store";

const ESTADO: Record<EstadoPlantilla, { tone: "attention" | "success" | "error"; txt: string }> = {
  pendiente: { tone: "attention", txt: "Pendiente" },
  cargada: { tone: "success", txt: "Cargada" },
  errores: { tone: "error", txt: "Error" },
};

/** Prefijo del nº de serie ficticio: tres primeras letras de la categoría, sin tildes («Bogie» → BOG). */
const prefijo = (cat: string) => cat.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z]/g, "").slice(0, 3).toUpperCase();

type Plantilla = { categoria: string; nivel: number; porComponente: number };

export default function RecepcionAlmacenPage() {
  const store = useStore();
  const snack = useSnackbar();
  const [almacenId, setAlmacenId] = useState("");
  const [categoria, setCategoria] = useState("");
  const [cantidad, setCantidad] = useState("");
  const [intentado, setIntentado] = useState(false);
  const [confirmado, setConfirmado] = useState(false);
  const [estados, setEstados] = useState<Record<string, EstadoPlantilla>>({});
  const [subiendo, setSubiendo] = useState<string | null>(null);
  const [errores, setErrores] = useState<string | null>(null);

  const almacen = store.almacenes.find((a) => a.id === almacenId);
  const n = Number(cantidad);
  const componentes = CATEGORIAS.filter((c) => c !== "Tren");

  // Nodo modelo del componente: el primero con hijos en el catálogo de estructuras (o uno sin hijos)
  const modelo = useMemo(() => {
    let mejor: Nodo | null = null;
    store.estructuras.forEach((e) => recorrer(e.raiz, (x) => { if (x.categoria === categoria && (!mejor || x.hijos.length > mejor.hijos.length)) mejor = x; }));
    return mejor as Nodo | null;
  }, [store.estructuras, categoria]);

  // Plantillas: el componente (nivel 1) y sus categorías hijas, con cuántas hay por componente
  const plantillas: Plantilla[] = useMemo(() => {
    if (!categoria) return [];
    const m = new Map<string, Plantilla>([[categoria, { categoria, nivel: 1, porComponente: 1 }]]);
    if (modelo) recorrer(modelo, (x, nivel) => {
      if (x === modelo) return;
      const p = m.get(x.categoria);
      if (p) { p.porComponente++; p.nivel = Math.min(p.nivel, nivel); } else m.set(x.categoria, { categoria: x.categoria, nivel, porComponente: 1 });
    });
    return [...m.values()].sort((a, b) => a.nivel - b.nivel);
  }, [categoria, modelo]);

  const estado = (c: string): EstadoPlantilla => estados[c] ?? "pendiente";
  const cargadas = plantillas.filter((p) => estado(p.categoria) === "cargada").length;
  const completo = plantillas.length > 0 && cargadas === plantillas.length;
  const hayCargadas = cargadas > 0;

  // Árbol de lo que se recibe: solo las categorías ya cargadas, con su nº de serie (ficticio)
  const recibidos: Nodo | null = useMemo(() => {
    if (!confirmado || estado(categoria) !== "cargada") return null;
    const contador: Record<string, number> = {};
    const serie = (cat: string) => { contador[cat] = (contador[cat] ?? 0) + 1; return `${prefijo(cat)}-${50000 + contador[cat]}`; };
    const copiar = (x: Nodo, i: number): Nodo => ({
      id: `${x.id}-${i}`, categoria: x.categoria, nombre: `${x.categoria} ${serie(x.categoria)}`,
      hijos: x.hijos.filter((h) => estado(h.categoria) === "cargada").map((h) => copiar(h, i)),
    });
    const base: Nodo = modelo ?? { id: "comp", categoria, nombre: categoria, hijos: [] };
    return {
      id: "almacen", categoria: "Almacén", nombre: almacen?.nombre ?? "Almacén",
      hijos: Array.from({ length: n }, (_, i) => copiar(base, i)),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [confirmado, modelo, estados, categoria, n, almacen]);

  const errAlmacen = intentado && !almacenId ? "Elige el almacén" : "";
  const errComp = intentado && !categoria ? "Elige el componente" : "";
  const errCant = !intentado ? "" : !cantidad ? "Indica cuántos componentes recibes" : !Number.isInteger(n) || n < 1 || n > 999 ? "Indica un número entero entre 1 y 999" : "";
  const continuar = () => {
    setIntentado(true);
    if (!almacenId || !categoria || !Number.isInteger(n) || n < 1 || n > 999) return;
    setConfirmado(true);
  };
  const reiniciar = () => { setConfirmado(false); setEstados({}); setIntentado(false); };
  const darDeAlta = () => {
    const total = plantillas.reduce((s, p) => s + p.porComponente * n, 0);
    snack(`${total.toLocaleString("es-ES")} componentes recibidos en ${almacen?.nombre}`);
    setAlmacenId(""); setCategoria(""); setCantidad(""); reiniciar();
  };
  const descargar = (p: Plantilla) => {
    const esRaiz = p.categoria === categoria;
    const cab = esRaiz ? ["Nº de serie", "Km", "Fecha de fabricación"] : [`Nº de serie del ${categoria.toLowerCase()}`, "Posición", "Nº de serie", "Km"];
    const filas = Array.from({ length: n * p.porComponente }, () => cab.map(() => ""));
    const csv = "﻿" + [cab, ...filas].map((f) => f.map((v) => `"${v}"`).join(";")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url; a.download = `recepcion-${almacen?.nombre ?? "almacen"}-${p.categoria}.csv`.toLowerCase().replace(/\s+/g, "-");
    a.click(); URL.revokeObjectURL(url);
    snack(`Plantilla de ${p.categoria} descargada`);
  };

  return (
    <main className="lm-page">
      <div className="lm-header">
        <div className="lm-header__titles">
          <h1 className="lm-headline-small" style={{ margin: 0 }}>Recepción en almacén</h1>
        </div>
      </div>

      {!store.listo ? null : !confirmado ? (
        // 1. Almacén, componente y cantidad
        <section className="lm-surface lm-surface--p24 stack gap-20">
          <div className="row gap-20 wrap" style={{ alignItems: "flex-start" }}>
            <Field label="Almacén" required htmlFor="ra-alm" error={errAlmacen} style={{ width: 280 }}>
              <select id="ra-alm" className="lm-select" value={almacenId} aria-invalid={!!errAlmacen} onChange={(e) => setAlmacenId(e.target.value)}>
                <option value="">Elige un almacén</option>
                {store.almacenes.map((a) => <option key={a.id} value={a.id}>{a.nombre}</option>)}
              </select>
            </Field>
            <Field label="Componente" required htmlFor="ra-comp" error={errComp} style={{ width: 280 }}>
              <select id="ra-comp" className="lm-select" value={categoria} aria-invalid={!!errComp} onChange={(e) => setCategoria(e.target.value)}>
                <option value="">Elige un componente</option>
                {componentes.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </Field>
            <Field label="Nº de componentes" required htmlFor="ra-n" error={errCant} style={{ width: 200 }}>
              <input id="ra-n" className="lm-input" inputMode="numeric" placeholder="Por ejemplo: 4" value={cantidad} aria-invalid={!!errCant}
                onChange={(e) => setCantidad(e.target.value.replace(/[^\d]/g, ""))} />
            </Field>
          </div>
          <div><Button onClick={continuar}>Continuar</Button></div>
        </section>
      ) : (
        <>
          {/* 2. Plantillas del componente y de sus hijos */}
          <section className="lm-surface lm-surface--p24 stack gap-20">
            <div className="row gap-30" style={{ alignItems: "flex-start", background: "var(--lm-sys-surface-container-low)", borderRadius: "var(--lm-corner-30)", padding: "var(--lm-space-15) var(--lm-space-20)" }}>
              {[["ALMACÉN", almacen?.nombre], ["COMPONENTE", categoria], ["Nº DE COMPONENTES", String(n)], ["COMPLETITUD", `${cargadas}/${plantillas.length}`]].map(([t, v]) => (
                <div key={t} className="stack gap-5">
                  <span className="lm-label-small muted">{t}</span>
                  <span className="row" style={{ minHeight: "var(--lm-space-40)" }}>{v}</span>
                </div>
              ))}
              <span className="grow" />
              {!hayCargadas && <span className="row" style={{ alignSelf: "flex-end", minHeight: "var(--lm-space-40)" }}><Button variant="text" small onClick={reiniciar}>Cambiar selección</Button></span>}
            </div>
            {completo && <Banner type="success" title="Plantillas cargadas: ya puedes dar de alta los componentes" />}
            <table className="lm-table">
              <thead>
                <tr><th>Nivel</th><th>Componente</th><th className="num">Registros pendientes</th><th>Estado</th><th className="actions">Acciones</th></tr>
              </thead>
              <tbody>
                {plantillas.map((p) => {
                  const e = estado(p.categoria);
                  const registros = p.porComponente * n;
                  const bloqueada = e !== "cargada" && plantillas.some((y) => y.nivel < p.nivel && estado(y.categoria) !== "cargada");
                  if (bloqueada) {
                    return (
                      <tr key={p.categoria}>
                        <td style={{ opacity: "var(--lm-state-disabled-content)" }}>{p.nivel}</td>
                        <td style={{ opacity: "var(--lm-state-disabled-content)" }}>{p.categoria}</td>
                        <td className="num" style={{ opacity: "var(--lm-state-disabled-content)" }}>{registros.toLocaleString("es-ES")}</td>
                        <td style={{ opacity: "var(--lm-state-disabled-content)" }}><span className="row gap-5"><Icon name="lock" size="m" />Completar nivel {p.nivel - 1}</span></td>
                        <td className="actions"><span className="sr-only">Sin acciones hasta completar el nivel {p.nivel - 1}</span></td>
                      </tr>
                    );
                  }
                  return (
                    <tr key={p.categoria}>
                      <td>{p.nivel}</td>
                      <td><span className="emph">{p.categoria}</span></td>
                      <td className="num">{e === "cargada" ? 0 : registros.toLocaleString("es-ES")}</td>
                      <td>
                        <span className="row gap-10">
                          <Tag tone={ESTADO[e].tone}>{ESTADO[e].txt}</Tag>
                          {e === "errores" && <Button variant="text" small onClick={() => setErrores(p.categoria)}>Ver errores</Button>}
                        </span>
                      </td>
                      <td className="actions">
                        <span className="row gap-5" style={{ justifyContent: "flex-end" }}>
                          <IconButton icon="file_download" label={`Descargar plantilla de ${p.categoria}`} onClick={() => descargar(p)} />
                          <Button variant={e === "cargada" ? "text" : "outlined"} small icon="file_upload" onClick={() => setSubiendo(p.categoria)}>
                            {e === "cargada" ? "Reemplazar" : "Subir"}
                          </Button>
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>

          {/* 3. Lo que se está recibiendo, según las plantillas cargadas */}
          <section className="lm-surface lm-surface--p24 stack gap-15" style={{ marginTop: "var(--lm-space-20)" }}>
            <span className="lm-title-small">Componentes que se reciben</span>
            {recibidos ? <ArbolVista raiz={recibidos} sinLeyendas /> : (
              <div className="lm-empty"><span className="lm-body-large muted">Sube la plantilla de {categoria} para ver los componentes</span></div>
            )}
          </section>

          <div className="row gap-10" style={{ justifyContent: "flex-end", marginTop: "var(--lm-space-20)" }}>
            <Button variant="outlined" onClick={() => { reiniciar(); snack("Recepción cancelada"); }}>Cancelar</Button>
            <Button disabled={!completo} onClick={darDeAlta}>Dar de alta</Button>
          </div>
        </>
      )}

      {subiendo && (
        <DialogSubida categoria={subiendo} onClose={() => setSubiendo(null)}
          onResultado={(ok) => {
            const cat = subiendo;
            setEstados((s) => ({ ...s, [cat]: ok ? "cargada" : "errores" }));
            setSubiendo(null);
            if (ok) snack(`Plantilla de ${cat} cargada`); else setErrores(cat);
          }} />
      )}
      {errores && (
        <Dialog large title={`Errores en la plantilla de ${errores}`} onClose={() => setErrores(null)}
          message="No se ha cargado ningún dato de esta plantilla. Corrige las filas indicadas y súbela de nuevo."
          footer={<>
            <Button variant="outlined" onClick={() => setErrores(null)}>Cerrar</Button>
            <Button icon="file_upload" onClick={() => { const x = errores; setErrores(null); setSubiendo(x); }}>Subir de nuevo</Button>
          </>}>
          <table className="lm-table">
            <thead><tr><th>Fila</th><th>Columna</th><th>Error</th></tr></thead>
            <tbody>
              <tr><td>3</td><td>Nº de serie</td><td>El nº de serie {prefijo(errores)}-50002 está repetido en la fila 2</td></tr>
              <tr><td>5</td><td>Km</td><td>El km es obligatorio</td></tr>
            </tbody>
          </table>
        </Dialog>
      )}
    </main>
  );
}
