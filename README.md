# AgriMarket · MVP funcional

Plataforma web que conecta a pequeños productores agrícolas con consumidores que quieren comprar productos frescos de forma directa, sin intermediarios y sin pago en línea. Este repositorio contiene el producto mínimo viable (MVP) desarrollado en la Actividad 3 de la asignatura *Análisis y diseño de sistemas* de la Corporación Universitaria Iberoamericana.

- **Autor:** Anthony Rolando Daza Ortiz (trabajo individual)
- **Docente:** Tatiana Cabrera
- **Demo en línea:** https://bokhi6.github.io/agrimarket-mvp/
- **Diseño en Figma:** https://www.figma.com/design/am0doqwhLpOSymDvWOgRbb
- **User flow en FigJam:** https://www.figma.com/board/WP8AtISVEQDl15hP0txPsc

## Funcionalidad principal

El MVP cubre el ciclo completo definido en la Actividad 1: **un productor publica un producto, un consumidor lo pide y el productor responde.**

| Rol | Qué puede hacer | Historias |
|---|---|---|
| Consumidor (sin cuenta) | Buscar por texto, categoría y departamento; ver el detalle del producto y el perfil del productor; enviar una solicitud de compra; consultar el estado con su código o enlace de seguimiento; escribir por WhatsApp cuando el productor acepta | HU-06, HU-07, HU-08, HU-10 |
| Productor (con cuenta) | Registrarse en dos pasos con celular y contraseña; iniciar y cerrar sesión; completar su perfil con municipio, foto y descripción; publicar, editar, ocultar y eliminar productos con foto; aceptar o rechazar solicitudes; escribir al comprador por WhatsApp con un mensaje prellenado; ver reportes de venta | HU-01 a HU-05, HU-09 |

### Reglas de negocio

- No se puede pedir más de la cantidad disponible; el inventario se descuenta cuando el productor acepta.
- El precio debe ser mayor que cero y la etiqueta del campo cambia a «Precio por» más la unidad elegida.
- Los productos ocultos o agotados no aparecen en el catálogo.
- El celular del productor solo se muestra al consumidor cuando la solicitud fue aceptada; el del consumidor solo lo ve el productor que recibe la solicitud (Ley 1581 de 2012).
- El pago y la entrega se acuerdan por fuera de la plataforma.

## Trazabilidad con los requisitos

| Requisito | Dónde se cumple |
|---|---|
| RF-01, RF-02 | `views/Productor.jsx` → `Registro`, `Login`; `api.js` → `registrarProductor`, `iniciarSesion` |
| RF-03 | `FormPerfil`, `MiPerfil`; `api.js` → `actualizarPerfil` |
| RF-04, RF-05 | `FormProducto`, `Panel`; `api.js` → `publicarProducto`, `editarProducto`, `alternarOculto`, `eliminarProducto` |
| RF-06, RF-07 | `views/Consumidor.jsx` → `Catalogo`; `api.js` → `catalogo` |
| RF-08, RF-09 | `Producto`, `PerfilPublico` |
| RF-10 | `Solicitar`; `api.js` → `enviarSolicitud` |
| RF-11, RF-12, RF-13 | `Solicitudes`; `api.js` → `solicitudesRecibidas`, `responderSolicitud`; `utils.js` → `enlaceWhatsApp` |
| RF-14 | `Enviada`, `Seguimiento` (ruta `#/seguimiento/AG-XXXXX`) |
| RNF-02 | Diseño adaptable: una columna desde 360 px en celular; desde 760 px (tablet y PC) menú superior, catálogo con filtros laterales, detalle en dos columnas y formularios centrados (`styles.css`, `ui.jsx` → `Marco`) |
| RNF-03 | `utils.js` → `comprimirFoto` deja cada foto en 200 KB o menos |
| RNF-04 | Contraseñas con PBKDF2-SHA256 y sal aleatoria (`api.js` → `hashClave`); validación de todas las entradas en la capa de datos; GitHub Pages sirve el sitio por HTTPS |
| RNF-05 | Casilla de autorización obligatoria; visibilidad restringida de los celulares |
| RNF-07 | Texto de 16 px, botones de 48 px, foco visible color maíz, contrastes WCAG AA |
| RNF-08 | Código versionado en Git; separación entre presentación (`views/`, `ui.jsx`), lógica y datos (`api.js`) |

## Tecnología y arquitectura

- **Frontend:** React 18 + Vite 6, HTML semántico y CSS con variables (los mismos tokens del UI Kit de Figma).
- **Capa de datos:** `src/api.js` expone funciones asíncronas con la forma de una API REST (`catalogo`, `enviarSolicitud`, `responderSolicitud`…). En este MVP los datos persisten en el `localStorage` del navegador; para pasar a un servidor real basta con reemplazar ese archivo por llamadas `fetch()`, sin cambiar las vistas.
- **Despliegue:** cada cambio en `main` se compila y se publica en GitHub Pages con GitHub Actions (`.github/workflows/deploy.yml`).

```
src/
├── main.jsx            # punto de entrada
├── App.jsx             # rutas por hash y sesión del productor
├── api.js              # capa de datos: validación, persistencia, cifrado de contraseñas
├── seed.js             # datos de ejemplo
├── utils.js            # formato, plurales, WhatsApp, compresión de fotos, íconos
├── ui.jsx              # marco común, campos accesibles y componentes compartidos
├── styles.css          # guía de estilos (UI Kit de la Actividad 2)
└── views/
    ├── Consumidor.jsx  # 01 Catálogo · 02 Detalle y perfil · 03 Solicitud · 04 Enviada · 05 Seguimiento
    └── Productor.jsx   # 06 Login · 07–08 Registro · 09 Panel · 10 Publicar/editar · 11 Solicitudes · 12 Reportes
```

## Instalación y ejecución

Requisitos: [Node.js](https://nodejs.org/) 18 o superior.

```bash
git clone https://github.com/bokhi6/agrimarket-mvp.git
cd agrimarket-mvp
npm install
npm run dev
```

Abra la dirección que muestra la consola (por defecto `http://localhost:5173`). Para generar la versión de producción: `npm run build`.

## Cuenta de demostración

| Rol | Celular | Contraseña |
|---|---|---|
| Productora (Rosa Elvira, Ventaquemada) | 310 555 0123 | cosecha2026 |
| Productor (Jairo, Cota) | 311 555 0456 | cosecha2026 |

El consumidor no necesita cuenta. Al pie del catálogo hay un botón para restablecer los datos de ejemplo.

## Limitaciones conocidas

- Los datos se guardan en el navegador de cada persona: un pedido hecho en un celular no llega a la cuenta del productor abierta en otro dispositivo. La siguiente iteración reemplaza `api.js` por una API con base de datos en la nube.
- Las fotos se guardan comprimidas dentro del navegador, que tiene un límite aproximado de 5 MB.
- No incluye pagos en línea, logística de entregas ni calificaciones (fuera del alcance del MVP).
