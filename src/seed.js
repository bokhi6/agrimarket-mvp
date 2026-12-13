// Datos de ejemplo para que el MVP se pueda recorrer desde el primer momento.
// Cuenta de demostración del productor: celular 310 555 0123, contraseña cosecha2026.
export const CLAVE_DEMO = "cosecha2026";

const haceDias = (d, h = 0) => new Date(Date.now() - d * 864e5 - h * 36e5).toISOString();

export async function semilla(hashClave) {
  const productores = [
    { id: 1, nombre: "Rosa Elvira Suárez", celular: "3105550123", depto: "Boyacá", municipio: "Ventaquemada", descripcion: "Cultivo papa y arveja en 2 hectáreas desde hace 30 años." },
    { id: 2, nombre: "Jairo Pinzón", celular: "3115550456", depto: "Cundinamarca", municipio: "Cota", descripcion: "Hortalizas frescas, cosecha de la semana." },
    { id: 3, nombre: "Asociación Frutos de Silvania", celular: "3125550789", depto: "Cundinamarca", municipio: "Silvania", descripcion: "12 familias productoras de mora y fresa." },
    { id: 4, nombre: "Luz Marina Rojas", celular: "3135550321", depto: "Boyacá", municipio: "Tunja", descripcion: "Huerta familiar, sin químicos fuertes." },
  ];
  for (const p of productores) {
    Object.assign(p, await hashClave(CLAVE_DEMO), { foto: null, creado: haceDias(30) });
  }
  const productos = [
    [1, "tomate", "Verduras", "Tomate chonto", 3200, "kilo", 120, 2, 1],
    [2, "papa", "Tubérculos", "Papa pastusa", 85000, "bulto (50 kg)", 30, 1, 2],
    [3, "mora", "Frutas", "Mora de Castilla", 6500, "kilo", 40, 3, 1],
    [4, "lechuga", "Verduras", "Lechuga crespa", 2000, "unidad", 80, 2, 0],
    [5, "arveja", "Granos", "Arveja verde", 7000, "kilo", 25, 1, 3],
    [6, "fresa", "Frutas", "Fresa", 9000, "kilo", 35, 3, 2],
    [7, "tomate", "Verduras", "Tomate de aliño", 2800, "kilo", 60, 4, 4],
    [8, "zanahoria", "Verduras", "Zanahoria", 1900, "kilo", 90, 4, 1],
  ].map(([id, tipo, categoria, nombre, precio, unidad, cantidad, productorId, dias]) => ({
    id, tipo, categoria, nombre, precio, unidad, cantidad, productorId, foto: null, oculto: false, creado: haceDias(dias, id),
  }));
  const sol = (codigo, productoId, cliente, celular, cantidad, mensaje, estado, dias, horas) => {
    const p = productos.find((x) => x.id === productoId);
    return {
      codigo, productoId, productorId: p.productorId, nombreProducto: p.nombre, unidad: p.unidad, precioUnitario: p.precio,
      cantidad, cliente, celular, mensaje, estado, creado: haceDias(dias, horas), respondido: estado === "pendiente" ? null : haceDias(dias, horas - 1),
    };
  };
  const solicitudes = [
    sol("AG-K7Q2M", 5, "Carlos Méndez", "3105550142", 10, "¿La puedo recoger el viernes?", "pendiente", 0, 2),
    sol("AG-R4T8P", 2, "Restaurante El Fogón", "3155550198", 2, "", "pendiente", 0, 5),
    sol("AG-H3N6W", 2, "Martha Gómez", "3015550110", 1, "", "aceptada", 1, 3),
    sol("AG-B9X5D", 5, "Andrés Ríos", "3205550177", 4, "", "rechazada", 3, 2),
    sol("AG-M2C7V", 1, "Camila Torres", "3005550101", 5, "Para el sábado, por favor.", "aceptada", 2, 1),
  ];
  return { version: 1, productores, productos, solicitudes };
}
