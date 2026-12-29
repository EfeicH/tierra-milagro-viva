import { createFileRoute } from "@tanstack/react-router";

import { Estanteria } from "@/components/sitio/Estanteria";
import { Sitio } from "@/components/sitio/Sitio";
import { meta } from "@/lib/meta";

export const Route = createFileRoute("/ediciones/")({
  head: () => ({
    meta: meta(
      "Ediciones | Tierra Milagro",
      "Lea en línea o descargue las ediciones de la revista Tierra Milagro.",
    ),
  }),
  component: () => (
    <Sitio>
      <div className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-20">
        <h1 className="text-5xl font-black text-primary md:text-6xl">Ediciones</h1>
        <p className="mb-14 mt-4 max-w-prose text-lg">
          Abra una edición para pasar sus páginas, buscar en el texto o ir directo a un artículo.
        </p>
        <h2 className="sr-only">Todas las ediciones</h2>
        <Estanteria />
      </div>
    </Sitio>
  ),
});
