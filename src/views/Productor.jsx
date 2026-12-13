import { useEffect, useState } from "react";
import { Marco, Foto, Pill, Svg, Campo, attrsError, CampoCelular, ir, useApp } from "../ui.jsx";
import {
  iniciarSesion, registrarProductor, actualizarPerfil, productosDe, obtenerProducto, publicarProducto, editarProducto,
  alternarOculto, eliminarProducto, solicitudesRecibidas, responderSolicitud, reporte, ErrorApi,
} from "../api.js";
import { ICO, ILU, UNIDADES, DEPARTAMENTOS, pesos, capital, categoriaDe, haceCuanto, cantUnidad, enlaceWhatsApp, celularBonito, comprimirFoto, pesoKB } from "../utils.js";

// Ejecuta una llamada a la API y convierte su error en mensajes por campo
function useEnvio() {
  const [err, setErr] = useState({});
  const [ocupado, setOcupado] = useState(false);
  async function enviar(fn, prefijo) {
    setOcupado(true); setErr({});
    try { return await fn(); }
    catch (ex) {
      if (!(ex instanceof ErrorApi)) throw ex;
      setErr({ [ex.campo || "general"]: ex.message });
      if (ex.campo) document.getElementById(prefijo + ex.campo)?.focus();
      return null;
    } finally { setOcupado(false); }
  }
  return { err, setErr, ocupado, enviar };
}

// ---------- 06 · Login (HU-02 · RF-02) ----------
export function Login() {
  const { refrescarYo, avisar, ruta } = useApp();
  const [d, setD] = useState({ celular: "", clave: "", mantener: true });
  const [ver, setVer] = useState(false);
  const { err, ocupado, enviar } = useEnvio();
  async function entrar(e) {
    e.preventDefault();
    const p = await enviar(() => iniciarSesion(d), "l-");
    if (p) { await refrescarYo(); avisar(`Bienvenido, ${p.nombre.split(" ")[0]}`); if (ruta[0] === "vender" || ruta[0] === "inicio") ir("panel"); }
  }
  return (
    <Marco atras="inicio" titulo="Productor" ancho="estrecho">
      <div style={{ display: "grid", gap: 6 }}><h2>Entrar a mi espacio de venta</h2><p className="sub">Publique sus productos y responda pedidos.</p></div>
      <form className="pila" noValidate onSubmit={entrar}>
        <CampoCelular id="l-celular" valor={d.celular} setValor={(v) => setD({ ...d, celular: v })} />
        <Campo id="l-clave" label="Contraseña">
          <div className="pass">
            <input id="l-clave" type={ver ? "text" : "password"} autoComplete="current-password" value={d.clave} onChange={(e) => setD({ ...d, clave: e.target.value })} />
            <button type="button" className="link" onClick={() => setVer(!ver)} aria-label={ver ? "Ocultar la contraseña" : "Mostrar la contraseña"}>{ver ? "Ocultar" : "Mostrar"}</button>
          </div>
        </Campo>
        <label className="check"><input type="checkbox" checked={d.mantener} onChange={(e) => setD({ ...d, mantener: e.target.checked })} /> Mantener mi sesión iniciada en este celular</label>
        {err.general && <span className="err" role="alert">{err.general}</span>}
        <button className="btn btn-p full" type="submit" disabled={ocupado}>{ocupado ? "Entrando…" : "Entrar"}</button>
      </form>
      <div className="separa"><span>¿Es la primera vez que vende aquí?</span></div>
      <button className="btn btn-s full" onClick={() => ir("registro")}>Crear cuenta de productor gratis</button>
      <div className="aviso"><span className="eti">Cuenta de demostración</span><span>Celular <b>310 555 0123</b> · contraseña <b>cosecha2026</b></span></div>
    </Marco>
  );
}

