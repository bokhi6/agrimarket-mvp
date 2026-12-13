import { useCallback, useEffect, useState } from "react";
import { Ctx, useRuta, ir } from "./ui.jsx";
import { obtenerProductor, sesionActual, cerrarSesion, restablecerDatos } from "./api.js";
import { Catalogo, Producto, PerfilPublico, Solicitar, Enviada, Seguimiento } from "./views/Consumidor.jsx";
import { Login, Registro, Panel, FormProducto, Solicitudes, Reportes, MiPerfil } from "./views/Productor.jsx";

// Rutas que exigen sesión de productor
const PRIVADAS = ["panel", "publicar", "editar", "solicitudes", "reportes", "mi-perfil"];

export default function App() {
  const ruta = useRuta();
  const [sesion, setSesion] = useState(sesionActual);
  const [yo, setYo] = useState(null);
  const [toast, setToast] = useState("");

  const avisar = useCallback((m) => {
    setToast(m);
    clearTimeout(avisar.t);
    avisar.t = setTimeout(() => setToast(""), 2800);
  }, []);

  const refrescarYo = useCallback(async () => {
    const id = sesionActual();
    setSesion(id);
    setYo(id ? await obtenerProductor(id) : null);
  }, []);
  useEffect(() => { refrescarYo(); }, [refrescarYo]);

  const salir = () => { cerrarSesion(); setSesion(null); setYo(null); avisar("Sesión cerrada"); ir("inicio"); };
  const reiniciar = async () => { await restablecerDatos(); await refrescarYo(); avisar("Datos de ejemplo restablecidos"); ir("inicio"); };

  const [r, p] = ruta;
  const necesitaSesion = PRIVADAS.includes(r) && !sesion;

  let vista;
  if (necesitaSesion) vista = <Login />;
  else switch (r) {
    case "producto": vista = <Producto id={p} />; break;
    case "productor": vista = <PerfilPublico id={p} />; break;
    case "solicitar": vista = <Solicitar id={p} />; break;
    case "enviada": vista = <Enviada codigo={p} />; break;
    case "seguimiento": vista = <Seguimiento codigo={p} />; break;
    case "vender": vista = sesion ? <Panel /> : <Login />; break;
    case "registro": vista = <Registro />; break;
    case "panel": vista = <Panel />; break;
    case "publicar": vista = <FormProducto />; break;
    case "editar": vista = <FormProducto id={p} />; break;
    case "solicitudes": vista = <Solicitudes />; break;
    case "reportes": vista = <Reportes />; break;
    case "mi-perfil": vista = <MiPerfil />; break;
    default: vista = <Catalogo />;
  }

  return (
    <Ctx.Provider value={{ ruta, sesion, yo, refrescarYo, salir, avisar, reiniciar }}>
      <div className="app">
        {vista}
        {toast && <div className="toast" role="status">{toast}</div>}
      </div>
    </Ctx.Provider>
  );
}
