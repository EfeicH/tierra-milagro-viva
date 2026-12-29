import { describe, expect, it } from "vitest";

import {
  acercar,
  buscar,
  construirHojas,
  hojasVisibles,
  medirLibro,
  unirLineas,
} from "@/lib/lector";

const carta = { ancho: 612, alto: 792 };

describe("lector de la revista", () => {
  it("parte los pliegos dobles y deja sola la portada", () => {
    const hojas = construirHojas([carta, { ancho: 1224, alto: 792 }, carta]);
    expect(hojas.map((h) => [h.paginaPdf, h.mitad])).toEqual([
      [1, null],
      [2, "izq"],
      [2, "der"],
      [3, null],
    ]);
  });

  it("muestra portada y contraportada solas y el resto en pares", () => {
    expect(hojasVisibles(0, 34, true)).toEqual([0]);
    expect(hojasVisibles(3, 34, true)).toEqual([3, 4]);
    expect(hojasVisibles(4, 34, true)).toEqual([3, 4]);
    expect(hojasVisibles(33, 34, true)).toEqual([33]);
    expect(hojasVisibles(4, 34, false)).toEqual([4]);
  });

  it("usa una sola página en el celular y dos en pantalla ancha", () => {
    expect(medirLibro({ ancho: 360, alto: 600 }, carta).doble).toBe(false);
    expect(medirLibro({ ancho: 1200, alto: 700 }, carta).doble).toBe(true);
  });

  it("encuentra palabras sin importar tildes, mayúsculas ni cortes de línea", () => {
    const textos = ["Portada", unirLineas("La reparación inte-\ngral de las víctimas")];
    expect(buscar(textos, "REPARACION INTEGRAL")).toEqual([
      { hoja: 1, antes: "La ", coincidencia: "reparación integral", despues: " de las víctimas" },
    ]);
    expect(buscar(textos, "a")).toEqual([]);
  });

  it("acerca sin mover el punto señalado", () => {
    const v = acercar({ z: 1, x: 0, y: 0 }, 2, 300, 200, { ancho: 1000, alto: 800 });
    expect((300 - v.x) / v.z).toBe(300);
    expect((200 - v.y) / v.z).toBe(200);
  });
});