// ---------- 07–08 · Registro en dos pasos (HU-01, HU-03 · RF-01, RF-03) ----------
export function Registro() {
  const { refrescarYo, avisar, sesion, yo } = useApp();
  const [paso, setPaso] = useState(sesion ? 2 : 1);
  const [d, setD] = useState({ nombre: "", celular: "", clave: "", autoriza: false });
  const { err, ocupado, enviar } = useEnvio();
  async function paso1(e) {
    e.preventDefault();
    const p = await enviar(() => registrarProductor(d), "r-");
    if (p) { await refrescarYo(); setPaso(2); }
  }
  if (paso === 1) return (
    <Marco atras="vender" titulo="Paso 1 de 2" ancho="estrecho">
      <div className="pasos" aria-hidden="true"><span className="on" /><span /></div>
      <div style={{ display: "grid", gap: 6 }}><h2>Cree su cuenta</h2><p className="sub">Solo tres datos. Lo demás puede completarlo después.</p></div>
      <form className="pila" noValidate onSubmit={paso1}>
        <Campo id="r-nombre" label="Nombre completo" error={err.nombre}>
          <input {...attrsError("r-nombre", err.nombre)} autoComplete="name" value={d.nombre} onChange={(e) => setD({ ...d, nombre: e.target.value })} />
        </Campo>
        <CampoCelular id="r-celular" valor={d.celular} setValor={(v) => setD({ ...d, celular: v })} error={err.celular} ayuda="Los compradores lo contactarán por aquí, por WhatsApp." />
        <Campo id="r-clave" label="Contraseña" ayuda="Mínimo 8 caracteres." error={err.clave}>
          <input {...attrsError("r-clave", err.clave)} type="password" autoComplete="new-password" value={d.clave} onChange={(e) => setD({ ...d, clave: e.target.value })} />
        </Campo>
        <label className="check">
          <input id="r-autoriza" type="checkbox" checked={d.autoriza} onChange={(e) => setD({ ...d, autoriza: e.target.checked })} aria-invalid={err.autoriza ? "true" : undefined} />
          Acepto el tratamiento de mis datos personales (Ley 1581 de 2012).
        </label>
        {err.autoriza && <span className="err" role="alert">{err.autoriza}</span>}
        {err.general && <span className="err" role="alert">{err.general}</span>}
        <button className="btn btn-p full" type="submit" disabled={ocupado}>{ocupado ? "Creando…" : "Continuar"}</button>
      </form>
      <p className="sub" style={{ textAlign: "center" }}>¿Ya tiene cuenta? <button className="link" onClick={() => ir("vender")}>Entrar</button></p>
    </Marco>
  );
  return <FormPerfil titulo="Paso 2 de 2" encabezado="Su finca" pasos inicial={yo} alGuardar={() => { avisar("Cuenta creada. Ya puede publicar."); ir("panel"); }} omitir={() => { avisar("Cuenta creada. Puede completar su perfil después."); ir("panel"); }} />;
}

// ---------- Perfil del productor (HU-03) ----------
export function MiPerfil() {
  const { yo, avisar } = useApp();
  if (!yo) return <Marco atras="panel" titulo="Mi perfil" />;
  return <FormPerfil titulo="Mi perfil" encabezado="Mi perfil" inicial={yo} alGuardar={() => { avisar("Perfil actualizado"); ir("panel"); }} />;
}

function FormPerfil({ titulo, encabezado, pasos, inicial, alGuardar, omitir }) {
  const { sesion, refrescarYo } = useApp();
  const [d, setD] = useState({ depto: inicial?.depto || "Cundinamarca", municipio: inicial?.municipio || "", descripcion: inicial?.descripcion || "", foto: inicial?.foto || null });
  const { err, setErr, ocupado, enviar } = useEnvio();
  async function guardar(e) {
    e.preventDefault();
    const p = await enviar(() => actualizarPerfil(sesion, d), "pf-");
    if (p) { await refrescarYo(); alGuardar(); }
  }
  return (
    <Marco atras="panel" titulo={titulo} ancho="estrecho">
      {pasos && <div className="pasos" aria-hidden="true"><span className="on" /><span className="on" /></div>}
      <div style={{ display: "grid", gap: 6 }}><h2>{encabezado}</h2><p className="sub">Esto ayuda a que los compradores confíen en usted.</p></div>
      <form className="pila" noValidate onSubmit={guardar}>
        <div className="fila">
          <Campo id="pf-depto" label="Departamento"><select id="pf-depto" value={d.depto} onChange={(e) => setD({ ...d, depto: e.target.value })}>{DEPARTAMENTOS.map((x) => <option key={x}>{x}</option>)}</select></Campo>
          <Campo id="pf-municipio" label="Municipio"><input id="pf-municipio" placeholder="Ej.: Cota" value={d.municipio} onChange={(e) => setD({ ...d, municipio: e.target.value })} /></Campo>
        </div>
        <SubirFoto etiqueta="Foto de perfil (opcional)" texto="Toque para subir una foto suya o de su cultivo" foto={d.foto} setFoto={(f) => setD({ ...d, foto: f })} setError={(m) => setErr({ general: m })} />
        <Campo id="pf-desc" label="¿Qué cultiva? (opcional)"><textarea id="pf-desc" placeholder="Ej.: Papa y arveja, cosecha cada 3 meses" value={d.descripcion} onChange={(e) => setD({ ...d, descripcion: e.target.value })} /></Campo>
        {err.general && <div className="aviso rojo" role="alert">{err.general}</div>}
        <button className="btn btn-p full" type="submit" disabled={ocupado}>{pasos ? "Crear mi cuenta" : "Guardar cambios"}</button>
        {omitir && <button className="btn btn-t full" type="button" onClick={omitir}>Completar después</button>}
      </form>
    </Marco>
  );
}

