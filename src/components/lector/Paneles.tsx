import { useEffect, useMemo, useRef, useState } from "react";
import { Search } from "lucide-react";

import type { Edicion } from "@/data/ediciones";
import { buscar } from "@/lib/lector";
import { cn } from "@/lib/utils";
import { dibujarHoja, type Libro, type TextoHoja } from "./pdf";

function Miniatura({
  libro,
  i,
  activa,
  onIr,
}: {
  libro: Libro;
  i: number;
  activa: boolean;
  onIr: (i: number) => void;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const [src, setSrc] = useState<string>();
  const hoja = libro.hojas[i];

  useEffect(() => {
    const el = ref.current;
    if (!el || !hoja) return;
    let url: string | undefined;
    let vivo = true;
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (!entrada?.isIntersecting) return;
        observador.disconnect();
        dibujarHoja(libro.pdf, hoja, 260)
          .then((u) => {
            if (!vivo) return URL.revokeObjectURL(u);
            url = u;
            setSrc(u);
          })
          .catch(() => undefined);
      },
      { rootMargin: "200px" },
    );
    observador.observe(el);
    return () => {
      vivo = false;
      observador.disconnect();
      if (url) URL.revokeObjectURL(url);
    };
  }, [libro, hoja]);

  useEffect(() => {
    if (activa) ref.current?.scrollIntoView({ block: "nearest" });
  }, [activa]);

  return (
    <button
      ref={ref}
      type="button"
      onClick={() => onIr(i)}
      aria-label={`Ir a la página ${i + 1}`}
      aria-current={activa ? "page" : undefined}
      className="group text-center text-sm tabular-nums"
    >
      <span
        className={cn(
          "block overflow-hidden rounded-sm bg-papel outline-3 outline-offset-2 outline-transparent transition-[outline-color]",
          activa ? "outline-sol" : "group-hover:outline-cielo",
        )}
        style={{ aspectRatio: hoja ? `${hoja.ancho} / ${hoja.alto}` : undefined }}
      >
        {src && <img src={src} alt="" className="size-full" />}
      </span>
      <span className={cn("mt-2 block", activa && "font-bold text-sol")}>{i + 1}</span>
    </button>
  );
}

export function PanelPaginas({
  libro,
  visibles,
  onIr,
}: {
  libro: Libro;
  visibles: number[];
  onIr: (i: number) => void;
}) {
  return (
    <div className="grid grid-cols-3 gap-4 md:grid-cols-2">
      {libro.hojas.map((_, i) => (
        <Miniatura key={i} libro={libro} i={i} activa={visibles.includes(i)} onIr={onIr} />
      ))}
    </div>
  );
}

export function PanelContenido({
  edicion,
  actual,
  onIr,
}: {
  edicion: Edicion;
  actual: number;
  onIr: (i: number) => void;
}) {
  const enCurso = edicion.articulos.findLast((a) => a.pagina <= actual + 1);
  return (
    <ol>
      {edicion.articulos.map((a) => (
        <li key={a.pagina} className="border-b border-lector-linea last:border-0">
          <button
            type="button"
            onClick={() => onIr(a.pagina - 1)}
            aria-current={a === enCurso ? "true" : undefined}
            className="grid w-full grid-cols-[minmax(0,1fr)_auto] gap-4 py-4 text-left hover:text-sol aria-[current]:text-sol"
          >
            <span>
              <span className="block font-bold leading-snug">{a.titulo}</span>
              <span className="mt-1 block text-sm opacity-80">{a.autor}</span>
            </span>
            <span className="text-xl font-extrabold tabular-nums">{a.pagina}</span>
          </button>
        </li>
      ))}
    </ol>
  );
}

export function PanelBuscar({
  textos,
  consulta,
  onConsulta,
  onIr,
}: {
  textos: TextoHoja[] | null;
  consulta: string;
  onConsulta: (q: string) => void;
  onIr: (i: number) => void;
}) {
  const resultados = useMemo(
    () =>
      textos
        ? buscar(
            textos.map((t) => t.texto),
            consulta,
          )
        : [],
    [textos, consulta],
  );
  const suficiente = consulta.trim().length >= 2;
  return (
    <div>
      <label className="relative block">
        <span className="sr-only">Buscar en la revista</span>
        <Search
          className="absolute left-3 top-1/2 size-5 -translate-y-1/2 opacity-70"
          aria-hidden
        />
        <input
          type="search"
          autoFocus
          maxLength={80}
          value={consulta}
          onChange={(e) => onConsulta(e.target.value)}
          placeholder="Palabra o frase"
          className="h-12 w-full rounded-md border border-lector-linea bg-lector pl-11 pr-3 text-base placeholder:text-lector-tenue"
        />
      </label>
      <p className="mt-3 text-sm text-lector-tenue" role="status">
        {!textos
          ? "Preparando la búsqueda…"
          : !suficiente
            ? "Escriba al menos dos letras."
            : resultados.length === 0
              ? "No hay coincidencias. Pruebe con otra palabra."
              : resultados.length === 1
                ? "1 coincidencia"
                : `${resultados.length} coincidencias`}
      </p>
      <ul className="mt-2">
        {resultados.map((r, n) => (
          <li key={n} className="border-b border-lector-linea last:border-0">
            <button
              type="button"
              onClick={() => onIr(r.hoja)}
              className="block w-full py-3 text-left leading-snug hover:text-sol"
            >
              <span className="block text-sm font-bold">Página {r.hoja + 1}</span>
              <span className="text-sm">
                …{r.antes}
                <mark className="bg-sol px-0.5 text-tinta">{r.coincidencia}</mark>
                {r.despues}…
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function PanelTexto({
  textos,
  visibles,
}: {
  textos: TextoHoja[] | null;
  visibles: number[];
}) {
  if (!textos) return <p role="status">Preparando el texto…</p>;
  return (
    <div className="space-y-6">
      {visibles.map((i) => (
        <section key={i}>
          <h3 className="font-bold text-sol">Página {i + 1}</h3>
          <p className="mt-2 text-lg leading-relaxed">
            {textos[i]?.texto || "Esta página no tiene texto."}
          </p>
        </section>
      ))}
    </div>
  );
}
