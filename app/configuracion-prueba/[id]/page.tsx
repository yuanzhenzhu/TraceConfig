"use client";

// Asistente de alta inicial de una configuración (épica A, pasos 1 a 8).
// Con una configuración activa: Consultar (solo lectura) o Añadir unidad (?modo=anadir: solo el nº de unidades y la
// carga de datos, con la plantilla de unidades obligatoria; los cambios son un borrador y solo se guardan al terminar).

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Banner, Breadcrumb, Button, Dialog, EmptyState, Loading, Tag, useSnackbar } from "@/components/ds";
import { Paso2, Paso3, paso1Valido, type PasoProps } from "@/components/configuracion-prueba/pasos-1-3";
import { Paso4 } from "@/components/configuracion-prueba/pasos-4-6";
import { Paso7, type Forma } from "@/components/configuracion-prueba/pasos-7-8";
import { PASOS_PRUEBA, StepperPrueba } from "@/components/configuracion-prueba/stepper";
import { TarjetaConfiguracion } from "@/components/configuracion-prueba/tarjeta-configuracion";
import { categoriasDe, plantillasIniciales, type Configuracion, type EstadoPlantilla, type Flota } from "@/lib/model";
import { plantillasCompletas, todasCargadas, unidadesACargar } from "@/components/configuracion-prueba/plantillas";
import { useStore } from "@/lib/store";
import { BannerInfo } from "@/components/configuracion-prueba/banner-info";
import { etiquetaCfg } from "@/components/configuracion-prueba/nombre";

// (Prueba, 24-11-2026) Pasos: Estructura y unidades, Drivers, Propiedades hueco, Propiedades categoría
// y Plantillas. El paso 1 de una configuración nueva está en Asignar estructura (una configuración cada vez).
// Sin Resumen: se finaliza (o se añaden las unidades) en Plantillas.
/** Orden de un paso en el asistente (los números de paso no van en orden). */
const orden = (n: number) => PASOS_PRUEBA.map((x) => x.n).indexOf(n);

