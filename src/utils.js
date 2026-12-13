export const pesos = (n) => "$" + Math.round(n).toLocaleString("es-CO");
export const soloDigitos = (v) => String(v ?? "").replace(/\D/g, "");
export const celularValido = (v) => /^3\d{9}$/.test(soloDigitos(v));
export const celularBonito = (v) => soloDigitos(v).replace(/^(\d{3})(\d{3})(\d{4})$/, "$1 $2 $3");
export const iniciales = (nombre = "") => nombre.split(/\s+/).filter(Boolean).map((x) => x[0]).slice(0, 2).join("").toUpperCase();
// "1 kilo", "5 kilos", "2 bultos (50 kg)", "3 unidades"
export function cantUnidad(n, unidad) {
  n = Number(n);
  if (n === 1) return `1 ${unidad}`;
  const [u, ...resto] = unidad.split(" ");
  const pl = /[aeiou]$/.test(u) ? u + "s" : u + "es";
  return [n, pl, ...resto].join(" ");
}
export const capital = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export function haceCuanto(iso) {
  const min = Math.round((Date.now() - new Date(iso)) / 60000);
  if (min < 1) return "ahora";
  if (min < 60) return `hace ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `hace ${h} h`;
  const d = Math.round(h / 24);
  return d === 1 ? "ayer" : `hace ${d} días`;
}
export function publicadoHace(iso) {
  const d = Math.floor((Date.now() - new Date(iso)) / 864e5);
  return d <= 0 ? "hoy" : d === 1 ? "ayer" : `hace ${d} días`;
}

// RF-13: enlace a WhatsApp con mensaje prellenado sobre la solicitud
export const enlaceWhatsApp = (celular, mensaje) => `https://wa.me/57${soloDigitos(celular)}?text=${encodeURIComponent(mensaje)}`;

// RNF-03: cada foto queda en 200 KB o menos. Se reduce a 900 px de lado mayor y se baja la calidad JPEG hasta cumplir.
export function comprimirFoto(archivo, maxLado = 900, maxBytes = 200 * 1024) {
  return new Promise((resolve, reject) => {
    if (!archivo.type.startsWith("image/")) return reject(new Error("El archivo debe ser una imagen."));
    const img = new Image();
    const url = URL.createObjectURL(archivo);
    img.onload = () => {
      URL.revokeObjectURL(url);
      let lado = maxLado, calidad = 0.82, dato;
      const canvas = document.createElement("canvas");
      do {
        const escala = Math.min(1, lado / Math.max(img.width, img.height));
        canvas.width = Math.round(img.width * escala);
        canvas.height = Math.round(img.height * escala);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        dato = canvas.toDataURL("image/jpeg", calidad);
        if (calidad > 0.5) calidad -= 0.1; else lado = Math.round(lado * 0.8);
      } while (dato.length * 0.75 > maxBytes && lado > 200);
      resolve(dato);
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("No se pudo leer la imagen.")); };
    img.src = url;
  });
}
export const pesoKB = (dataUrl) => Math.round((dataUrl.length * 0.75) / 1024);

export const CATEGORIAS = { Verduras: ["tomate", "lechuga", "zanahoria", "cebolla"], "Tubérculos": ["papa"], Frutas: ["mora", "fresa"], Granos: ["arveja"] };
export const categoriaDe = (tipo) => Object.keys(CATEGORIAS).find((c) => CATEGORIAS[c].includes(tipo)) || "Verduras";
export const UNIDADES = ["kilo", "libra", "bulto (50 kg)", "arroba", "canastilla", "unidad"];
export const DEPARTAMENTOS = ["Cundinamarca", "Boyacá"];

