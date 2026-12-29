import { Link } from "@tanstack/react-router";
import { BookOpen, Download } from "lucide-react";

import logo from "@/assets/logo.webp.asset.json";
import { ediciones, edicionesPendientes } from "@/data/ediciones";

export function Estanteria() {
  return (
    <ul className="grid gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-[1.35fr_1fr_1fr] lg:items-end">
      {ediciones.map((e) => (
        <li key={e.slug}>
          <Link
            to="/ediciones/$slug"
            params={{ slug: e.slug }}
            aria-label={`Leer la ${e.nombre.toLowerCase()}`}
            className="block max-w-sm transition-transform duration-300 hover:-translate-y-2 motion-reduce:transition-none"
          >
            <img
              src={e.portada}
              alt={e.portadaAlt}
              width={900}
              height={1165}
              loading="lazy"
              className="w-full shadow-libro"
            />
          </Link>
          <h3 className="mt-7 text-2xl font-extrabold text-primary">{e.nombre}</h3>
          <p className="mt-1 text-muted-foreground">
            {e.anio}, {e.paginas} páginas
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              to="/ediciones/$slug"
              params={{ slug: e.slug }}
              className="inline-flex h-12 items-center gap-2 rounded-md bg-primary px-5 font-bold text-primary-foreground hover:bg-azul"
            >
              <BookOpen className="size-5" aria-hidden /> Leer
            </Link>
            <a
              href={e.pdf}
              download={`tierra-milagro-${e.slug}.pdf`}
              className="inline-flex h-12 items-center gap-2 rounded-md border-2 border-primary px-5 font-bold text-primary hover:bg-accent"
            >
              <Download className="size-5" aria-hidden /> Descargar PDF
            </a>
          </div>
        </li>
      ))}
      {edicionesPendientes.map((e) => (
        <li key={e.numero}>
          <div className="flex aspect-[900/1165] max-w-72 flex-col justify-between bg-arena-clara p-6">
            <img
              src={logo.url}
              alt=""
              width={1000}
              height={242}
              loading="lazy"
              className="w-full bg-papel p-1"
            />
            <span aria-hidden className="text-8xl font-black leading-none text-arena">
              {e.numero}
            </span>
          </div>
          <h3 className="mt-7 text-xl font-extrabold text-primary">{e.nombre}</h3>
          <p className="mt-1 text-muted-foreground">Próximamente en línea</p>
        </li>
      ))}
    </ul>
  );
}
