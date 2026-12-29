/** Lógica del lector que no depende del navegador. */

export type Tamano = { ancho: number; alto: number };
export type Hoja = { paginaPdf: number; mitad: "izq" | "der" | null; ancho: number; alto: number };

/**
 * Una hoja del libro por cada página impresa. Los PDF exportados en pliegos (portada vertical
 * y páginas interiores dobles) se parten por la mitad para que el libro pase hoja a hoja.
 */
export function construirHojas(tamanos: Tamano[]): Hoja[] {
  const portada = tamanos[0];
  const portadaVertical = portada !== undefined && portada.ancho < portada.alto;
  return tamanos.flatMap((t, i): Hoja[] => {
    const paginaPdf = i + 1;
    const esPliego = portadaVertical && i > 0 && t.ancho > portada.ancho * 1.8;
    if (!esPliego) return [{ paginaPdf, mitad: null, ...t }];
    const media = { paginaPdf, ancho: t.ancho / 2, alto: t.alto };
    return [
      { ...media, mitad: "izq" },
      { ...media, mitad: "der" },
    ];
  });
}

/** Índices visibles cuando el libro está en `actual` (la portada y la contraportada van solas). */
export function hojasVisibles(actual: number, total: number, doble: boolean): number[] {
  if (!doble || actual === 0) return [actual];
  const izquierda = actual % 2 === 1 ? actual : actual - 1;
  return izquierda + 1 < total ? [izquierda, izquierda + 1] : [izquierda];
}

export type Medidas = { doble: boolean; ancho: number; alto: number };

/** Tamaño de cada hoja para que el libro quepa en el espacio disponible. */
export function medirLibro(espacio: Tamano, hoja: Tamano): Medidas {
  const r = hoja.ancho / hoja.alto;
  const doble = r < 1.1 && espacio.ancho >= 640 && espacio.ancho > espacio.alto * r * 1.25;
  const ancho = Math.floor(Math.min(doble ? espacio.ancho / 2 : espacio.ancho, espacio.alto * r));
  return { doble, ancho, alto: Math.floor(ancho / r) };
}

export type Vista = { z: number; x: number; y: number };
export const VISTA_INICIAL: Vista = { z: 1, x: 0, y: 0 };
export const ZOOM_MAXIMO = 4;

export function limitarVista(v: Vista, marco: Tamano): Vista {
  const z = Math.min(ZOOM_MAXIMO, Math.max(1, v.z));
  if (z < 1.02) return VISTA_INICIAL;
  return {
    z,
    x: Math.min(0, Math.max(marco.ancho * (1 - z), v.x)),
    y: Math.min(0, Math.max(marco.alto * (1 - z), v.y)),
  };
}

/** Acerca o aleja dejando quieto el punto (px, py) del marco. */
export function acercar(v: Vista, z: number, px: number, py: number, marco: Tamano): Vista {
  const destino = Math.min(ZOOM_MAXIMO, Math.max(1, z));
  const k = destino / v.z;
  return limitarVista({ z: destino, x: px - (px - v.x) * k, y: py - (py - v.y) * k }, marco);
}

/** Une las líneas de un texto extraído, incluidas las palabras cortadas con guion. */
export function unirLineas(texto: string): string {
  return texto
    .normalize("NFC")
    .replace(/(\p{L})-\s*\n\s*(\p{Ll})/gu, "$1$2")
    .replace(/\s+/g, " ")
    .trim();
}

/** Minúsculas y sin tildes, conservando la longitud para poder ubicar la coincidencia. */
export function normalizar(texto: string): string {
  return Array.from(texto.normalize("NFC"), (c) => {
    const base = c.normalize("NFD").charAt(0).toLowerCase();
    return base.length === c.length ? base : c;
  }).join("");
}

export type Resultado = { hoja: number; antes: string; coincidencia: string; despues: string };

export function buscar(textos: string[], consulta: string, maximo = 200): Resultado[] {
  const q = normalizar(consulta.trim());
  if (q.length < 2) return [];
  const salida: Resultado[] = [];
  for (const [hoja, original] of textos.entries()) {
    const texto = original.normalize("NFC");
    const plano = normalizar(texto);
    let desde = plano.indexOf(q);
    while (desde !== -1) {
      const hasta = desde + q.length;
      salida.push({
        hoja,
        antes: texto.slice(Math.max(0, desde - 45), desde),
        coincidencia: texto.slice(desde, hasta),
        despues: texto.slice(hasta, hasta + 60),
      });
      if (salida.length >= maximo) return salida;
      desde = plano.indexOf(q, hasta);
    }
  }
  return salida;
}
