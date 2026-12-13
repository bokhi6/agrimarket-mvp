import { useEffect, useState } from "react";
import { Marco, Foto, Avatar, Pill, Svg, Campo, attrsError, CampoCelular, ir, useApp } from "../ui.jsx";
import { catalogo, obtenerProducto, obtenerProductor, productosDe, enviarSolicitud, consultarSolicitud, misCodigos, ErrorApi } from "../api.js";
import { ICO, CATEGORIAS, DEPARTAMENTOS, pesos, publicadoHace, haceCuanto, cantUnidad, enlaceWhatsApp, celularBonito } from "../utils.js";

// El filtro se conserva al volver del detalle al catálogo
const filtro = { q: "", categoria: "Todas", depto: "Todos" };

// ---------- 01 · Catálogo con búsqueda y filtros (HU-06 · RF-06, RF-07) ----------
export function Catalogo() {
  const { sesion, reiniciar } = useApp();
  const [f, setF] = useState(filtro);
  const [lista, setLista] = useState(null);
  useEffect(() => {
    Object.assign(filtro, f);
    let vivo = true;
    catalogo(f).then((r) => vivo && setLista(r));
    return () => { vivo = false; };
  }, [f]);
  const cambiar = (k, v) => setF((x) => ({ ...x, [k]: v }));

  return (
    <Marco nav="cons">
      <div className="bienvenida">
        <b>Compre directo a quien cultiva.</b>
        <span className="sub">Usted ve el precio del productor, pide en un formulario corto y acuerdan la entrega por WhatsApp.</span>
      </div>
      <div className="catalogo">
      <aside className="filtros" aria-label="Búsqueda y filtros">
      <div className="buscar">
        <Svg html={ICO.lupa} />
        <label htmlFor="q" className="solo-lector">Buscar productos</label>
        <input id="q" type="search" placeholder="Buscar: tomate, papa, mora…" value={f.q} onChange={(e) => cambiar("q", e.target.value)} />
      </div>
      <div className="frec" aria-label="Búsquedas frecuentes">
        <span className="sub" style={{ fontSize: ".85rem" }}>Lo más buscado:</span>
        {["tomate", "papa", "mora"].map((x) => <button key={x} className="link" onClick={() => cambiar("q", x)}>{x}</button>)}
      </div>
      <div className="campo">
        <label htmlFor="f-dep" className="eti">Departamento</label>
        <select id="f-dep" value={f.depto} onChange={(e) => cambiar("depto", e.target.value)}>
          {["Todos", ...DEPARTAMENTOS].map((d) => <option key={d}>{d}</option>)}
        </select>
      </div>
      <div className="chips" role="group" aria-label="Categorías">
        {["Todas", ...Object.keys(CATEGORIAS)].map((c) => (
          <button key={c} className="chip" aria-pressed={c === f.categoria} onClick={() => cambiar("categoria", c)}>{c}</button>
        ))}
      </div>
      </aside>
      <section className="resultados" aria-label="Productos">
      {lista && (
        <p className="sub" style={{ fontSize: ".9rem" }} aria-live="polite">
          {lista.length} {lista.length === 1 ? "producto" : "productos"}{f.q.trim() ? ` para «${f.q.trim()}»` : ""} · más recientes primero
        </p>
      )}
      {!sesion && (
        <button className="vende" onClick={() => ir("registro")}>
          <span className="avatar" style={{ width: 44, height: 44 }}><Svg html={ICO.hoja} /></span>
          <span style={{ display: "grid" }}><b>¿Usted cultiva? Venda aquí sin intermediarios</b><span style={{ fontSize: ".9rem" }}>Cree su cuenta gratis en dos pasos</span></span>
        </button>
      )}
      {lista && (lista.length ? (
        <div className="grid">
          {lista.map((p) => (
            <button key={p.id} className="prod" onClick={() => ir("producto/" + p.id)}>
              <Foto producto={p} muni={p.productor.municipio} />
              <div className="info">
                <span className="nom">{p.nombre}</span>
                <span className="precio">{pesos(p.precio)} <small>/ {p.unidad}</small></span>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="vacio">
          <b>No encontramos productos con esos filtros.</b>
          <span className="sub">Pruebe con otra palabra o quite los filtros.</span>
          <button className="btn btn-s" onClick={() => setF({ q: "", categoria: "Todas", depto: "Todos" })}>Limpiar filtros</button>
        </div>
      ))}
      </section>
      </div>
      <p className="pie">
        AgriMarket · MVP académico · Los datos se guardan en este navegador.{" "}
        <button className="link" style={{ minHeight: 0, fontSize: "inherit" }} onClick={() => confirm("¿Restablecer los datos de ejemplo? Se borrará lo creado en este navegador.") && reiniciar()}>Restablecer datos de ejemplo</button>
      </p>
    </Marco>
  );
}

// ---------- 02 · Detalle de producto (HU-07 · RF-08) ----------
export function Producto({ id }) {
  const [p, setP] = useState(undefined);
  useEffect(() => { obtenerProducto(id).then(setP); }, [id]);
  if (p === undefined) return <Marco atras="inicio" titulo="Producto" />;
  if (!p || p.oculto) return <NoEncontrado />;
  const pr = p.productor;
  return (
    <Marco atras="inicio" titulo={p.categoria}>
      <div className="detalle">
      <Foto producto={p} clase="foto det-foto" />
      <div className="col-info">
      <div style={{ display: "grid", gap: 4 }}>
        <h2>{p.nombre}</h2>
        <span className="precio" style={{ fontSize: "1.5rem" }}>{pesos(p.precio)} <small>precio por {p.unidad}</small></span>
      </div>
      <dl className="datos">
        <dt>Disponible</dt><dd>{cantUnidad(p.cantidad, p.unidad)}</dd>
        <dt>Origen</dt><dd>{[pr.municipio, pr.depto].filter(Boolean).join(", ")}</dd>
        <dt>Publicado</dt><dd>{publicadoHace(p.creado)}</dd>
      </dl>
      <span className="eti">Quién lo cultiva</span>
      <button className="productor" onClick={() => ir("productor/" + pr.id)}>
        <Avatar productor={pr} />
        <span className="t"><b>{pr.nombre}</b><span className="sub" style={{ fontSize: ".9rem" }}>{pr.municipio || pr.depto} · Ver perfil y otros productos</span></span>
      </button>
      <div className="aviso">
        <b>¿Cómo funciona?</b>
        <span>Envía la solicitud, el productor la acepta y se ponen de acuerdo por WhatsApp en la entrega y el pago contra entrega.</span>
      </div>
      <div className="fijo">
        {p.cantidad > 0
          ? <button className="btn btn-p full" onClick={() => ir("solicitar/" + p.id)}>Solicitar este producto</button>
          : <div className="aviso amarillo">Este producto está agotado por ahora.</div>}
      </div>
      </div>
      </div>
    </Marco>
  );
}

// ---------- 02b · Perfil público del productor (HU-07 · RF-09) ----------
export function PerfilPublico({ id }) {
  const [pr, setPr] = useState(undefined);
  const [ps, setPs] = useState([]);
  useEffect(() => { obtenerProductor(id).then(setPr); productosDe(id).then((l) => setPs(l.filter((x) => x.cantidad > 0))); }, [id]);
  if (pr === undefined) return <Marco atras={true} titulo="Productor" />;
  if (!pr) return <NoEncontrado />;
  return (
    <Marco atras={true} titulo="Productor">
      <div className="perfil-cab" style={{ display: "flex", gap: 14, alignItems: "center" }}>
        <Avatar productor={pr} tam={64} />
        <div><h2 style={{ fontSize: "1.3rem" }}>{pr.nombre}</h2><span className="sub">{[pr.municipio, pr.depto].filter(Boolean).join(", ")}</span></div>
      </div>
      {pr.descripcion && <p style={{ margin: 0 }}>{pr.descripcion}</p>}
      <span className="eti">Productos activos ({ps.length})</span>
      <div className="grid">
        {ps.map((p) => (
          <button key={p.id} className="prod" onClick={() => ir("producto/" + p.id)}>
            <Foto producto={p} />
            <div className="info"><span className="nom">{p.nombre}</span><span className="precio">{pesos(p.precio)} <small>/ {p.unidad}</small></span></div>
          </button>
        ))}
      </div>
    </Marco>
  );
}

// ---------- 03 · Solicitud de compra sin cuenta (HU-08 · RF-10) ----------
export function Solicitar({ id }) {
  const [p, setP] = useState(undefined);
  const [d, setD] = useState({ cantidad: 1, nombre: "", celular: "", mensaje: "", autoriza: false });
  const [err, setErr] = useState({});
  const [enviando, setEnviando] = useState(false);
  useEffect(() => { obtenerProducto(id).then(setP); }, [id]);
  if (p === undefined) return <Marco atras={"producto/" + id} titulo="Solicitud de compra" />;
  if (!p) return <NoEncontrado />;
  const set = (k) => (v) => setD((x) => ({ ...x, [k]: v }));

  async function enviar(e) {
    e.preventDefault();
    setEnviando(true);
    try {
      const s = await enviarSolicitud({ productoId: p.id, ...d });
      ir("enviada/" + s.codigo);
    } catch (ex) {
      if (!(ex instanceof ErrorApi)) throw ex;
      setErr({ [ex.campo || "general"]: ex.message });
      document.getElementById(ex.campo === "autoriza" ? "s-autoriza" : "s-" + ex.campo)?.focus();
    } finally { setEnviando(false); }
  }

  return (
    <Marco atras={"producto/" + id} titulo="Solicitud de compra" ancho="estrecho">
      <div className="item" style={{ border: "1px solid var(--borde)", borderRadius: "var(--r)" }}>
        <Foto producto={p} clase="mini" />
        <div className="t"><b>{p.nombre}</b><span className="sub" style={{ fontSize: ".9rem" }}>{pesos(p.precio)} por {p.unidad} · {p.productor.nombre}</span></div>
      </div>
      <form className="pila" noValidate onSubmit={enviar}>
        <Campo id="s-cantidad" label="¿Cuánto necesita?" error={err.cantidad}>
          {/* Mismos botones − y + del formulario de publicar (hallazgo H3: consistencia y menos escritura en el celular) */}
          <div className="paso">
            <button type="button" className="ico-btn" onClick={() => set("cantidad")(Math.max(1, (Number(d.cantidad) || 0) - 1))} aria-label="Restar uno">−</button>
            <input {...attrsError("s-cantidad", err.cantidad)} type="number" inputMode="numeric" min="1" max={p.cantidad} value={d.cantidad} onChange={(e) => set("cantidad")(e.target.value)} />
            <button type="button" className="ico-btn" onClick={() => set("cantidad")(Math.min(p.cantidad, (Number(d.cantidad) || 0) + 1))} aria-label="Sumar uno">+</button>
          </div>
          <span className="ayuda">Unidad: <b>{p.unidad}</b> · máximo {p.cantidad}</span>
        </Campo>
        {Number(d.cantidad) > 0 && <p className="sub" style={{ marginTop: -8 }}>Total estimado: <b>{pesos(Number(d.cantidad) * p.precio)}</b></p>}
        <Campo id="s-nombre" label="Su nombre" error={err.nombre}>
          <input {...attrsError("s-nombre", err.nombre)} autoComplete="name" placeholder="Ej.: Camila Torres" value={d.nombre} onChange={(e) => set("nombre")(e.target.value)} />
        </Campo>
        <CampoCelular id="s-celular" valor={d.celular} setValor={set("celular")} error={err.celular} ayuda="Solo lo verá este productor, para coordinar la entrega." />
        <Campo id="s-mensaje" label="Mensaje (opcional)">
          <textarea id="s-mensaje" placeholder="Ej.: ¿Me lo puede llevar el sábado?" value={d.mensaje} onChange={(e) => set("mensaje")(e.target.value)} />
        </Campo>
        <label className="check">
          <input id="s-autoriza" type="checkbox" checked={d.autoriza} onChange={(e) => set("autoriza")(e.target.checked)} aria-invalid={err.autoriza ? "true" : undefined} />
          Autorizo el tratamiento de mis datos para gestionar esta solicitud (Ley 1581 de 2012).
        </label>
        {err.autoriza && <span className="err" role="alert">{err.autoriza}</span>}
        {err.general && <div className="aviso rojo" role="alert">{err.general}</div>}
        <div className="aviso amarillo"><span>No paga nada ahora. El pago se acuerda con el productor al recibir.</span></div>
        <button className="btn btn-p full" type="submit" disabled={enviando}>{enviando ? "Enviando…" : "Enviar solicitud"}</button>
      </form>
    </Marco>
  );
}

// ---------- 04 · Solicitud enviada con código de seguimiento ----------
export function Enviada({ codigo }) {
  const [s, setS] = useState(undefined);
  useEffect(() => { consultarSolicitud(codigo).then(setS); }, [codigo]);
  if (s === undefined) return <Marco nav="cons" />;
  if (!s) return <NoEncontrado />;
  const enlace = location.href.replace(/#.*$/, "") + "#/seguimiento/" + s.codigo;
  return (
    <Marco nav="cons" ancho="estrecho">
      <div className="ok-grande">
        <span className="circ"><Svg html={ICO.check} /></span>
        <h2>Solicitud enviada</h2>
        <p className="sub">{s.productor.nombre} recibió su pedido de <b>{cantUnidad(s.cantidad, s.unidad)}</b> de {s.nombreProducto.toLowerCase()}.</p>
      </div>
      <div className="aviso">
        <span className="eti">Código de seguimiento</span>
        <b className="codigo">{s.codigo}</b>
        <span style={{ fontSize: ".9rem" }}>Guárdelo. Con este código o con el enlace puede ver si el productor ya respondió.</span>
        <button className="link" style={{ justifySelf: "start" }} onClick={() => navigator.clipboard?.writeText(enlace).then(() => alert("Enlace copiado"))}>Copiar enlace de seguimiento</button>
      </div>
      <button className="btn btn-p full" onClick={() => ir("seguimiento/" + s.codigo)}>Ver estado de mi pedido</button>
      <button className="btn btn-t full" onClick={() => ir("inicio")}>Seguir comprando</button>
    </Marco>
  );
}

// ---------- 05 · Seguimiento del pedido con enlace único (HU-10 · RF-14) ----------
export function Seguimiento({ codigo }) {
  const [s, setS] = useState(undefined);
  const [mias, setMias] = useState([]);
  const [buscar, setBuscar] = useState("");
  useEffect(() => {
    setS(undefined);
    if (codigo) consultarSolicitud(codigo).then(setS);
    else Promise.all(misCodigos().map(consultarSolicitud)).then((l) => setMias(l.filter(Boolean)));
  }, [codigo]);

  if (!codigo) {
    return (
      <Marco nav="cons" ancho="medio">
        <h2>Mis pedidos</h2>
        <form className="fila" onSubmit={(e) => { e.preventDefault(); buscar.trim() && ir("seguimiento/" + buscar.trim().toUpperCase()); }} style={{ alignItems: "end" }}>
          <Campo id="buscar-cod" label="Consultar con código"><input id="buscar-cod" placeholder="AG-XXXXX" value={buscar} onChange={(e) => setBuscar(e.target.value)} /></Campo>
          <button className="btn btn-s" style={{ flex: "none" }}>Consultar</button>
        </form>
        {mias.length ? (
          <div className="lista">
            {mias.map((x) => (
              <button key={x.codigo} className="item" style={{ background: "none", border: 0, borderBottom: "1px solid var(--borde)", font: "inherit", color: "inherit", textAlign: "left", cursor: "pointer" }} onClick={() => ir("seguimiento/" + x.codigo)}>
                <span className="t"><b>{cantUnidad(x.cantidad, x.unidad)} de {x.nombreProducto.toLowerCase()}</b><span className="sub" style={{ fontSize: ".85rem" }}>{x.codigo} · {x.productor.nombre} · {haceCuanto(x.creado)}</span></span>
                <Pill estado={x.estado} />
              </button>
            ))}
          </div>
        ) : (
          <div className="vacio">
            <b>Aún no ha enviado solicitudes desde este celular.</b>
            <span className="sub">Cuando pida un producto, aquí verá si el productor la aceptó.</span>
            <button className="btn btn-p" onClick={() => ir("inicio")}>Ver productos</button>
          </div>
        )}
      </Marco>
    );
  }
  if (s === undefined) return <Marco atras="seguimiento" titulo="Pedido" />;
  if (!s) return (
    <Marco atras="seguimiento" titulo="Pedido">
      <div className="vacio"><b>No encontramos el pedido {codigo}.</b><span className="sub">Revise que el código esté bien escrito.</span></div>
    </Marco>
  );
  const respondida = s.estado !== "pendiente";
  const pasos = [["Enviada", true, s.creado], ["Vista por el productor", respondida, s.respondido], [s.estado === "rechazada" ? "Rechazada" : "Aceptada", respondida, s.respondido]];
  const msg = `Hola ${s.productor.nombre}, le escribo por mi pedido ${s.codigo} en AgriMarket: ${cantUnidad(s.cantidad, s.unidad)} de ${s.nombreProducto}. ¿Cuándo podemos coordinar la entrega?`;
  return (
    <Marco atras="seguimiento" titulo="Seguimiento" ancho="estrecho">
      <div style={{ display: "grid", gap: 4 }}>
        <span className="eti">Pedido {s.codigo}</span>
        <h2>{cantUnidad(s.cantidad, s.unidad)} de {s.nombreProducto.toLowerCase()}</h2>
        <span className="sub">Total acordado: {pesos(s.total)} · pago contra entrega</span>
      </div>
      <Pill estado={s.estado} />
      <ol className="linea-t">
        {pasos.map(([t, on, f]) => <li key={t} className={on ? "on" : ""}><span>{t}{on && f ? <span className="sub" style={{ fontSize: ".85rem" }}> · {haceCuanto(f)}</span> : null}</span></li>)}
      </ol>
      {s.estado === "aceptada" && (
        <>
          <div className="aviso"><b>{s.productor.nombre} aceptó su pedido.</b><span>Escríbale para acordar la entrega y el pago. Celular: <b>{celularBonito(s.productor.celular)}</b></span></div>
          <a className="btn btn-wa full" href={enlaceWhatsApp(s.productor.celular, msg)} target="_blank" rel="noopener"><Svg html={ICO.wa} />Escribir por WhatsApp</a>
        </>
      )}
      {s.estado === "rechazada" && (
        <>
          <div className="aviso amarillo">El productor no puede atender este pedido. Busque otro productor con el mismo producto.</div>
          <button className="btn btn-p full" onClick={() => ir("inicio")}>Buscar otro productor</button>
        </>
      )}
      {s.estado === "pendiente" && (
        <>
          <div className="aviso amarillo">El productor aún no responde. Normalmente responden el mismo día.</div>
          <button className="btn btn-t full" onClick={() => consultarSolicitud(codigo).then(setS)}>Actualizar estado</button>
        </>
      )}
    </Marco>
  );
}

function NoEncontrado() {
  return (
    <Marco atras="inicio" titulo="">
      <div className="vacio"><b>No encontramos lo que busca.</b><span className="sub">Puede que ya no esté disponible.</span><button className="btn btn-p" onClick={() => ir("inicio")}>Ir al catálogo</button></div>
    </Marco>
  );
}
