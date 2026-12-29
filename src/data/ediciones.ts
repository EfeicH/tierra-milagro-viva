import pdf3 from "@/assets/tierra-milagro-edicion-3.pdf.asset.json";
import portada3 from "@/assets/portada.webp.asset.json";
import foto7 from "@/assets/foto7.webp.asset.json";
import foto10 from "@/assets/foto10.webp.asset.json";
import foto16 from "@/assets/foto16.webp.asset.json";
import foto20 from "@/assets/foto20.webp.asset.json";
import foto31 from "@/assets/foto31.webp.asset.json";

export type Articulo = {
  titulo: string;
  bajada: string;
  autor: string;
  /** Página de la revista donde empieza. */
  pagina: number;
  foto: string;
  fotoAlt: string;
  credito: string;
};

export type Edicion = {
  slug: string;
  numero: number;
  nombre: string;
  anio: number;
  pdf: string;
  portada: string;
  portadaAlt: string;
  paginas: number;
  articulos: Articulo[];
};

/** De la más reciente a la más antigua. La primera es la que abre el sitio. */
export const ediciones: [Edicion, ...Edicion[]] = [
  {
    slug: "tercera-edicion",
    numero: 3,
    nombre: "Tercera edición",
    anio: 2026,
    pdf: pdf3.url,
    portada: portada3.url,
    portadaAlt:
      "Portada de la tercera edición: una mujer y un niño sonríen en la ventana de una casa campesina",
    paginas: 34,
    articulos: [
      {
        titulo: "La justicia territorial, la transición energética y la reparación integral",
        bajada: "Una reflexión desde la experiencia en la Unidad de Restitución de Tierras",
        autor: "Andrés Fernando Linares Morales",
        pagina: 4,
        foto: foto7.url,
        fotoAlt: "Un campesino guía un caballo cargado de caña con dos niños encima",
        credito: "Archivo OAC",
      },
      {
        titulo: "La justicia restaurativa en el marco de la restitución de tierras en Colombia",
        bajada: "Una apuesta por la reparación integral y la reconstrucción del tejido social",
        autor: "Carmen Adriana Ibarra Jaimes",
        pagina: 8,
        foto: foto10.url,
        fotoAlt: "Pies de una persona con sandalias de cuero",
        credito: "Yira Rojas Acosta",
      },
      {
        titulo: "Justicia territorial en el laberinto del conflicto",
        bajada: "Despojo y restitución de tierras en Colombia",
        autor: "Claudia Marcela Pinzón Martínez",
        pagina: 14,
        foto: foto16.url,
        fotoAlt: "Un hombre con sombrero tejido mira de frente",
        credito: "Yira Rojas Acosta",
      },
      {
        titulo: "Sembrar futuro en territorios restituidos",
        bajada:
          "Asociatividad juvenil y economía popular para hijos e hijas de víctimas del conflicto armado",
        autor: "Isaías Arrieta Ramírez",
        pagina: 18,
        foto: foto20.url,
        fotoAlt: "Un hombre mayor se apoya en el balcón de su casa",
        credito: "Yira Rojas Acosta",
      },
      {
        titulo: "La justicia territorial como eje de la restitución de tierras",
        bajada:
          "Una reflexión sobre los desafíos para fortalecer la reparación integral en Colombia",
        autor: "Katrin Lacayo",
        pagina: 26,
        foto: foto31.url,
        fotoAlt: "Un agricultor sostiene tierra entre las manos dentro de un invernadero",
        credito: "Archivo OAC",
      },
    ],
  },
];

/** Ediciones anteriores cuyo PDF aún no se ha entregado. */
export const edicionesPendientes = [
  { numero: 2, nombre: "Segunda edición" },
  { numero: 1, nombre: "Primera edición" },
];

export const edicionActual = ediciones[0];
