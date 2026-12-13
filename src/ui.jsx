import { createContext, useContext, useEffect, useState } from "react";
import { ICO, ILU, celularValido } from "./utils.js";

// ---------- Navegación por hash (#/producto/3), funciona en GitHub Pages sin configurar el servidor ----------
const leerRuta = () => (location.hash.replace(/^#\/?/, "") || "inicio").split("/");
export function useRuta() {
  const [ruta, setRuta] = useState(leerRuta);
  useEffect(() => {
    const f = () => { setRuta(leerRuta()); window.scrollTo(0, 0); };
    window.addEventListener("hashchange", f);
    return () => window.removeEventListener("hashchange", f);
  }, []);
  return ruta;
}
export const ir = (ruta) => { location.hash = "/" + ruta; };

// ---------- Contexto de la aplicación: sesión del productor y mensajes ----------
export const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

export const Svg = ({ html, ...p }) => <span style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: html }} {...p} />;

export function Foto({ producto, muni, clase = "foto" }) {
  const [fondo, svg] = ILU[producto.tipo] || ILU.tomate;
  return (
    <div className={clase} style={{ background: fondo }}>
      {producto.foto ? <img src={producto.foto} alt={`Foto de ${producto.nombre}`} /> : <Svg html={svg} />}
      {muni && <span className="muni">{muni}</span>}
    </div>
  );
}

export function Avatar({ productor, tam = 48 }) {
  const ini = (productor?.nombre || "?").split(/\s+/).map((x) => x[0]).slice(0, 2).join("").toUpperCase();
  return (
    <span className="avatar" style={{ width: tam, height: tam, fontSize: tam > 56 ? "1.3rem" : undefined }}>
      {productor?.foto ? <img src={productor.foto} alt="" /> : ini}
    </span>
  );
}

export function Pill({ estado }) {
  if (estado === "pendiente") return <span className="pill p-pend">Pendiente</span>;
  if (estado === "aceptada") return <span className="pill p-ok">Aceptada</span>;
  return <span className="pill p-no">Rechazada</span>;
}

// ---------- Marco común: barra superior, contenido y navegación inferior (layouts A, B y C) ----------
// En celular: barra con «Volver» o con la marca, y menú inferior.
// En tablet y PC (desde 760 px): barra superior con todo el menú y el contenido con un ancho máximo
// según el tipo de pantalla: "ancho" (listados), "medio" (panel, bandeja) o "estrecho" (formularios).
export function Marco({ atras, titulo, nav, ancho = "ancho", children }) {
  const { sesion, ruta, salir } = useApp();
  const actual = ruta[0];
  const volver = () => (atras === true ? history.back() : ir(atras));
  const Boton = ({ r, i, t }) => (
    <button onClick={() => ir(r)} aria-current={actual === r ? "page" : undefined}>
      <Svg html={ICO[i]} />{t}
    </button>
  );
  const Enlace = ({ r, t, activo = [r] }) => (
    <button className="nav-pc-btn" onClick={() => ir(r)} aria-current={activo.includes(actual) ? "page" : undefined}>{t}</button>
  );
  return (
    <>
      <header className="barra barra-pc">
        <button className="marca" onClick={() => ir("inicio")} aria-label="AgriMarket, ir al catálogo"><Svg html={ICO.hoja} />AgriMarket</button>
        <nav className="nav-pc" aria-label="Menú principal">
          <Enlace r="inicio" t="Catálogo" activo={["inicio", "producto", "productor", "solicitar"]} />
          <Enlace r="seguimiento" t="Mis pedidos" activo={["seguimiento", "enviada"]} />
          {sesion && <>
            <span className="nav-pc-sep" aria-hidden="true" />
            <Enlace r="panel" t="Mi panel" activo={["panel", "publicar", "editar", "mi-perfil"]} />
            <Enlace r="solicitudes" t="Solicitudes" />
            <Enlace r="reportes" t="Reportes" />
          </>}
        </nav>
        <div className="der">
          {sesion
            ? <button className="btn btn-t chico" onClick={salir}>Cerrar sesión</button>
            : <button className="btn btn-s chico" onClick={() => ir("vender")}>Vender aquí</button>}
        </div>
      </header>
      {atras ? (
        <header className="barra barra-movil">
          <button className="atras" onClick={volver} aria-label="Volver"><Svg html={ICO.atras} />Volver</button>
          <span className="eti" style={{ marginLeft: "auto" }}>{titulo}</span>
        </header>
      ) : (
        <header className="barra barra-movil">
          <button className="marca" onClick={() => ir("inicio")} aria-label="AgriMarket, ir al catálogo"><Svg html={ICO.hoja} />AgriMarket</button>
          <div className="der">
            {sesion
              ? <button className="btn btn-t chico" onClick={() => ir("panel")}>Mi panel</button>
              : <button className="btn btn-s chico" onClick={() => ir("vender")}>Vender aquí</button>}
          </div>
        </header>
      )}
      <main className={`contenido vista ${ancho}`} key={ruta.join("/")}>
        {atras && <button className="atras volver-pc" onClick={volver}><Svg html={ICO.atras} />Volver{titulo ? <span className="eti" style={{ marginLeft: 8 }}>· {titulo}</span> : null}</button>}
        {children}
      </main>
      {nav === "cons" && (
        <nav className="nav" aria-label="Menú">
          <Boton r="inicio" i="casa" t="Catálogo" />
          <Boton r="seguimiento" i="lista" t="Mis pedidos" />
          <Boton r={sesion ? "panel" : "vender"} i="user" t="Vender" />
        </nav>
      )}
      {nav === "prod" && (
        <nav className="nav" aria-label="Menú del productor">
          <Boton r="panel" i="casa" t="Inicio" />
          <Boton r="solicitudes" i="bandeja" t="Solicitudes" />
          <Boton r="reportes" i="chart" t="Reportes" />
        </nav>
      )}
    </>
  );
}

// ---------- Campos de formulario accesibles: etiqueta asociada, ayuda y error anunciado ----------
export function Campo({ id, label, ayuda, error, children }) {
  return (
    <div className="campo">
      <label htmlFor={id}>{label}</label>
      {children}
      {ayuda && <span className="ayuda" id={id + "-ayuda"}>{ayuda}</span>}
      {error && <span className="err" id={id + "-err"} role="alert">{error}</span>}
    </div>
  );
}
export const attrsError = (id, error) => ({ id, "aria-invalid": error ? "true" : undefined, "aria-describedby": error ? id + "-err" : undefined });

export function CampoCelular({ id, valor, setValor, error, ayuda }) {
  return (
    <Campo id={id} label="Celular" ayuda={ayuda} error={error}>
      <input {...attrsError(id, error)} type="tel" inputMode="tel" autoComplete="tel" placeholder="Ej.: 300 123 4567" value={valor} onChange={(e) => setValor(e.target.value)} />
    </Campo>
  );
}
export { celularValido };
