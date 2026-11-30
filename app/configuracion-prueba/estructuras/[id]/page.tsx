"use client";

// HU-40 y HU-41: crear una estructura o modificarla viendo su impacto en las configuraciones que la usan.
// Cada estructura tiene sus propiedades de hueco (pestaña Propiedades de hueco).
// (Prueba, 30-11-2026) Con ?consultar=1 (menú Consultar de Estructuras) se ve en solo lectura.
// (Prueba) Con ?config=<id> se viene del asistente: al guardar, la estructura se asigna a esa configuración y se vuelve al paso 1.

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Banner, Breadcrumb, Button, Dialog, EmptyState, Field, Icon, Loading, Tag, useSnackbar } from "@/components/ds";
import { ArbolVista, EditorEstructura } from "@/components/configuracion-prueba/arbol";
import { clonar, contarHuecos, diferencia, nodo, nuevoId, type Estructura } from "@/lib/model";
import { useStore } from "@/lib/store";
import { etiquetaCfg } from "@/components/configuracion-prueba/nombre";
import { DialogCargarEstructura } from "@/components/configuracion-prueba/dialog-cargar-estructura";

export default function EditarEstructuraPage() {
  const { id } = useParams<{ id: string }>();
  const store = useStore();
  const router = useRouter();
  const snack = useSnackbar();
  const esNueva = id === "nueva";
  const original = esNueva ? undefined : store.estructura(id);

  const [borrador, setBorrador] = useState<Estructura | null>(null);
  const [elegirBase, setElegirBase] = useState(false);
  const [intentado, setIntentado] = useState(false);
  const [confirmar, setConfirmar] = useState(false);
  const [cfgId, setCfgId] = useState<string | null>(null);
  const [consultar, setConsultar] = useState(false);
  // (Prueba) ?asignar=<flotaId>: se viene de Asignar estructura; al crearla se vuelve allí con ella elegida.
  const [asignar, setAsignar] = useState<{ flotaId: string; demo: boolean } | null>(null);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    setCfgId(q.get("config"));
    setConsultar(q.get("consultar") === "1");
    const a = q.get("asignar");
    if (a) setAsignar({ flotaId: a, demo: q.get("demo") === "sin-estructuras" });
  }, []);

  useEffect(() => {
    if (!store.listo || borrador) return;
    if (esNueva) setBorrador({ id: nuevoId("est"), nombre: "", descripcion: "", raiz: nodo("Tren", "Tren"), propsHueco: {} });
    else if (original) setBorrador(structuredClone(original));
  }, [store.listo, esNueva, original, borrador]);

  if (!store.listo || (!borrador && (esNueva || original))) return <main className="lm-page"><Loading text="Cargando estructura" /></main>;
  if (!borrador) {
    return (
      <main className="lm-page">
        <EmptyState icon="search_off" title="No se ha encontrado la estructura" action={<Button onClick={() => router.push("/configuracion-prueba/estructuras")}>Volver a Estructuras</Button>} />
      </main>
    );
  }

  const usos = esNueva ? [] : store.usosDe(id);
  const enUso = usos.length > 0;
  const unidades = usos.reduce((s, c) => s + (c.unidades ?? 0), 0);
  const flotasUso = [...new Set(usos.map((c) => store.flotas.find((f) => f.id === c.flotaId)?.nombre).filter((n): n is string => !!n))];
  const dif = original ? diferencia(original.raiz, borrador.raiz) : { anadidos: [], eliminados: [] };
  const hayCambiosArbol = dif.anadidos.length + dif.eliminados.length > 0;
  const hayCambiosHuecos = !!original && JSON.stringify(original.propsHueco ?? {}) !== JSON.stringify(borrador.propsHueco ?? {});
  const errNombre = intentado && !borrador.nombre.trim() ? "Indica el nombre de la estructura" : "";
  const errVacia = intentado && borrador.raiz.hijos.length === 0;
  const nombreRepetido = store.estructuras.some((e) => e.id !== borrador.id && e.nombre.trim().toLowerCase() === borrador.nombre.trim().toLowerCase());

  const cfg = cfgId ? store.configs.find((x) => x.id === cfgId) : undefined;
  const flotaAsignar = asignar ? store.flotas.find((f) => f.id === asignar.flotaId) : undefined;
  const volverAsignar = flotaAsignar ? `/configuracion-prueba/asignar/${flotaAsignar.id}${asignar!.demo ? "?demo=sin-estructuras" : ""}` : "";
  const volverA = cfg ? `/configuracion-prueba/${cfg.id}?paso=1` : volverAsignar || "/configuracion-prueba/estructuras";
  const nombreCfg = cfg ? etiquetaCfg(store, cfg) || "la configuración" : "";

  const guardar = () => {
    setIntentado(true);
    if (!borrador.nombre.trim() || borrador.raiz.hijos.length === 0 || nombreRepetido) return;
    if (enUso && (hayCambiosArbol || hayCambiosHuecos) && !confirmar) { setConfirmar(true); return; }
    store.guardarEstructura(borrador);
    snack(esNueva ? `Estructura "${borrador.nombre}" creada` : enUso && (hayCambiosArbol || hayCambiosHuecos)
      ? `Estructura "${borrador.nombre}" modificada en ${usos.length} configuraciones`
      : `Estructura "${borrador.nombre}" guardada`);
    if (cfg && esNueva) store.actualizarConfig(cfg.id, { estructuraId: borrador.id, estructuraNueva: true });
    if (flotaAsignar && esNueva) { router.push(`${volverAsignar}${volverAsignar.includes("?") ? "&" : "?"}estructura=${borrador.id}`); return; }
    router.push(volverA);
  };

  // Solo lectura: nombre, descripción, uso y árbol, con Volver
  if (consultar && original) {
    return (
      <main className="lm-page">
        <div className="lm-header">
          <div className="lm-header__titles">
            <Breadcrumb items={[{ label: "Configuración", href: "/configuracion-prueba" }, { label: "Estructuras", href: "/configuracion-prueba/estructuras" }, { label: original.nombre }]} />
            <span className="row gap-15">
              <h1 className="lm-headline-small" style={{ margin: 0 }}>{original.nombre}</h1>
              {enUso ? <Tag tone="primary">En uso</Tag> : <Tag tone="neutral">Sin usar</Tag>}
            </span>
            {original.descripcion && <span className="muted">{original.descripcion}</span>}
          </div>
          <div className="lm-header__actions">
            <Button variant="outlined" icon="arrow_back_ios_new" onClick={() => router.push("/configuracion-prueba/estructuras")}>Volver</Button>
          </div>
        </div>
        <section className="lm-surface lm-surface--p24 stack gap-20">
          <span className="muted">
            {contarHuecos(original.raiz)} huecos por unidad
            {enUso && ` · La usan ${usos.length} ${usos.length === 1 ? "configuración" : "configuraciones"} (${unidades} unidades): ${usos.map((c) => etiquetaCfg(store, c)).join(", ")}`}
          </span>
          <ArbolVista raiz={original.raiz} />
        </section>
      </main>
    );
  }

  // (30-11-2026) Desde «Cargar estructura existente»: copia el árbol y, si se marca, el nombre como punto de partida («Copia de …»)
  const copiarDe = (b: Estructura, copiarNombre: boolean) => {
    setBorrador({ ...borrador, raiz: { ...clonar(b.raiz), nombre: "Tren" }, ...(copiarNombre ? { nombre: `Copia de ${b.nombre}` } : {}) });
    setElegirBase(false);
    snack(`Estructura copiada de ${b.nombre}`);
  };

  return (
    <main className="lm-page">
      <div className="lm-header">
        <div className="lm-header__titles">
          <Breadcrumb items={flotaAsignar
            ? [{ label: "Configuración", href: "/configuracion-prueba" }, { label: `Asignar estructura a ${flotaAsignar.nombre}`, href: volverA }, { label: esNueva ? "Nueva estructura" : borrador.nombre }]
            : cfg
            ? [{ label: "Configuración", href: "/configuracion-prueba" }, { label: nombreCfg, href: volverA }, { label: esNueva ? "Nueva estructura" : borrador.nombre }]
            : [{ label: "Configuración", href: "/configuracion-prueba" }, { label: "Estructuras", href: "/configuracion-prueba/estructuras" }, { label: esNueva ? "Nueva estructura" : borrador.nombre }]} />
          <span className="row gap-15">
            <h1 className="lm-headline-small" style={{ margin: 0 }}>{esNueva ? "Nueva estructura" : `Modificar ${original!.nombre}`}</h1>
            {!esNueva && (enUso ? <Tag tone="primary">En uso</Tag> : <Tag tone="neutral">Sin usar</Tag>)}
          </span>
          {(hayCambiosArbol || hayCambiosHuecos) && (
            <span className="lm-body-small muted">
              {hayCambiosArbol && `${dif.anadidos.length} añadidos · ${dif.eliminados.length} eliminados`}
              {hayCambiosArbol && hayCambiosHuecos && " · "}
              {hayCambiosHuecos && "Propiedades de hueco modificadas"}
            </span>
          )}
        </div>
        {/* (30-11-2026) Cancelar y Guardar arriba a la derecha, en la cabecera (Figma Nueva estructura), al crear y al modificar */}
        <div className="lm-header__actions">
          <Button variant="outlined" onClick={() => router.push(volverA)}>{cfg ? "Cancelar y volver al asistente" : flotaAsignar ? "Cancelar y volver" : "Cancelar"}</Button>
          <Button onClick={guardar}>{esNueva && cfg ? "Crear y volver al asistente" : esNueva && flotaAsignar ? "Crear y volver" : "Guardar"}</Button>
        </div>
      </div>

      <div className="stack gap-20">
        {flotaAsignar && esNueva && (
          <Banner type="info" title={`Estás creando una estructura para ${flotaAsignar.nombre}`}>
            Al crearla, se añadirá al catálogo del cliente y volverás a Asignar estructura con ella elegida. Si cancelas, volverás sin estructura.
          </Banner>
        )}
        {cfg && (
          <Banner type="info" title={esNueva ? `Estás creando la estructura de ${nombreCfg}` : `Vienes del asistente de ${nombreCfg}`}>
            {esNueva
              ? "Al crearla, se añadirá al catálogo del cliente y volverás al asistente con esta estructura asignada. Si cancelas, volverás sin estructura."
              : "Al guardar o cancelar, volverás al asistente."}
          </Banner>
        )}
        {/* (30-11-2026) Modificar estructura, según el Figma Main Trace 1268:81033: un solo panel de info con las flotas que la usan
            (banner small: título y flotas en una sola línea) */}
        {!esNueva && enUso && (
          <Banner type="info">
            <span className="row gap-10" style={{ flexWrap: "wrap" }}>
              <span className="lm-banner__title">Estructura asignada a {flotasUso.length} {flotasUso.length === 1 ? "flota" : "flotas"}</span>
              <span>{enumerar(flotasUso)}</span>
            </span>
          </Banner>
        )}

        <section className="lm-surface lm-surface--p24 stack gap-20">
          <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "var(--lm-space-20)" }}>
            <Field label="Nombre" required htmlFor="e-nombre" error={errNombre || (nombreRepetido ? "Ya existe una estructura con este nombre" : "")}>
              <input id="e-nombre" className="lm-input" value={borrador.nombre} aria-invalid={!!errNombre || nombreRepetido} placeholder="Por ejemplo: Estructura 4"
                onChange={(e) => setBorrador({ ...borrador, nombre: e.target.value })} />
            </Field>
            <Field label="Descripción" htmlFor="e-desc">
              <input id="e-desc" className="lm-input" value={borrador.descripcion} placeholder="Por ejemplo: Tren de 4 coches"
                onChange={(e) => setBorrador({ ...borrador, descripcion: e.target.value })} />
            </Field>
          </div>
          {/* (30-11-2026) El punto de partida ya no va en radios: con la estructura vacía, la zona derecha del editor
              muestra «Desde cero» (arrastrar el primer componente) y «Partir desde una estructura» (Figma 1129:10658) */}
          {/* (Prueba) Las propiedades de hueco se definen en su propio apartado (Configuración › Propiedades de hueco) */}
          {errVacia && <Banner type="error">La estructura está vacía: añade al menos un elemento</Banner>}
          <EditorEstructura soloExtremos={enUso} raiz={borrador.raiz} onChange={(raiz) => setBorrador({ ...borrador, raiz })}
            onUsarExistente={esNueva ? () => setElegirBase(true) : undefined} sinAviso={!esNueva} />
        </section>
      </div>


      {elegirBase && (
        <DialogCargarEstructura estructuras={store.estructuras} onClose={() => setElegirBase(false)} onUsar={copiarDe} />
      )}

      {confirmar && (
        <Dialog large title={`¿Aplicar los cambios en ${usos.length} configuraciones?`} onClose={() => setConfirmar(false)}
          message={`La estructura "${borrador.nombre}" es común: el cambio se aplica a todas las configuraciones que la usan. No se guardan versiones anteriores.`}
          footer={<>
            <Button variant="outlined" onClick={() => setConfirmar(false)}>Cancelar</Button>
            <Button onClick={guardar}>Aplicar en {usos.length} configuraciones</Button>
          </>}>
          <div className="row gap-20">
            {hayCambiosHuecos && <Tag tone="primary" icon="radio_button_checked">Propiedades de hueco modificadas</Tag>}
            {dif.anadidos.length > 0 && <Tag tone="success" icon="add">{dif.anadidos.length} {dif.anadidos.length === 1 ? "hueco añadido" : "huecos añadidos"} por unidad</Tag>}
            {dif.eliminados.length > 0 && <Tag tone="error" icon="remove">{dif.eliminados.length} {dif.eliminados.length === 1 ? "hueco eliminado" : "huecos eliminados"} por unidad</Tag>}
          </div>
          <table className="lm-table">
            <thead><tr><th>Flota</th><th>Estado</th><th className="num">Unidades afectadas</th></tr></thead>
            <tbody>
              {usos.map((c) => {
                const f = store.flotas.find((x) => x.id === c.flotaId);
                return (
                  <tr key={c.id}>
                    <td className="emph">{f?.nombre}</td>
                    <td>{c.estado === "activa" ? <Tag tone="success">Activa</Tag> : <Tag tone="attention">Sin plantillas</Tag>}</td>
                    <td className="num">{c.unidades}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {dif.anadidos.length > 0 && (
            <Banner type="info">
              Los huecos nuevos quedarán sin datos hasta que se cargue su plantilla ({[...new Set(dif.anadidos.map((n) => n.categoria))].join(", ")}). Heredan los drivers de su padre.
            </Banner>
          )}
        </Dialog>
      )}
    </main>
  );
}

/** «A», «A y B», «A, B y C» */
const enumerar = (l: string[]) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} y ${l[l.length - 1]}`);