// Carga de foto con compresión automática a 200 KB o menos (RNF-03)
function SubirFoto({ etiqueta, texto, foto, setFoto, setError }) {
  const [info, setInfo] = useState("");
  async function elegir(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      const dato = await comprimirFoto(f);
      setFoto(dato);
      setInfo(`Foto lista: ${Math.round(f.size / 1024)} KB → ${pesoKB(dato)} KB`);
    } catch (ex) { setError(ex.message); }
  }
  return (
    <div className="campo">
      <span className="lbl">{etiqueta}</span>
      <label className="subir">
        <input type="file" accept="image/*" onChange={elegir} aria-label={etiqueta} />
        {foto ? <img src={foto} alt="Vista previa" /> : <span>{texto}<br /><span style={{ fontSize: ".85rem" }}>Se comprime automáticamente para cargar rápido</span></span>}
      </label>
      {info && <span className="ayuda">{info}</span>}
      {foto && <button type="button" className="link" style={{ justifySelf: "start" }} onClick={() => { setFoto(null); setInfo(""); }}>Quitar foto</button>}
    </div>
  );
}

// ---------- 09 · Panel principal del productor (HU-05 · RF-05) ----------
export function Panel() {
  const { sesion, yo, salir, avisar } = useApp();
  const [mios, setMios] = useState([]);
  const [sols, setSols] = useState([]);
  const cargar = () => { productosDe(sesion, { incluirOcultos: true }).then(setMios); solicitudesRecibidas(sesion).then(setSols); };
  useEffect(cargar, [sesion]);
  const pend = sols.filter((s) => s.estado === "pendiente").length;
  async function ocultar(p) { const r = await alternarOculto(sesion, p.id); avisar(r.oculto ? "Producto oculto del catálogo" : "Producto visible otra vez"); cargar(); }
  return (
    <Marco nav="prod" ancho="medio">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
        <div><span className="eti">Panel del productor</span><h2>Hola, {yo?.nombre.split(" ")[0]}</h2></div>
        <div style={{ display: "flex", gap: 6 }}>
          <button className="ico-btn" onClick={() => ir("mi-perfil")} aria-label="Editar mi perfil" title="Mi perfil"><Svg html={ICO.user} /></button>
          <button className="ico-btn" onClick={salir} aria-label="Cerrar sesión" title="Cerrar sesión"><Svg html={ICO.salir} /></button>
        </div>
      </div>
      {yo && !yo.municipio && <button className="aviso" onClick={() => ir("mi-perfil")}><b>Complete su perfil</b><span>Agregue su municipio y una foto para generar confianza.</span></button>}
      <div className="kpis">
        <button className="kpi" onClick={() => ir("solicitudes")}><b style={{ color: "var(--alerta)" }}>{pend}</b><span>por responder</span></button>
        <div className="kpi"><b>{mios.filter((p) => !p.oculto).length}</b><span>publicados</span></div>
        <button className="kpi" onClick={() => ir("reportes")}><b>{sols.filter((s) => s.estado === "aceptada").length}</b><span>ventas</span></button>
      </div>
      {pend > 0 && <button className="aviso amarillo" onClick={() => ir("solicitudes")}><b>Tiene {pend} {pend === 1 ? "pedido nuevo" : "pedidos nuevos"}</b><span>Tóquelo para responder.</span></button>}
      <button className="btn btn-p full" onClick={() => ir("publicar")}><Svg html={ICO.mas} />Publicar producto</button>
      <h3>Mis productos</h3>
      <div className="lista">
        {mios.length ? mios.map((p) => (
          <div className="item" key={p.id}>
            <div style={{ opacity: p.oculto ? 0.45 : 1 }}><Foto producto={p} clase="mini" /></div>
            <div className="t">
              <b>{p.nombre}</b>
              <span className="sub" style={{ fontSize: ".85rem" }}>{pesos(p.precio)} / {p.unidad} · {p.cantidad} disp.</span>
              {p.oculto && <span className="oculto-tag">Oculto: no aparece en el catálogo</span>}
              {!p.oculto && p.cantidad === 0 && <span className="oculto-tag">Agotado: actualice la cantidad</span>}
            </div>
            <button className="ico-btn" onClick={() => ir("editar/" + p.id)} aria-label={`Editar ${p.nombre}`} title="Editar"><Svg html={ICO.edit} /></button>
            <button className="ico-btn" onClick={() => ocultar(p)} aria-label={`${p.oculto ? "Mostrar" : "Ocultar"} ${p.nombre}`} title={p.oculto ? "Mostrar" : "Ocultar"}><Svg html={p.oculto ? ICO.ojoNo : ICO.ojo} /></button>
          </div>
        )) : <div className="item">Aún no tiene productos. Publique el primero.</div>}
      </div>
      {mios.length > 0 && <p className="sub" style={{ fontSize: ".85rem" }}>Para eliminar un producto, ábralo con el botón de editar.</p>}
    </Marco>
  );
}

