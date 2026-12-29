import type { PDFDocumentProxy } from "pdfjs-dist";
import trabajadorUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

import { construirHojas, unirLineas, type Hoja } from "@/lib/lector";

export type Fragmento = { texto: string; x: number; y: number; ancho: number; alto: number };
export type TextoHoja = { texto: string; fragmentos: Fragmento[] };
export type Libro = { pdf: PDFDocumentProxy; hojas: Hoja[] };

export function abrirPdf(url: string, alAvanzar: (porcentaje: number) => void) {
  let cancelado = false;
  let cerrar: (() => void) | undefined;
  const promesa = (async (): Promise<Libro | null> => {
    const pdfjs = await import("pdfjs-dist");
    if (cancelado) return null;
    pdfjs.GlobalWorkerOptions.workerSrc = trabajadorUrl;
    const tarea = pdfjs.getDocument({ url, wasmUrl: "/pdfjs/wasm/" });
    cerrar = () => void tarea.destroy();
    tarea.onProgress = ({ loaded, total }: { loaded: number; total: number }) => {
      if (total > 0) alAvanzar(Math.min(100, Math.round((loaded / total) * 100)));
    };
    const pdf = await tarea.promise;
    const tamanos = await Promise.all(
      Array.from({ length: pdf.numPages }, async (_, i) => {
        const v = (await pdf.getPage(i + 1)).getViewport({ scale: 1 });
        return { ancho: v.width, alto: v.height };
      }),
    );
    return cancelado ? null : { pdf, hojas: construirHojas(tamanos) };
  })();
  return {
    promesa,
    cancelar: () => {
      cancelado = true;
      cerrar?.();
    },
  };
}

export async function dibujarHoja(
  pdf: PDFDocumentProxy,
  hoja: Hoja,
  ancho: number,
): Promise<string> {
  const pagina = await pdf.getPage(hoja.paginaPdf);
  const escala = ancho / hoja.ancho;
  const viewport = pagina.getViewport({
    scale: escala,
    offsetX: hoja.mitad === "der" ? -ancho : 0,
  });
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(ancho);
  canvas.height = Math.round(hoja.alto * escala);
  await pagina.render({ canvas, viewport }).promise;
  const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, "image/jpeg", 0.92));
  canvas.width = 0;
  if (!blob) throw new Error("No se pudo dibujar la página");
  return URL.createObjectURL(blob);
}

export async function leerTextos({ pdf, hojas }: Libro): Promise<TextoHoja[]> {
  return Promise.all(
    hojas.map(async (hoja) => {
      const pagina = await pdf.getPage(hoja.paginaPdf);
      const viewport = pagina.getViewport({ scale: 1 });
      const { items } = await pagina.getTextContent();
      const corrimiento = hoja.mitad === "der" ? hoja.ancho : 0;
      const fragmentos: Fragmento[] = [];
      let texto = "";
      for (const item of items) {
        if (!("str" in item)) continue;
        const [px = 0, py = 0] = viewport.convertToViewportPoint(
          Number(item.transform[4]),
          Number(item.transform[5]),
        ) as number[];
        const x = px - corrimiento;
        if (hoja.mitad && (x < 0 || x >= hoja.ancho)) continue;
        texto += item.str + (item.hasEOL ? "\n" : "");
        if (item.str.trim()) {
          fragmentos.push({
            texto: item.str,
            x: x / hoja.ancho,
            y: (py - item.height) / hoja.alto,
            ancho: item.width / hoja.ancho,
            alto: (item.height * 1.2) / hoja.alto,
          });
        }
      }
      return { texto: unirLineas(texto), fragmentos };
    }),
  );
}

/** Dibuja las páginas cercanas a la que se lee y libera las lejanas. */
export class Pintor {
  private anchos = new Map<number, number>();
  private cola: { i: number; ancho: number }[] = [];
  private activo = false;
  private cerrado = false;

  constructor(
    private libro: Libro,
    private imagenes: HTMLImageElement[],
  ) {}

  enfocar(prioridad: number[], ancho: number, vecinas: number[], anchoVecinas: number) {
    const centro = prioridad[0] ?? 0;
    for (const i of [...this.anchos.keys()]) if (Math.abs(i - centro) > 10) this.liberar(i);
    this.cola = [
      ...prioridad.map((i) => ({ i, ancho })),
      ...vecinas.map((i) => ({ i, ancho: anchoVecinas })),
    ].filter((t) => (this.anchos.get(t.i) ?? 0) < t.ancho * 0.95);
    void this.trabajar();
  }

  private liberar(i: number) {
    const img = this.imagenes[i];
    if (img?.src) {
      URL.revokeObjectURL(img.src);
      img.removeAttribute("src");
    }
    this.anchos.delete(i);
  }

  private async trabajar() {
    if (this.activo) return;
    this.activo = true;
    for (let t = this.cola.shift(); t && !this.cerrado; t = this.cola.shift()) {
      const hoja = this.libro.hojas[t.i];
      const img = this.imagenes[t.i];
      if (!hoja || !img) continue;
      try {
        const url = await dibujarHoja(this.libro.pdf, hoja, t.ancho);
        if (this.cerrado) {
          URL.revokeObjectURL(url);
          break;
        }
        const anterior = img.src;
        img.src = url;
        await img.decode().catch(() => undefined);
        if (anterior) URL.revokeObjectURL(anterior);
        this.anchos.set(t.i, t.ancho);
      } catch (error) {
        if (!this.cerrado) console.error(`No se pudo mostrar la página ${t.i + 1}`, error);
      }
    }
    this.activo = false;
  }

  cerrar() {
    this.cerrado = true;
    for (const i of [...this.anchos.keys()]) this.liberar(i);
  }
}
