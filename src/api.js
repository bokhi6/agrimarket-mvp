// Capa de datos de AgriMarket.
// Expone funciones asíncronas con la misma forma que tendría una API REST (registrar, publicar, solicitar...),
// de modo que la interfaz no sabe dónde viven los datos. En este MVP la persistencia es localStorage;
// reemplazar este archivo por llamadas fetch() a un servidor no exige cambiar las vistas.
import { semilla } from "./seed.js";
import { celularValido, soloDigitos, cantUnidad } from "./utils.js";

const CLAVE = "agrimarket-mvp:v1";
const CLAVE_SESION = "agrimarket-mvp:sesion";
const CLAVE_MIS = "agrimarket-mvp:mis-solicitudes";

let db = null;

export class ErrorApi extends Error {
  constructor(mensaje, campo) { super(mensaje); this.campo = campo; }
}

const espera = (ms = 120) => new Promise((r) => setTimeout(r, ms)); // simula la latencia de red

async function cargar() {
  if (db) return db;
  const crudo = localStorage.getItem(CLAVE);
  if (crudo) {
    try { db = JSON.parse(crudo); return db; } catch { /* datos dañados: se vuelve a sembrar */ }
  }
  db = await semilla(hashClave);
  guardar();
  return db;
}

function guardar() {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(db));
  } catch (e) {
    throw new ErrorApi("No hay espacio para guardar más datos en este navegador. Use fotos más livianas o restablezca los datos de ejemplo.");
  }
}