// ---------- 10 · Publicar y editar producto (HU-04, HU-05 · RF-04, RF-05) ----------
export function FormProducto({ id }) {
  const { sesion, avisar } = useApp();
  const editando = Boolean(id);
  const [d, setD] = useState({ tipo: "", nombre: "", unidad: "kilo", precio: "", cantidad: 10, foto: null });
  const [auto, setAuto] = useState(true);
  const [cargado, setCargado] = useState(!editando);
  const { err, setErr, ocupado, enviar } = useEnvio();
  useEffect(() => {
    if (!editando) return;
    obtenerProducto(id).then((p) => {
      if (!p || p.productorId !== sesion) { ir("panel"); return; }
      setD({ tipo: p.tipo, nombre: p.nombre, unidad: p.unidad, precio: p.precio, cantidad: p.cantidad, foto: p.foto });
      setAuto(false); setCargado(true);
    });
  }, [id]);

  const set = (k, v) => setD((x) => ({ ...x, [k]: v }));
  function elegirTipo(t) {
    // Mejora de la prueba de usabilidad (T4): el nombre se llena solo al elegir el producto
    setD((x) => ({ ...x, tipo: t, nombre: auto || !x.nombre.trim() ? capital(t) : x.nombre }));
    setAuto(true);
  }
  async function guardar(e) {
    e.preventDefault();
    const datos = { ...d, categoria: categoriaDe(d.tipo) };
    const r = await enviar(() => (editando ? editarProducto(sesion, id, datos) : publicarProducto(sesion, datos)), "p-");
    if (r) { avisar(editando ? "Cambios guardados" : "Publicado. Ya aparece en el catálogo."); ir("panel"); }
  }
  async function borrar() {
    if (!confirm(`¿Eliminar «${d.nombre}»? Esta acción no se puede deshacer.`)) return;
    try { await eliminarProducto(sesion, id); avisar("Producto eliminado"); ir("panel"); } catch (ex) { setErr({ general: ex.message }); }
  }
  if (!cargado) return <Marco atras="panel" titulo="Editar producto" />;
  return (
    <Marco atras="panel" titulo={editando ? "Editar producto" : "Nuevo producto"} ancho="estrecho">
      <div style={{ display: "grid", gap: 6 }}><h2>{editando ? "Editar producto" : "Publicar producto"}</h2><p className="sub">{editando ? "Los cambios se ven de inmediato en el catálogo." : "Toma menos de tres minutos."}</p></div>
      <form className="pila" noValidate onSubmit={guardar}>
        <Campo id="p-tipo" label="¿Qué va a vender?" error={err.tipo}>
          <select {...attrsError("p-tipo", err.tipo)} value={d.tipo} onChange={(e) => elegirTipo(e.target.value)}>
            <option value="" disabled>Elija un producto</option>
            {Object.keys(ILU).map((t) => <option key={t} value={t}>{capital(t)}</option>)}
          </select>
        </Campo>
        <Campo id="p-nombre" label="Nombre que verán los compradores" ayuda="Puede dejarlo así o agregar la variedad, por ejemplo «pastusa»." error={err.nombre}>
          <input {...attrsError("p-nombre", err.nombre)} placeholder="Se llena solo al elegir el producto" value={d.nombre} onChange={(e) => { set("nombre", e.target.value); setAuto(false); }} />
        </Campo>
        <Campo id="p-unidad" label="Unidad de venta">
          <select id="p-unidad" value={d.unidad} onChange={(e) => set("unidad", e.target.value)}>{UNIDADES.map((u) => <option key={u}>{u}</option>)}</select>
        </Campo>
        {/* HU-04 criterio 3: la etiqueta dice «Precio por» seguida de la unidad elegida */}
        <Campo id="p-precio" label={`Precio por ${d.unidad}`} error={err.precio}>
          <input {...attrsError("p-precio", err.precio)} type="number" inputMode="numeric" min="1" placeholder="$" value={d.precio} onChange={(e) => set("precio", e.target.value)} />
        </Campo>
        <Campo id="p-cantidad" label="Cantidad disponible" error={err.cantidad}>
          <div className="paso">
            <button type="button" className="ico-btn" onClick={() => set("cantidad", Math.max(0, (Number(d.cantidad) || 0) - 1))} aria-label="Restar uno">−</button>
            <input {...attrsError("p-cantidad", err.cantidad)} type="number" inputMode="numeric" min="0" value={d.cantidad} onChange={(e) => set("cantidad", e.target.value)} />
            <button type="button" className="ico-btn" onClick={() => set("cantidad", (Number(d.cantidad) || 0) + 1)} aria-label="Sumar uno">+</button>
          </div>
        </Campo>
        <SubirFoto etiqueta="Foto" texto="Toque para tomar o subir una foto" foto={d.foto} setFoto={(f) => set("foto", f)} setError={(m) => setErr({ general: m })} />
        {err.general && <div className="aviso rojo" role="alert">{err.general}</div>}
        <button className="btn btn-p full" type="submit" disabled={ocupado}>{ocupado ? "Guardando…" : editando ? "Guardar cambios" : "Publicar"}</button>
        {editando && <button className="btn btn-peligro full" type="button" onClick={borrar}>Eliminar producto</button>}
      </form>
    </Marco>
  );
}

