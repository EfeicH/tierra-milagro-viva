import { lazy, Suspense, useCallback } from "react";
import { ClientOnly, createFileRoute, Link, notFound } from "@tanstack/react-router";
import { z } from "zod";

import { Sitio } from "@/components/sitio/Sitio";
import { ediciones } from "@/data/ediciones";
import { meta } from "@/lib/meta";

const Lector = lazy(() => import("@/components/lector/Lector"));

export const Route = createFileRoute("/ediciones/$slug")({
  validateSearch: z.object({ pagina: z.number().optional().catch(undefined) }),
  loader: ({ params }) => {
    const edicion = ediciones.find((e) => e.slug === params.slug);
    if (!edicion) throw notFound();
    return edicion;
  },
  head: ({ loaderData }) =>
    loaderData
      ? {
          meta: meta(
            `${loaderData.nombre} | Tierra Milagro`,
            `Lea la ${loaderData.nombre.toLowerCase()} de Tierra Milagro (${loaderData.anio}): ${loaderData.articulos.length} artículos sobre restitución de tierras y justicia territorial.`,
          ),
        }
      : { meta: [{ title: "Edición no encontrada | Tierra Milagro" }] },
  notFoundComponent: NoEncontrada,
  component: PaginaLector,
});

function NoEncontrada() {
  return (
    <Sitio>
      <div className="mx-auto max-w-7xl px-5 py-24 md:px-8">
        <h1 className="text-4xl font-black text-primary">No encontramos esta edición</h1>
        <Link to="/ediciones" className="mt-6 inline-block font-bold text-primary underline">
          Ver las ediciones disponibles
        </Link>
      </div>
    </Sitio>
  );
}

function PaginaLector() {
  const edicion = Route.useLoaderData();
  const { pagina } = Route.useSearch();
  const navigate = Route.useNavigate();
  const guardarPagina = useCallback(
    (p: number) =>
      void navigate({ to: ".", search: { pagina: p }, replace: true, resetScroll: false }),
    [navigate],
  );
  const espera = (
    <div className="grid h-dvh place-items-center bg-lector text-lector-texto">
      <p role="status">Abriendo la revista…</p>
    </div>
  );
  return (
    <ClientOnly fallback={espera}>
      <Suspense fallback={espera}>
        <Lector
          key={edicion.slug}
          edicion={edicion}
          paginaInicial={Math.trunc(pagina ?? 1)}
          onPagina={guardarPagina}
        />
      </Suspense>
    </ClientOnly>
  );
}