export default function AsistentePage() {
  const { id } = useParams<{ id: string }>();
  const store = useStore();
  const router = useRouter();
  const snack = useSnackbar();
  const c = store.configs.find((x) => x.id === id);
  const flota = c && store.flotas.find((f) => f.id === c.flotaId);
  const est = c ? store.estructura(c.estructuraId) : undefined;

  const [paso, setPaso] = useState<number | null>(null);
  const [intentado, setIntentado] = useState(false);
  const [modoAnadir, setModoAnadir] = useState(false);
  // Borrador al añadir unidades: no se guarda nada hasta pulsar Añadir unidades en el resumen.
  const [borr, setBorr] = useState<Pick<Configuracion, "unidades" | "plantillas" | "intentosPlantilla" | "plantillasUnidad"> | null>(null);
  const [salirAnadir, setSalirAnadir] = useState(false);
  const [salirAlta, setSalirAlta] = useState(false);
  // (02-12-2026) Estados de prototipo del paso 5 (Plantillas): sin rellenar, avanzado, con error y completado
  const [demo5, setDemo5] = useState<{ tipo: string; n: number }>({ tipo: "", n: 0 });
  // Modo de subida elegido en Plantillas: al añadir unidades, los estados de prototipo salen después de elegirlo
  const [forma5, setForma5] = useState<Forma | null>(null);
  // (Prueba, 24-11-2026) Pasos 2, 3 y 4 con Cancelar y Guardar: al entrar se guarda una copia para poder descartar los cambios.
  const [copia, setCopia] = useState<{ paso: number; drivers: Configuracion["drivers"]; valoresHueco: Configuracion["valoresHueco"]; propsCategoria: typeof store.propsCategoria } | null>(null);
  useEffect(() => {
    if (!c || paso === null || ![2, 3, 4].includes(paso) || copia?.paso === paso) return;
    setCopia({ paso, drivers: structuredClone(c.drivers), valoresHueco: structuredClone(c.valoresHueco), propsCategoria: structuredClone(store.propsCategoria) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paso, c?.id]);

  useEffect(() => {
    if (!c || paso !== null) return;
    const qs = new URLSearchParams(window.location.search);
    const q = Number(qs.get("paso"));
    if (qs.get("modo") === "anadir" && c.estado === "activa" && est) {
      setModoAnadir(true);
      // (Prueba, 24-11-2026) Las unidades nuevas obligan a cargar de nuevo todas las plantillas.
      setBorr({ unidades: c.unidades, plantillas: plantillasIniciales(est.raiz), intentosPlantilla: { ...c.intentosPlantilla }, plantillasUnidad: {} });
    }
    if (!c.estructuraId && c.estado !== "activa") { router.replace(`/configuracion-prueba/asignar/${c.flotaId}`); return; }
    const n = q >= 1 && q <= 8 ? q : c.pasoActual;
    setPaso(n === 5 ? 4 : n === 6 ? 3 : n === 8 ? 7 : n); // los antiguos pasos 5, 6 y 8 (Resumen) ya no existen
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [c, paso]);

  if (!store.listo || (c && paso === null)) return <main className="lm-page"><Loading text="Cargando configuración" /></main>;
  if (!c || !flota) {
    return (
      <main className="lm-page">
        <EmptyState icon="search_off" title="No se ha encontrado la configuración" text="Puede que se haya descartado o que el enlace no sea correcto"
          action={<Button onClick={() => router.push("/configuracion-prueba")}>Volver al listado</Button>} />
      </main>
    );
  }

  const p = paso!;
  const raiz = est?.raiz;
  const anadir = modoAnadir && borr ? { antes: c.unidades ?? 0 } : undefined;
  const cv: Configuracion = anadir ? { ...c, ...borr! } : c; // lo que ven los pasos
  const set = (cambios: Partial<Configuracion>) => {
    if (!anadir) { store.actualizarConfig(c.id, cambios); return; }
    const { unidades, plantillas, intentosPlantilla, plantillasUnidad } = cambios; // al añadir unidades solo cambian estos datos, en el borrador
    setBorr((b) => ({ ...b!, ...(unidades !== undefined && { unidades }), ...(plantillas && { plantillas }), ...(intentosPlantilla && { intentosPlantilla }), ...(plantillasUnidad && { plantillasUnidad }) }));
  };
  const setFlota = (cambios: Partial<Flota>) => store.actualizarFlota(flota.id, cambios);
  const soloLectura = c.estado === "activa"; // Consultar: el asistente entero, sin poder modificar nada
  const props: PasoProps = { c: cv, set, intentado, est, flota, setFlota, soloLectura, anadir };
  const unidadesOk = !anadir || (cv.unidades ?? 0) > anadir.antes;
  const listoAnadir = !!anadir && unidadesOk && todasCargadas(cv, raiz, anadir.antes);
  const hayCambiosAnadir = !!anadir && (cv.unidades !== c.unidades || JSON.stringify(cv.plantillas) !== JSON.stringify(raiz ? plantillasIniciales(raiz) : {}) || Object.keys(cv.plantillasUnidad ?? {}).length > 0);
  const qsModo = anadir ? "&modo=anadir" : "";

  const v1 = paso1Valido(c, est);
  // Los pasos siguientes dependen de la estructura: solo se puede ir a ellos una vez confirmada (al guardar el paso 1).
  const estructuraFijada = c.pasoMax > 1;
  // (03-12-2026) Al añadir unidades solo se puede estar en el paso 1 hasta guardar
  const alcanzable = (n: number) => n === 1 || (soloLectura ? !anadir : v1 && c.guardada && estructuraFijada);
  // Unidades añadidas a una configuración completada: vuelve a 2/3 y solo faltan las plantillas de las nuevas
  const anadido = c.unidadesAntes !== undefined;
  const valido = (n: number) => (n === 1 ? v1 : n === 3 ? !!c.drivers : n === 7 ? todasCargadas(c, raiz, c.unidadesAntes) : true);

  const irA = (n: number, forzar = false) => {
    if (!forzar && !alcanzable(n)) return;
    if (soloLectura) { // en consulta (y al añadir unidades) no se guarda nada al navegar
      setPaso(n);
      setIntentado(false);
      window.history.replaceState(null, "", `/configuracion-prueba/${c.id}?paso=${n}${qsModo}`);
      window.scrollTo({ top: 0 });
      return;
    }
    const cambios: Partial<Configuracion> = { pasoActual: n, pasoMax: orden(n) > orden(c.pasoMax) ? n : c.pasoMax };
    if (n === 7 && raiz && !Object.keys(c.plantillas).length) cambios.plantillas = plantillasIniciales(raiz);
    set(cambios);
    setPaso(n);
    setIntentado(false);
    window.history.replaceState(null, "", `/configuracion-prueba/${c.id}?paso=${n}`);
    window.scrollTo({ top: 0 });
  };

  // Paso 1: tras crear la configuración (y confirmar la estructura) queda en solo consulta. Al añadir unidades sí se cambia el nº de unidades.
  const guardarPaso1 = (unidades: number) => {
    if (anadir) {
      // (03-12-2026) Se guarda al momento: la configuración vuelve a 2/3, se queda en el paso 1 con el panel
      // «Has añadido unidades a la configuración» y hay que subir las plantillas de las unidades nuevas.
      store.actualizarConfig(c.id, { unidades, estado: "en-configuracion", plantillas: raiz ? plantillasIniciales(raiz) : {}, plantillasUnidad: {}, pasoActual: 1, unidadesAntes: anadir.antes });
      setModoAnadir(false);
      setBorr(null);
      setForma5(null);
      window.history.replaceState(null, "", `/configuracion-prueba/${c.id}?paso=1`);
      // (03-12-2026) Texto del Figma 1266:67133
      snack(unidades - anadir.antes === 1 ? "Unidad añadida" : "Unidades añadidas");
      return;
    }
    store.actualizarConfig(c.id, { unidades });
    snack(`Configuración ${etiquetaCfg(store, c)} guardada`);
    irA(3);
  };
  const finalizar = () => {
    set({ estado: "activa", pasoActual: 7, unidadesAntes: undefined, ...(raiz && { plantillas: plantillasCompletas(raiz) }) });
    snack(`Configuración ${etiquetaCfg(store, c)} finalizada: sus ${c.unidades} unidades ya están en uso`);
    router.push("/configuracion-prueba");
  };
  // Orden de los pasos con Cancelar y Guardar: Drivers (3) → Añadir valor a propiedades de hueco (2) → Propiedades categoría (4) → Plantillas (7)
  const SIGUIENTE: Record<number, number> = { 3: 2, 2: 4, 4: 7 };
  const GUARDADO: Record<number, string> = { 3: "Drivers guardados", 2: "Valores de propiedades de hueco guardados", 4: "Propiedades de categoría guardadas" };
  const guardarPaso = () => {
    snack(GUARDADO[p]);
    setCopia(null);
    irA(SIGUIENTE[p]);
  };
  const cancelarPaso = () => {
    if (copia) {
      store.actualizarConfig(c.id, { drivers: copia.drivers, valoresHueco: copia.valoresHueco });
      store.guardarPropsCategoria(copia.propsCategoria);
    }
    setCopia(null);
    snack("Cambios descartados");
    router.push("/configuracion-prueba");
  };
  const guardarAnadir = () => {
    if (!anadir || !listoAnadir) return;
    const n = (cv.unidades ?? 0) - anadir.antes;
    // Las unidades nuevas quedan con todos sus datos (por categoría o por unidad): todas las categorías cargadas.
    store.actualizarConfig(c.id, { unidades: cv.unidades, plantillas: raiz ? plantillasCompletas(raiz) : cv.plantillas, intentosPlantilla: cv.intentosPlantilla, plantillasUnidad: {} });
    snack(`${n} unidades añadidas a ${etiquetaCfg(store, c)}: ahora tiene ${cv.unidades}`);
    router.push("/configuracion-prueba");
  };

  const stepper = (plano: boolean) => (
    <StepperPrueba plano={plano} actual={p} onIr={irA} bloqueado={(n) => !alcanzable(n)}
      hecho={(n) => !c.pasosOmitidos.includes(n) && (anadir
        ? (n === 1 ? unidadesOk : n === 7 ? todasCargadas(cv, raiz, anadir.antes) : true)
        : soloLectura || (orden(n) < orden(c.pasoMax) && valido(n)))} />
  );

  return (
    <main className="lm-page">
      <div className="lm-header">
        <div className="lm-header__titles">
          {/* (02-12-2026) Migas: Configuraciones de flota › Configuración. Título «Configuración» con etiqueta «Flota - Estructura» */}
          <Breadcrumb items={[{ label: "Configuraciones de flota", href: "/configuracion-prueba" }, { label: "Configuración" }]} />
          <span className="row gap-15">
            <h1 className="lm-headline-small" style={{ margin: 0 }}>Configuración</h1>
            <Tag tone="primary">{[flota.nombre, est?.nombre].filter(Boolean).join(" - ")}</Tag>
            {/* (03-12-2026) Sin etiqueta 2/3 en el asistente; solo «Completada» al consultar */}
            {c.guardada && soloLectura && <Tag tone="success">Completada</Tag>}
          </span>
        </div>
        <div className="lm-header__actions">
          {anadir && p !== 7 && <Button variant="outlined" onClick={() => (hayCambiosAnadir ? setSalirAnadir(true) : router.push("/configuracion-prueba"))}>Cancelar</Button>}
        </div>
      </div>

      {soloLectura && (
        <div style={{ marginBottom: "var(--lm-space-20)" }}>
          {anadir ? (
            <Banner type="info" title={`Estás añadiendo unidades a ${etiquetaCfg(store, c)}`}>
              Indica el nuevo número de unidades. Al guardar, la configuración vuelve a 2/3 y tendrás que subir las plantillas de las unidades nuevas. Si sales sin guardar, no cambia nada.
            </Banner>
          ) : (
            <Banner type="info" title="Estás consultando una configuración completada">
              Puedes recorrer todos sus pasos y ver sus datos, pero no modificar nada.
            </Banner>
          )}
        </div>
      )}

      {/* (Prueba, 24-11-2026) Sin barra inferior: se navega con el stepper, los cambios se guardan solos
          y al final de Plantillas van Cancelar y Finalizar (alta y añadir unidades). */}
      {/* Paso 1: igual que al crear la configuración (stepper y tarjeta en una misma superficie). En el resto, el stepper va aparte. */}
      {p === 1 ? (
        <section className="lm-surface lm-surface--p24 stack gap-20">
          {stepper(true)}
          <TarjetaConfiguracion conBorde key={`${c.id}-${anadir ? "anadir" : "alta"}`}
            unidades={cv.unidades} estructuraId={c.estructuraId ?? ""} opciones={[]} estructuraFija
            soloLectura={!anadir} minUnidades={anadir?.antes} onGuardar={guardarPaso1}
            // (30-11-2026) Al volver al paso 1 con la configuración sin terminar: panel de info, solo con texto
            aviso={!anadir && c.estado !== "activa" && (anadido
              // (03-12-2026) Tras añadir unidades: panel con link al paso Plantillas
              ? <BannerInfo dosLineas titulo="Has añadido unidades a la configuración"
                  accion={<Button variant="text" onClick={() => irA(7)}>Ver plantillas</Button>}>
                  Es obligatorio subir las plantillas debido a los cambios realizados
                </BannerInfo>
              : <BannerInfo titulo="Es necesario completar la configuración para editar el nº de unidades" />)} />
        </section>
      ) : stepper(false)}
      {p === 2 && est && <Paso2 {...props} />}
      {p === 3 && est && <Paso3 {...props} />}
      {p === 4 && est && <Paso4 {...props} />}
      {[2, 3, 4].includes(p) && est && !soloLectura && (
        <div className="row gap-10" style={{ justifyContent: "flex-end", marginTop: "var(--lm-space-20)" }}>
          <Button variant="outlined" onClick={cancelarPaso}>Cancelar</Button>
          <Button onClick={guardarPaso}>Guardar</Button>
        </div>
      )}
      {p === 7 && est && <Paso7 key={demo5.n} {...props} formaIni={forma5} onForma={setForma5} />}

      {p === 7 && !(soloLectura && !anadir) && (
        // (Prueba, 24-11-2026) Último paso: Cancelar y Finalizar, en el alta y al añadir unidades.
        <div className="row gap-10" style={{ justifyContent: "flex-end", marginTop: "var(--lm-space-20)" }}>
          {anadir ? (
            <>
              <Button variant="outlined" onClick={() => (hayCambiosAnadir ? setSalirAnadir(true) : router.push("/configuracion-prueba"))}>Cancelar</Button>
              <Button disabled={!listoAnadir} onClick={guardarAnadir}>Finalizar</Button>
            </>
          ) : (
            <>
              <Button variant="outlined" onClick={() => setSalirAlta(true)}>Cancelar</Button>
              <Button disabled={!todasCargadas(c, raiz, c.unidadesAntes)} onClick={finalizar}>Finalizar</Button>
            </>
          )}
        </div>
      )}

      {/* (02-12-2026) Estados de prototipo del paso 5: cambian las plantillas de esta configuración (se restablecen con
          «Restablecer datos de ejemplo»). Sin rellenar: se elige el modo. Avanzado: niveles 1 y 2 cargados.
          Con error: niveles 1 y 2 cargados y la primera del nivel 3 con error (a mitad, para que el modo ya esté fijo). Completado: todas cargadas.
          (02-12-2026) También al añadir unidades, después de elegir el modo, solo con Sin rellenar (se mantiene el modo, todo
          pendiente) y Completado. Cambian el borrador, no la configuración.
          (03-12-2026) Solo salen después de elegir el modo (no en la elección), también en el alta. Sin rellenar mantiene el modo con todas las plantillas vacías. Respetan el modo elegido: si es Por unidad, se rellenan las plantillas de las unidades, no las de categoría. */}
      {p === 7 && forma5 && ((!soloLectura && !anadido) || anadir || anadido) && raiz && (
        <footer className="row gap-10 wrap" style={{ marginTop: "var(--lm-space-40)", color: "var(--lm-sys-on-surface-variant)" }}>
          <span className="lm-label-medium">PROTOTIPO · Ver estado:</span>
          {(anadir || anadido
            ? [["sin", "Sin rellenar"], ["completado", "Completado"]] as const
            : [["sin", "Sin rellenar"], ["avanzado", "Avanzado"], ["error", "Con error"], ["completado", "Completado"]] as const
          ).map(([t, txt]) => (
            <button key={t} className="lm-chip" aria-pressed={demo5.tipo === t} onClick={() => {
              const cats = categoriasDe(raiz);
              const min = Math.min(...cats.map((x) => x.nivel));
              const estado = (x: { nivel: number }, i: number): EstadoPlantilla =>
                t === "completado" ? "cargada"
                  : (t === "avanzado" || t === "error") && x.nivel <= min + 1 ? "cargada"
                  : t === "error" && i === cats.findIndex((y) => y.nivel > min + 1) ? "errores" : "pendiente";
              if (forma5 === "unidad" && t !== "sin") {
                // Por unidad: Completado todas; Avanzado la primera mitad; Con error además la siguiente con error
                const us = unidadesACargar(cv, anadir?.antes ?? c.unidadesAntes ?? 0);
                const mitad = Math.max(1, Math.floor(us.length / 2));
                const eu = (i: number): EstadoPlantilla => t === "completado" || i < mitad ? "cargada" : t === "error" && i === mitad ? "errores" : "pendiente";
                set({ plantillas: Object.fromEntries(cats.map((x) => [x.categoria, "pendiente" as EstadoPlantilla])), plantillasUnidad: Object.fromEntries(us.map((u, i) => [u, eu(i)])) });
              } else {
                set({ plantillas: Object.fromEntries(cats.map((x, i) => [x.categoria, estado(x, i)])), plantillasUnidad: {} });
              }
              setDemo5((d) => ({ tipo: t, n: d.n + 1 }));
            }}>{txt}</button>
          ))}
        </footer>
      )}

      {/* Alta: al cancelar en Plantillas no se pierde nada; lo subido queda guardado para seguir después */}
      {salirAlta && (
        <Dialog title="¿Salir de la configuración?" onClose={() => setSalirAlta(false)}
          message={`Las plantillas que has subido se quedan guardadas. ${etiquetaCfg(store, c)} sigue en 2/3 y, cuando vuelvas con Configurar, podrás seguir donde lo dejaste.`}
          footer={<>
            <Button variant="outlined" onClick={() => setSalirAlta(false)}>Seguir cargando</Button>
            <Button onClick={() => { snack(`Plantillas de ${etiquetaCfg(store, c)} guardadas`); router.push("/configuracion-prueba"); }}>Salir</Button>
          </>} />
      )}

      {salirAnadir && anadir && (
        <Dialog title="¿Salir sin añadir unidades?" onClose={() => setSalirAnadir(false)}
          message={`No se guardará ningún cambio: ${etiquetaCfg(store, c)} seguirá con sus ${anadir.antes} unidades y sus plantillas como estaban.`}
          footer={<>
            <Button variant="outlined" onClick={() => setSalirAnadir(false)}>Seguir añadiendo</Button>
            <Button variant="danger" onClick={() => router.push("/configuracion-prueba")}>Salir sin guardar</Button>
          </>} />
      )}
    </main>
  );
}