// ---------- 11 · Bandeja de solicitudes (HU-09 · RF-11, RF-12, RF-13) ----------
export function Solicitudes() {
  const { sesion, yo, avisar } = useApp();
  const [sols, setSols] = useState(null);
  const [ultima, setUltima] = useState(null);
  const [error, setError] = useState("");
  const cargar = () => solicitudesRecibidas(sesion).then(setSols);
  useEffect(() => { cargar(); }, [sesion]);
  const msgWa = (s) => `Hola ${s.cliente}, soy ${yo?.nombre} de AgriMarket. Acepté su pedido ${s.codigo}: ${cantUnidad(s.cantidad, s.unidad)} de ${s.nombreProducto}, total ${pesos(s.cantidad * s.precioUnitario)}. ¿Cuándo y dónde le entrego?`;
  async function responder(s, aceptar) {
    if (!aceptar && !confirm(`¿Rechazar el pedido de ${s.cliente}?`)) return;
    setError("");
    try {
      const r = await responderSolicitud(sesion, s.codigo, aceptar);
      setUltima(aceptar ? r : null);
      if (!aceptar) avisar("Solicitud rechazada");
      cargar();
    } catch (ex) { setError(ex.message); }
  }
  return (
    <Marco nav="prod" ancho="medio">
      <div style={{ display: "grid", gap: 4 }}><span className="eti">Bandeja</span><h2>Solicitudes de compra</h2></div>
      {error && <div className="aviso rojo" role="alert">{error}</div>}
      {ultima && (
        <div className="aviso" role="status">
          <b>Pedido {ultima.codigo} aceptado.</b>
          <span>Ahora escríbale a {ultima.cliente} para acordar la entrega.</span>
          <a className="btn btn-wa full" href={enlaceWhatsApp(ultima.celular, msgWa(ultima))} target="_blank" rel="noopener"><Svg html={ICO.wa} />Escribir por WhatsApp</a>
        </div>
      )}
      {sols && (sols.length ? <div className="bandeja">{sols.map((s) => (
        <article className="sol" key={s.codigo}>
          <div className="cab"><b>{s.cliente}</b><Pill estado={s.estado} /></div>
          <span>{cantUnidad(s.cantidad, s.unidad)} de <b>{s.nombreProducto.toLowerCase()}</b> · {pesos(s.cantidad * s.precioUnitario)}</span>
          {s.mensaje && <span className="sub" style={{ fontStyle: "italic" }}>«{s.mensaje}»</span>}
          <span className="sub" style={{ fontSize: ".85rem" }}>{s.codigo} · {haceCuanto(s.creado)}</span>
          {s.estado === "pendiente" && (
            <div className="acc">
              <button className="btn btn-p" onClick={() => responder(s, true)}>Aceptar</button>
              <button className="btn btn-peligro" onClick={() => responder(s, false)}>Rechazar</button>
            </div>
          )}
          {s.estado === "aceptada" && (
            <a className="btn btn-wa" href={enlaceWhatsApp(s.celular, msgWa(s))} target="_blank" rel="noopener"><Svg html={ICO.wa} />WhatsApp · {celularBonito(s.celular)}</a>
          )}
        </article>
      ))}</div> : (
        <div className="vacio"><b>Aún no tiene solicitudes.</b><span className="sub">Cuando un comprador pida uno de sus productos, aparecerá aquí.</span></div>
      ))}
    </Marco>
  );
}