export const ICO = {
  hoja: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19c0-8 5-13 14-14 0 9-5 14-13 14"/><path d="M5 19l7-7"/></svg>',
  lupa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
  atras: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
  casa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
  lista: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1.2" fill="currentColor"/><circle cx="4.5" cy="12" r="1.2" fill="currentColor"/><circle cx="4.5" cy="18" r="1.2" fill="currentColor"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6" stroke-linecap="round"/></svg>',
  mas: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></svg>',
  bandeja: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 13l3-8h12l3 8v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="M3 13h5l1 2h6l1-2h5"/></svg>',
  chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  wa: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>',
  edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
  ojo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  ojoNo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2 12s4-7 10-7c2 0 3.8.8 5.2 1.8M22 12s-4 7-10 7c-2 0-3.8-.8-5.2-1.8"/><path d="M4 4l16 16"/></svg>',
  salir: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h11"/></svg>',
};

// Ilustraciones propias por tipo de producto: se usan cuando el productor aún no sube foto
export const ILU = {
  tomate: ["#F6DCD6", '<svg viewBox="0 0 64 64"><circle cx="32" cy="36" r="20" fill="#D9442E"/><path d="M32 16c-6 0-10 3-12 6 4-1 8 0 12 2 4-2 8-3 12-2-2-3-6-6-12-6z" fill="#3D7A3A"/></svg>'],
  papa: ["#EFE3D2", '<svg viewBox="0 0 64 64"><ellipse cx="32" cy="34" rx="22" ry="15" fill="#B88A4F"/><circle cx="24" cy="30" r="1.8" fill="#7A5A30"/><circle cx="38" cy="36" r="1.8" fill="#7A5A30"/><circle cx="30" cy="40" r="1.5" fill="#7A5A30"/></svg>'],
  mora: ["#E9DDEA", '<svg viewBox="0 0 64 64"><g fill="#4B2058"><circle cx="26" cy="32" r="7"/><circle cx="38" cy="32" r="7"/><circle cx="32" cy="42" r="7"/><circle cx="32" cy="24" r="6"/></g><path d="M32 18l-4-6M32 18l5-5" stroke="#3D7A3A" stroke-width="3" stroke-linecap="round"/></svg>'],
  lechuga: ["#E0EFD9", '<svg viewBox="0 0 64 64"><path d="M32 52c-12 0-20-8-18-20 4 2 6 0 8-6 4 4 6 2 10-4 4 6 6 8 10 4 2 6 4 8 8 6 2 12-6 20-18 20z" fill="#6BAA4E"/><path d="M32 52V26" stroke="#3D7A3A" stroke-width="2"/></svg>'],
  arveja: ["#E3EFD5", '<svg viewBox="0 0 64 64"><path d="M12 38c10-14 30-18 42-10-10 14-30 18-42 10z" fill="#5E9B3E"/><g fill="#A6D07F"><circle cx="24" cy="34" r="4"/><circle cx="33" cy="31" r="4"/><circle cx="42" cy="29" r="4"/></g></svg>'],
  fresa: ["#F7DDE0", '<svg viewBox="0 0 64 64"><path d="M32 54C18 44 16 30 22 24c4-3 16-3 20 0 6 6 4 20-10 30z" fill="#D9363E"/><path d="M22 22l10 4 10-4-4-6-6 3-6-3z" fill="#3D7A3A"/><g fill="#F6D27A"><circle cx="28" cy="32" r="1.3"/><circle cx="36" cy="32" r="1.3"/><circle cx="32" cy="40" r="1.3"/><circle cx="27" cy="42" r="1.2"/><circle cx="37" cy="42" r="1.2"/></g></svg>'],
  zanahoria: ["#FBE5D3", '<svg viewBox="0 0 64 64"><path d="M24 22l20 4-14 30z" fill="#E87A2A"/><path d="M34 22c-2-6 0-10 4-12M34 22c2-5 6-7 10-6M34 22c-4-4-8-4-12-2" stroke="#3D7A3A" stroke-width="3" fill="none" stroke-linecap="round"/></svg>'],
  cebolla: ["#EFE0EC", '<svg viewBox="0 0 64 64"><path d="M32 14c-2 8-16 12-16 26 0 8 7 14 16 14s16-6 16-14c0-14-14-18-16-26z" fill="#9C4A86"/><path d="M32 14v40" stroke="#C989B6" stroke-width="2"/></svg>'],
};
