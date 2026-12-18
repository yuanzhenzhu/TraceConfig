// (18-12-2026) Almacenes del cliente interno: vienen cargados de GMAO y solo se consultan.
// Datos ficticios, coherentes con producto.md; no están en datos.xlsx.

export type AlmacenGmao = { id: string; nombre: string; ubicacion: string; descripcion: string; externalId: string; clase: string; tipo: string };

export const ALMACENES_GMAO: AlmacenGmao[] = [
  { id: "g1", nombre: "Almacén Central Beasain", ubicacion: "Beasain", descripcion: "Repuestos y componentes reparables de todas las flotas", externalId: "GMAO-ALM-0001", clase: "Almacén general", tipo: "Central" },
  { id: "g2", nombre: "Almacén Taller Irún", ubicacion: "Irún", descripcion: "Componentes en espera de reparación", externalId: "GMAO-ALM-0004", clase: "Taller", tipo: "Reparación" },
  { id: "g3", nombre: "Almacén Cocheras Zaragoza", ubicacion: "Zaragoza", descripcion: "Stock de mantenimiento preventivo del tranvía", externalId: "GMAO-ALM-0012", clase: "Almacén de mantenimiento", tipo: "Regional" },
  { id: "g4", nombre: "Almacén Cocheras Bilbao", ubicacion: "Bilbao", descripcion: "Repuestos de la Línea 1 de metro", externalId: "GMAO-ALM-0015", clase: "Almacén de mantenimiento", tipo: "Regional" },
  { id: "g5", nombre: "Depósito Vitoria-Gasteiz", ubicacion: "Vitoria-Gasteiz", descripcion: "Bogies y ejes montados en espera de envío", externalId: "GMAO-ALM-0021", clase: "Depósito", tipo: "Tránsito" },
  { id: "g6", nombre: "Almacén Zaragoza Plaza", ubicacion: "Zaragoza", descripcion: "Material de consumo y piezas de seguridad", externalId: "GMAO-ALM-0023", clase: "Almacén general", tipo: "Regional" },
  { id: "g7", nombre: "Almacén Logística Castejón", ubicacion: "Castejón", descripcion: "Componentes nuevos recibidos de proveedor", externalId: "GMAO-ALM-0030", clase: "Almacén general", tipo: "Proveedor" },
  { id: "g8", nombre: "Almacén Taller Beasain", ubicacion: "Beasain", descripcion: "Componentes reparados pendientes de montaje", externalId: "GMAO-ALM-0034", clase: "Taller", tipo: "Reparación" },
  { id: "g9", nombre: "Almacén Cocheras Sevilla", ubicacion: "Sevilla", descripcion: "Repuestos del metro de Sevilla", externalId: "GMAO-ALM-0041", clase: "Almacén de mantenimiento", tipo: "Regional" },
  { id: "g10", nombre: "Almacén Cocheras Granada", ubicacion: "Granada", descripcion: "Repuestos del metro ligero de Granada", externalId: "GMAO-ALM-0043", clase: "Almacén de mantenimiento", tipo: "Regional" },
  { id: "g11", nombre: "Depósito Bilbao Ariz", ubicacion: "Basauri", descripcion: "Unidades y componentes dados de baja", externalId: "GMAO-ALM-0050", clase: "Depósito", tipo: "Baja" },
  { id: "g12", nombre: "Almacén Tranvía Vitoria-Gasteiz", ubicacion: "Vitoria-Gasteiz", descripcion: "Stock de mantenimiento correctivo del tranvía", externalId: "GMAO-ALM-0052", clase: "Almacén de mantenimiento", tipo: "Regional" },
];