// ---------- 12 · Reportes de venta ----------
export function Reportes() {
  const { sesion } = useApp();
  const [r, setR] = useState(null);
  useEffect(() => { reporte(sesion).then(setR); }, [sesion]);
  if (!r) return <Marco nav="prod" />;
  const max = Math.max(1, ...r.porProducto.map((x) => x.n));
  return (
    <Marco nav="prod" ancho="medio">
      <div style={{ display: "grid", gap: 4 }}><span className="eti">Resumen</span><h2>Reportes de venta</h2></div>
      <div className="aviso">
        <span className="eti">Ventas acordadas</span>
        <b style={{ fontFamily: "var(--f-display)", fontSize: "1.8rem", fontVariantNumeric: "tabular-nums" }}>{pesos(r.total)}</b>
        <span style={{ fontSize: ".9rem" }}>{r.aceptadas} {r.aceptadas === 1 ? "pedido aceptado" : "pedidos aceptados"}, sin comisión de intermediarios.</span>
      </div>
      <div className="kpis">
        <div className="kpi"><b>{r.recibidas}</b><span>solicitudes recibidas</span></div>
        <div className="kpi"><b>{r.pendientes}</b><span>por responder</span></div>
        <div className="kpi"><b>{r.tasaRespuesta}%</b><span>respondidas</span></div>
      </div>
      <h3>Solicitudes por producto</h3>
      <div className="barras">
        {r.porProducto.length ? r.porProducto.map((x) => (
          <div className="barra-r" key={x.nombre}>
            <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{x.nombre}</span>
            <span className="pista" role="img" aria-label={`${x.n} solicitudes`}><i style={{ width: `${(x.n / max) * 100}%` }} /></span>
            <span className="n">{x.n}</span>
          </div>
        )) : <span className="sub">Sin datos todavía.</span>}
      </div>
      <p className="sub" style={{ fontSize: ".85rem" }}>Los montos son lo acordado en las solicitudes aceptadas; el pago se hace por fuera de la plataforma.</p>
    </Marco>
  );
}