// RNF-04: la contraseña se guarda como resumen PBKDF2-SHA256 con sal aleatoria, nunca en texto plano.
export async function hashClave(clave, salHex) {
  const sal = salHex ? hexABytes(salHex) : crypto.getRandomValues(new Uint8Array(16));
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(clave), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: sal, iterations: 100000 }, base, 256);
  return { sal: bytesAHex(sal), hash: bytesAHex(new Uint8Array(bits)) };
}
const bytesAHex = (b) => [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
const hexABytes = (h) => new Uint8Array(h.match(/../g).map((x) => parseInt(x, 16)));

const nuevoId = (lista) => lista.reduce((m, x) => Math.max(m, x.id), 0) + 1;
function nuevoCodigo() {
  const letras = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let c;
  do { c = "AG-" + Array.from(crypto.getRandomValues(new Uint8Array(5)), (n) => letras[n % letras.length]).join(""); }
  while (db.solicitudes.some((s) => s.codigo === c));
  return c;
}
const publico = (p) => { if (!p) return null; const { hash, sal, ...resto } = p; return resto; };
const texto = (v, max = 200) => String(v ?? "").trim().slice(0, max);

// ---------- Sesión del productor ----------
export function sesionActual() {
  return Number(localStorage.getItem(CLAVE_SESION) || sessionStorage.getItem(CLAVE_SESION)) || null;
}
function abrirSesion(id, mantener) {
  cerrarSesion();
  (mantener ? localStorage : sessionStorage).setItem(CLAVE_SESION, String(id));
}
export function cerrarSesion() {
  localStorage.removeItem(CLAVE_SESION);
  sessionStorage.removeItem(CLAVE_SESION);
}

// ---------- Productores (HU-01, HU-02, HU-03) ----------
export async function registrarProductor({ nombre, celular, clave, autoriza }) {
  await cargar(); await espera();
  nombre = texto(nombre, 80);
  if (!nombre) throw new ErrorApi("Escriba su nombre.", "nombre");
  if (!celularValido(celular)) throw new ErrorApi("Escriba un celular de 10 números.", "celular");
  if (String(clave || "").length < 8) throw new ErrorApi("La contraseña debe tener al menos 8 caracteres.", "clave");
  if (!autoriza) throw new ErrorApi("Debe aceptar el tratamiento de sus datos para crear la cuenta.", "autoriza"); // RNF-05, antes de guardar datos
  const cel = soloDigitos(celular);
  if (db.productores.some((p) => p.celular === cel))
    throw new ErrorApi("Este celular ya tiene una cuenta. Inicie sesión con él.", "celular");
  const { sal, hash } = await hashClave(clave);
  const p = { id: nuevoId(db.productores), nombre, celular: cel, sal, hash, depto: "Cundinamarca", municipio: "", descripcion: "", foto: null, autorizaDatos: new Date().toISOString(), creado: new Date().toISOString() };
  db.productores.push(p);
  guardar();
  abrirSesion(p.id, true);
  return publico(p);
}

export async function iniciarSesion({ celular, clave, mantener }) {
  await cargar(); await espera();
  const p = db.productores.find((x) => x.celular === soloDigitos(celular));
  // HU-02: el mensaje no revela cuál de los dos datos falló
  const fallo = new ErrorApi("El celular o la contraseña no coinciden. Revise e intente de nuevo.");
  if (!p) throw fallo;
  const { hash } = await hashClave(String(clave || ""), p.sal);
  if (hash !== p.hash) throw fallo;
  abrirSesion(p.id, mantener);
  return publico(p);
}

export async function obtenerProductor(id) {
  await cargar();
  return publico(db.productores.find((p) => p.id === Number(id)));
}

export async function actualizarPerfil(id, { depto, municipio, descripcion, foto }) {
  await cargar(); await espera();
  const p = db.productores.find((x) => x.id === id);
  if (!p) throw new ErrorApi("Sesión no válida.");
  p.depto = texto(depto, 40) || p.depto;
  p.municipio = texto(municipio, 60);
  p.descripcion = texto(descripcion, 300);
  if (foto !== undefined) p.foto = foto;
  guardar();
  return publico(p);
}

// ---------- Productos (HU-04, HU-05, HU-06, HU-07) ----------
function conProductor(prod) {
  const p = db.productores.find((x) => x.id === prod.productorId);
  return { ...prod, productor: publico(p) };
}

export async function catalogo({ q = "", categoria = "Todas", depto = "Todos" } = {}) {
  await cargar(); await espera(60);
  const t = q.trim().toLowerCase();
  return db.productos
    .filter((p) => !p.oculto && p.cantidad > 0)
    .map(conProductor)
    .filter((p) => categoria === "Todas" || p.categoria === categoria)
    .filter((p) => depto === "Todos" || p.productor.depto === depto)
    .filter((p) => !t || p.nombre.toLowerCase().includes(t) || p.tipo.includes(t) || (p.productor.municipio || "").toLowerCase().includes(t))
    .sort((a, b) => b.creado.localeCompare(a.creado)); // RF-06: del más reciente al más antiguo
}

export async function obtenerProducto(id) {
  await cargar();
  const p = db.productos.find((x) => x.id === Number(id));
  return p ? conProductor(p) : null;
}

export async function productosDe(productorId, { incluirOcultos = false } = {}) {
  await cargar();
  return db.productos
    .filter((p) => p.productorId === Number(productorId) && (incluirOcultos || !p.oculto))
    .sort((a, b) => b.creado.localeCompare(a.creado));
}

function validarProducto(d) {
  const nombre = texto(d.nombre, 60);
  if (!d.tipo) throw new ErrorApi("Elija qué producto va a vender.", "tipo");
  if (!nombre) throw new ErrorApi("Escriba el nombre del producto.", "nombre");
  const precio = Math.round(Number(d.precio));
  if (!(precio > 0)) throw new ErrorApi("El precio debe ser mayor que cero.", "precio"); // HU-04 criterio 2
  const cantidad = Math.round(Number(d.cantidad));
  if (!(cantidad >= 0)) throw new ErrorApi("La cantidad no puede ser negativa.", "cantidad");
  return { nombre, precio, cantidad };
}

export async function publicarProducto(productorId, datos) {
  await cargar(); await espera();
  const { nombre, precio, cantidad } = validarProducto(datos);
  if (cantidad < 1) throw new ErrorApi("Indique al menos 1 unidad disponible.", "cantidad");
  const p = { id: nuevoId(db.productos), productorId, tipo: datos.tipo, categoria: datos.categoria, nombre, precio, unidad: datos.unidad, cantidad, foto: datos.foto || null, oculto: false, creado: new Date().toISOString() };
  db.productos.push(p);
  guardar();
  return p;
}

export async function editarProducto(productorId, id, datos) {
  await cargar(); await espera();
  const p = db.productos.find((x) => x.id === Number(id) && x.productorId === productorId);
  if (!p) throw new ErrorApi("No encontramos ese producto.");
  const { nombre, precio, cantidad } = validarProducto(datos);
  Object.assign(p, { tipo: datos.tipo, categoria: datos.categoria, nombre, precio, unidad: datos.unidad, cantidad });
  if (datos.foto !== undefined) p.foto = datos.foto;
  guardar();
  return p;
}

export async function alternarOculto(productorId, id) {
  await cargar();
  const p = db.productos.find((x) => x.id === Number(id) && x.productorId === productorId);
  if (!p) throw new ErrorApi("No encontramos ese producto.");
  p.oculto = !p.oculto;
  guardar();
  return p;
}

export async function eliminarProducto(productorId, id) {
  await cargar();
  const i = db.productos.findIndex((x) => x.id === Number(id) && x.productorId === productorId);
  if (i < 0) throw new ErrorApi("No encontramos ese producto.");
  if (db.solicitudes.some((s) => s.productoId === Number(id) && s.estado === "pendiente"))
    throw new ErrorApi("Tiene solicitudes pendientes de este producto. Respóndalas o mejor ocúltelo.");
  db.productos.splice(i, 1);
  guardar();
}

// ---------- Solicitudes de compra (HU-08, HU-09, HU-10) ----------
export async function enviarSolicitud({ productoId, cantidad, nombre, celular, mensaje, autoriza }) {
  await cargar(); await espera();
  const prod = db.productos.find((p) => p.id === Number(productoId) && !p.oculto);
  if (!prod) throw new ErrorApi("Este producto ya no está disponible.");
  const cant = Math.round(Number(cantidad));
  if (!(cant >= 1)) throw new ErrorApi("Indique una cantidad mayor que cero.", "cantidad");
  if (cant > prod.cantidad) throw new ErrorApi(`El productor tiene disponible máximo ${cantUnidad(prod.cantidad, prod.unidad)}.`, "cantidad"); // HU-08 criterio 2
  nombre = texto(nombre, 80);
  if (!nombre) throw new ErrorApi("Escriba su nombre para que el productor sepa quién pide.", "nombre");
  if (!celularValido(celular)) throw new ErrorApi("Escriba un celular de 10 números.", "celular");
  if (!autoriza) throw new ErrorApi("Debe aceptar la autorización para enviar la solicitud.", "autoriza"); // HU-08 criterio 3
  const s = {
    codigo: nuevoCodigo(), productoId: prod.id, productorId: prod.productorId,
    nombreProducto: prod.nombre, unidad: prod.unidad, precioUnitario: prod.precio,
    cantidad: cant, cliente: nombre, celular: soloDigitos(celular), mensaje: texto(mensaje, 300),
    estado: "pendiente", creado: new Date().toISOString(), respondido: null,
  };
  db.solicitudes.push(s);
  guardar();
  const mias = misCodigos();
  localStorage.setItem(CLAVE_MIS, JSON.stringify([s.codigo, ...mias.filter((c) => c !== s.codigo)].slice(0, 20)));
  return s;
}

export function misCodigos() {
  try { return JSON.parse(localStorage.getItem(CLAVE_MIS)) || []; } catch { return []; }
}

// RF-14: el consumidor consulta su solicitud con el código. RNF-05: solo ve el celular del productor si este aceptó.
export async function consultarSolicitud(codigo) {
  await cargar(); await espera(60);
  const s = db.solicitudes.find((x) => x.codigo === String(codigo || "").trim().toUpperCase());
  if (!s) return null;
  const pr = db.productores.find((p) => p.id === s.productorId);
  return {
    codigo: s.codigo, estado: s.estado, cantidad: s.cantidad, unidad: s.unidad, nombreProducto: s.nombreProducto,
    total: s.cantidad * s.precioUnitario, creado: s.creado, respondido: s.respondido, productoId: s.productoId,
    productor: { nombre: pr?.nombre, municipio: pr?.municipio, celular: s.estado === "aceptada" ? pr?.celular : null },
  };
}

export async function solicitudesRecibidas(productorId) {
  await cargar(); await espera(60);
  return db.solicitudes
    .filter((s) => s.productorId === productorId)
    .sort((a, b) => b.creado.localeCompare(a.creado)); // HU-09 criterio 1
}

export async function responderSolicitud(productorId, codigo, aceptar) {
  await cargar(); await espera();
  const s = db.solicitudes.find((x) => x.codigo === codigo && x.productorId === productorId);
  if (!s) throw new ErrorApi("No encontramos esa solicitud.");
  if (s.estado !== "pendiente") throw new ErrorApi("Esta solicitud ya fue respondida.");
  if (aceptar) {
    const prod = db.productos.find((p) => p.id === s.productoId);
    if (prod) {
      if (prod.cantidad < s.cantidad) throw new ErrorApi(`Solo le quedan ${cantUnidad(prod.cantidad, prod.unidad)}. Actualice la cantidad o rechace el pedido.`);
      prod.cantidad -= s.cantidad; // el inventario se descuenta al aceptar
    }
  }
  s.estado = aceptar ? "aceptada" : "rechazada";
  s.respondido = new Date().toISOString();
  guardar();
  return s;
}

export async function reporte(productorId) {
  await cargar();
  const sols = db.solicitudes.filter((s) => s.productorId === productorId);
  const aceptadas = sols.filter((s) => s.estado === "aceptada");
  const porProducto = {};
  sols.forEach((s) => { porProducto[s.nombreProducto] = (porProducto[s.nombreProducto] || 0) + 1; });
  return {
    recibidas: sols.length,
    aceptadas: aceptadas.length,
    pendientes: sols.filter((s) => s.estado === "pendiente").length,
    total: aceptadas.reduce((a, s) => a + s.cantidad * s.precioUnitario, 0),
    tasaRespuesta: sols.length ? Math.round((sols.filter((s) => s.estado !== "pendiente").length / sols.length) * 100) : 0,
    porProducto: Object.entries(porProducto).map(([nombre, n]) => ({ nombre, n })).sort((a, b) => b.n - a.n),
  };
}

export async function restablecerDatos() {
  localStorage.removeItem(CLAVE);
  localStorage.removeItem(CLAVE_MIS);
  cerrarSesion();
  db = null;
  await cargar();
}
