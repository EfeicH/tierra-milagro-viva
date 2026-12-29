import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen } from "lucide-react";

import foto13 from "@/assets/foto13.webp.asset.json";
import logo from "@/assets/logo.webp.asset.json";
import { Cinta } from "@/components/sitio/Cinta";
import { Estanteria } from "@/components/sitio/Estanteria";
import { Sitio } from "@/components/sitio/Sitio";
import { edicionActual } from "@/data/ediciones";
import { meta } from "@/lib/meta";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: meta(
      "Tierra Milagro | Unidad de Restitución de Tierras",
      "Revista de restitución de tierras, justicia territorial y transformación del campo colombiano. Léala en línea, página a página.",
    ),
  }),
  component: Inicio,
});

function Inicio() {
  return (
    <Sitio>
      <Apertura />
      <EnEstaEdicion />
      <section className="bg-arena-clara">
        <div className="mx-auto grid max-w-7xl md:grid-cols-2">
          <figure className="relative">
            <img
              src={foto13.url}
              alt="Hombre mayor arhuaco con su tutusoma, el gorro blanco tejido"
              width={1002}
              height={1500}
              loading="lazy"
              className="aspect-[4/5] size-full object-cover object-top"
            />
            <figcaption className="absolute bottom-3 left-4 text-sm text-papel">
              Foto: Yira Rojas Acosta
            </figcaption>
          </figure>
          <div className="self-center px-5 py-16 md:px-14">
            <h2 className="text-4xl font-black leading-tight text-primary md:text-5xl">
              Conocimiento que nace en el territorio
            </h2>
            <p className="mt-6 max-w-prose text-lg leading-relaxed">
              Tierra Milagro reúne las reflexiones de quienes trabajan por la restitución de tierras
              en Colombia. La Unidad de Restitución de Tierras la publica cada semestre junto con la
              Universidad de Cartagena.
            </p>
            <Link
              to="/acerca"
              className="mt-8 inline-flex items-center gap-2 text-lg font-bold text-primary underline decoration-sol decoration-3 underline-offset-8 hover:decoration-rojo"
            >
              Conocer la revista <ArrowRight className="size-5" aria-hidden />
            </Link>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
        <h2 className="mb-12 text-4xl font-black text-primary md:text-5xl">Ediciones</h2>
        <Estanteria />
      </section>
    </Sitio>
  );
}

function Apertura() {
  const e = edicionActual;
  return (
    <section className="relative isolate overflow-hidden">
      <Cinta className="absolute inset-0 -z-10 size-full" />
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-14 md:grid-cols-[1.1fr_1fr] md:px-8 md:py-16">
        <div>
          <h1 className="max-w-xl bg-papel">
            <img src={logo.url} alt="Tierra Milagro" width={1000} height={242} className="w-full" />
          </h1>
          <p className="mt-8 max-w-lg bg-background text-xl font-bold leading-snug text-primary md:text-2xl">
            Revista de restitución de tierras, justicia territorial y transformación del campo
            colombiano
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link
              to="/ediciones/$slug"
              params={{ slug: e.slug }}
              className="inline-flex h-14 items-center gap-3 rounded-md bg-primary px-7 text-lg font-extrabold text-primary-foreground transition-colors hover:bg-azul"
            >
              <BookOpen aria-hidden /> Leer la {e.nombre.toLowerCase()}
            </Link>
          </div>
        </div>
        <Link
          to="/ediciones/$slug"
          params={{ slug: e.slug }}
          aria-label={`Abrir la ${e.nombre.toLowerCase()}`}
          className="portada-viva relative mx-auto block w-full max-w-88 lg:max-w-105"
        >
          <span aria-hidden className="absolute inset-0 bg-arena-clara shadow-libro">
            <span className="absolute inset-y-0 right-0 grid w-1/2 place-items-center text-tinta">
              <BookOpen className="size-10" />
            </span>
          </span>
          <img
            src={e.portada}
            alt={e.portadaAlt}
            width={900}
            height={1165}
            fetchPriority="high"
            className="tapa relative w-full"
          />
        </Link>
      </div>
    </section>
  );
}

function EnEstaEdicion() {
  const { articulos, slug } = edicionActual;
  const [activo, setActivo] = useState(0);
  return (
    <section className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
      <h2 className="text-4xl font-black text-primary md:text-5xl">En esta edición</h2>
      <div className="mt-10 grid gap-12 lg:grid-cols-[1.15fr_1fr]">
        <ol>
          {articulos.map((a, i) => (
            <li key={a.pagina} className="border-t-2 border-border last:border-b-2">
              <Link
                to="/ediciones/$slug"
                params={{ slug }}
                search={{ pagina: a.pagina }}
                onMouseEnter={() => setActivo(i)}
                onFocus={() => setActivo(i)}
                className="group grid grid-cols-[3.5rem_minmax(0,1fr)] gap-x-4 py-6"
              >
                <img
                  src={a.foto}
                  alt=""
                  loading="lazy"
                  className="col-span-2 mb-5 aspect-[16/9] w-full object-cover lg:hidden"
                />
                <span
                  className="text-3xl font-black tabular-nums text-primary"
                  aria-label={`Página ${a.pagina}`}
                >
                  {a.pagina}
                </span>
                <span>
                  <span
                    className={cn(
                      "block text-xl font-extrabold leading-snug text-primary decoration-sol decoration-3 underline-offset-4 group-hover:underline md:text-2xl",
                      activo === i && "lg:underline",
                    )}
                  >
                    {a.titulo}
                  </span>
                  <span className="mt-2 block leading-relaxed">{a.bajada}</span>
                  <span className="mt-2 block text-muted-foreground">Por {a.autor}</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
        <div className="relative hidden self-start overflow-hidden bg-arena-clara lg:sticky lg:top-28 lg:block lg:aspect-[4/5]">
          {articulos.map((a, i) => (
            <figure
              key={a.pagina}
              aria-hidden={activo !== i}
              className={cn(
                "absolute inset-0 transition-opacity duration-500 motion-reduce:transition-none",
                activo === i ? "opacity-100" : "opacity-0",
              )}
            >
              <img src={a.foto} alt={a.fotoAlt} loading="lazy" className="size-full object-cover" />
              <figcaption className="absolute bottom-0 left-0 bg-tinta px-3 py-1.5 text-sm text-papel">
                Foto: {a.credito}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
