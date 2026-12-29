import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { PageFlip } from "page-flip";
import {
  AlignLeft,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Download,
  LayoutGrid,
  List,
  Maximize,
  Minimize,
  Search,
  Share2,
  X,
  ZoomIn,
  ZoomOut,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";

import logo from "@/assets/logo.webp.asset.json";
import type { Edicion } from "@/data/ediciones";
import {
  acercar,
  hojasVisibles,
  limitarVista,
  medirLibro,
  normalizar,
  VISTA_INICIAL,
  type Medidas,
  type Tamano,
  type Vista,
} from "@/lib/lector";
import { cn } from "@/lib/utils";
import { PanelBuscar, PanelContenido, PanelPaginas, PanelTexto } from "./Paneles";
import { abrirPdf, leerTextos, Pintor, type Libro, type TextoHoja } from "./pdf";

type NombrePanel = "contenido" | "paginas" | "buscar" | "texto";

const PANELES: { id: NombrePanel; nombre: string; icono: LucideIcon }[] = [
  { id: "contenido", nombre: "Contenido", icono: List },
  { id: "paginas", nombre: "Páginas", icono: LayoutGrid },
  { id: "buscar", nombre: "Buscar", icono: Search },
  { id: "texto", nombre: "Leer texto", icono: AlignLeft },
];

function Boton({
  etiqueta,
  onClick,
  activo,
  deshabilitado = false,
  className,
  children,
}: {
  etiqueta: string;
  onClick: () => void;
  activo?: boolean;
  deshabilitado?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={deshabilitado}
      aria-label={etiqueta}
      title={etiqueta}
      aria-pressed={activo}
      className={cn(
        "grid size-11 shrink-0 place-items-center rounded-md transition-colors hover:bg-lector-linea disabled:opacity-35 disabled:hover:bg-transparent aria-pressed:bg-sol aria-pressed:text-tinta",
        className,
      )}
    >
      {children}
    </button>
  );
}

type Props = { edicion: Edicion; paginaInicial: number; onPagina: (pagina: number) => void };

export default function Lector({ edicion, paginaInicial, onPagina }: Props) {
  const raiz = useRef<HTMLDivElement>(null);
  const marco = useRef<HTMLDivElement>(null);
  const soporte = useRef<HTMLDivElement>(null);
  const libroFisico = useRef<PageFlip | null>(null);
  const pintor = useRef<Pintor | null>(null);

  const [libro, setLibro] = useState<Libro | null>(null);
  const [avance, setAvance] = useState(0);
  const [fallo, setFallo] = useState(false);
  const [intento, setIntento] = useState(0);
  const [espacio, setEspacio] = useState<Tamano | null>(null);
  const [actual, setActual] = useState(Math.max(0, paginaInicial - 1));
  const [panel, setPanel] = useState<NombrePanel | null>(null);
  const [vista, setVista] = useState<Vista>(VISTA_INICIAL);
  const [textos, setTextos] = useState<TextoHoja[] | null>(null);
  const [consulta, setConsulta] = useState("");
  const [completa, setCompleta] = useState(false);
  const [deslizando, setDeslizando] = useState<number | null>(null);
  const [arrastrando, setArrastrando] = useState(false);

  const actualRef = useRef(actual);
  actualRef.current = actual;
  const vistaRef = useRef(vista);
  vistaRef.current = vista;
  const espacioRef = useRef(espacio);
  espacioRef.current = espacio;

  const total = libro?.hojas.length ?? edicion.paginas;
  const primera = libro?.hojas[0];

  // Abrir el PDF
  useEffect(() => {
    setFallo(false);
    setLibro(null);
    setTextos(null);
    const carga = abrirPdf(edicion.pdf, setAvance);
    let vivo = true;
    carga.promesa
      .then((l) => {
        if (vivo && l) {
          setActual((a) => Math.min(a, l.hojas.length - 1));
          setLibro(l);
        }
      })
      .catch((error: unknown) => {
        if (!vivo) return;
        console.error("No se pudo abrir la revista", error);
        setFallo(true);
      });
    return () => {
      vivo = false;
      carga.cancelar();
    };
  }, [edicion.pdf, intento]);

  // Medir el espacio disponible
  useEffect(() => {
    const el = marco.current;
    if (!el) return;
    let espera: ReturnType<typeof setTimeout>;
    const medir = () => setEspacio({ ancho: el.clientWidth, alto: el.clientHeight });
    medir();
    const observador = new ResizeObserver(() => {
      clearTimeout(espera);
      espera = setTimeout(medir, 120);
    });
    observador.observe(el);
    return () => {
      clearTimeout(espera);
      observador.disconnect();
    };
  }, []);

  const medidas = useMemo<Medidas | null>(() => {
    if (!espacio || !primera || espacio.ancho < 80 || espacio.alto < 80) return null;
    const lateral = espacio.ancho >= 768 ? 144 : 20;
    return medirLibro({ ancho: espacio.ancho - lateral, alto: espacio.alto - 32 }, primera);
  }, [espacio, primera]);

  // Elementos de cada hoja: se crean una vez y sobreviven a los cambios de tamaño
  const elementos = useMemo(() => {
    if (!libro) return null;
    return libro.hojas.map((_, i) => {
      const hoja = document.createElement("div");
      hoja.className = "hoja-revista";
      const imagen = document.createElement("img");
      imagen.alt = `Página ${i + 1}`;
      imagen.draggable = false;
      const marcas = document.createElement("div");
      hoja.append(imagen, marcas);
      return { hoja, imagen, marcas };
    });
  }, [libro]);

  useEffect(() => {
    if (!libro || !elementos) return;
    const p = new Pintor(
      libro,
      elementos.map((e) => e.imagen),
    );
    pintor.current = p;
    return () => {
      p.cerrar();
      pintor.current = null;
    };
  }, [libro, elementos]);

  // Armar el libro
  useEffect(() => {
    const el = soporte.current;
    if (!el || !elementos || !medidas) return;
    const base = document.createElement("div");
    el.append(base);
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fisico = new PageFlip(base, {
      width: medidas.ancho,
      height: medidas.alto,
      size: "fixed",
      startPage: actualRef.current,
      showCover: true,
      usePortrait: !medidas.doble,
      autoSize: true,
      maxShadowOpacity: 0.35,
      flippingTime: quieto ? 1 : 750,
      mobileScrollSupport: false,
      showPageCorners: !quieto,
    });
    fisico.on("flip", (e) => setActual(e.data));
    fisico.loadFromHTML(elementos.map((e) => e.hoja));
    libroFisico.current = fisico;
    return () => {
      libroFisico.current = null;
      // La librería no detiene su ciclo de dibujo: sin esto, el libro anterior seguiría moviendo las hojas.
      fisico.getRender().render = () => undefined;
      fisico.destroy();
      base.remove();
    };
  }, [elementos, medidas]);

  const doble = medidas?.doble ?? false;
  const visibles = useMemo(() => hojasVisibles(actual, total, doble), [actual, total, doble]);

  // Dibujar lo que se ve, con más detalle al acercar
  const nitidez = vista.z > 1.05 ? Math.ceil(vista.z) : 1;
  useEffect(() => {
    if (!medidas || !libro) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const normal = Math.max(700, medidas.ancho * dpr);
    const detalle = Math.min(2600, medidas.ancho * dpr * nitidez);
    const vecinas = [2, 3, -1, -2, 4, 5, -3]
      .map((d) => (visibles[0] ?? 0) + d)
      .filter((i) => i >= 0 && i < total && !visibles.includes(i));
    if (!doble && !visibles.includes(actual + 1) && actual + 1 < total) vecinas.unshift(actual + 1);
    pintor.current?.enfocar(visibles, Math.max(normal, detalle), vecinas, normal);
  }, [libro, elementos, medidas, visibles, total, nitidez, doble, actual]);

  // Página en la dirección, para compartirla
  const onPaginaRef = useRef(onPagina);
  onPaginaRef.current = onPagina;
  useEffect(() => {
    if (libro) onPaginaRef.current(actual + 1);
  }, [actual, libro]);

  // Texto para buscar y leer
  useEffect(() => {
    if (!libro || textos || (panel !== "buscar" && panel !== "texto")) return;
    let vivo = true;
    leerTextos(libro)
      .then((t) => vivo && setTextos(t))
      .catch((error: unknown) => {
        if (!vivo) return;
        console.error("No se pudo leer el texto", error);
        toast.error("No se pudo leer el texto de la revista.");
      });
    return () => {
      vivo = false;
    };
  }, [libro, textos, panel]);

  // Resaltar la búsqueda sobre las páginas
  useEffect(() => {
    if (!elementos) return;
    for (const e of elementos) e.marcas.replaceChildren();
    const q = normalizar(consulta.trim());
    if (!textos || panel !== "buscar" || q.length < 2) return;
    textos.forEach((t, i) => {
      for (const f of t.fragmentos) {
        const plano = normalizar(f.texto);
        for (let d = plano.indexOf(q); d !== -1; d = plano.indexOf(q, d + q.length)) {
          const marca = document.createElement("span");
          marca.className = "marca-busqueda";
          marca.style.left = `${(f.x + (f.ancho * d) / plano.length) * 100}%`;
          marca.style.top = `${f.y * 100}%`;
          marca.style.width = `${((f.ancho * q.length) / plano.length) * 100}%`;
          marca.style.height = `${f.alto * 100}%`;
          elementos[i]?.marcas.append(marca);
        }
      }
    });
  }, [elementos, textos, consulta, panel]);

  const irA = useCallback(
    (i: number) => {
      const destino = Math.min(total - 1, Math.max(0, i));
      setVista(VISTA_INICIAL);
      if (hojasVisibles(actualRef.current, total, doble).includes(destino)) return;
      libroFisico.current?.flip(destino);
    },
    [total, doble],
  );
  const siguiente = useCallback(() => {
    setVista(VISTA_INICIAL);
    libroFisico.current?.flipNext();
  }, []);
  const anterior = useCallback(() => {
    setVista(VISTA_INICIAL);
    libroFisico.current?.flipPrev();
  }, []);

  const elegirEnPanel = (i: number) => {
    irA(i);
    if (window.innerWidth < 768) setPanel(null);
  };

  const zoomCentro = useCallback((factor: number) => {
    const m = espacioRef.current;
    if (m) setVista((v) => acercar(v, v.z * factor, m.ancho / 2, m.alto / 2, m));
  }, []);

  const pantallaCompleta = useCallback(() => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void raiz.current?.requestFullscreen().catch(() => undefined);
  }, []);

  useEffect(() => {
    const cambio = () => setCompleta(document.fullscreenElement !== null);
    document.addEventListener("fullscreenchange", cambio);
    return () => document.removeEventListener("fullscreenchange", cambio);
  }, []);

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === "Escape") return setPanel(null);
      if (e.target instanceof HTMLInputElement) return;
      const acciones: Record<string, () => void> = {
        ArrowRight: siguiente,
        PageDown: siguiente,
        ArrowLeft: anterior,
        PageUp: anterior,
        Home: () => irA(0),
        End: () => irA(total - 1),
        "+": () => zoomCentro(1.4),
        "-": () => zoomCentro(1 / 1.4),
      };
      const accion = acciones[e.key];
      if (!accion) return;
      e.preventDefault();
      accion();
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [siguiente, anterior, irA, total, zoomCentro]);

  // Rueda y pellizco
  useEffect(() => {
    const el = marco.current;
    if (!el) return;
    const medir = () => {
      const r = el.getBoundingClientRect();
      return { r, m: { ancho: r.width, alto: r.height } };
    };
    const rueda = (e: WheelEvent) => {
      e.preventDefault();
      const { r, m } = medir();
      const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 100 : 1);
      const fuerza = e.ctrlKey ? 0.01 : 0.0015;
      setVista((v) =>
        acercar(v, v.z * Math.exp(-dy * fuerza), e.clientX - r.left, e.clientY - r.top, m),
      );
    };
    let pellizco: { distancia: number; vista: Vista } | null = null;
    const dedos = (e: TouchEvent) => {
      const a = e.touches[0];
      const b = e.touches[1];
      if (!a || !b) return null;
      return {
        distancia: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY),
        x: (a.clientX + b.clientX) / 2,
        y: (a.clientY + b.clientY) / 2,
      };
    };
    const inicio = (e: TouchEvent) => {
      const d = dedos(e);
      if (!d) return;
      e.stopPropagation();
      pellizco = { distancia: d.distancia, vista: vistaRef.current };
    };
    const mover = (e: TouchEvent) => {
      const d = dedos(e);
      if (!d || !pellizco) return;
      e.preventDefault();
      e.stopPropagation();
      const { r, m } = medir();
      const p = pellizco;
      setVista(
        acercar(p.vista, (p.vista.z * d.distancia) / p.distancia, d.x - r.left, d.y - r.top, m),
      );
    };
    const fin = (e: TouchEvent) => {
      if (e.touches.length < 2) pellizco = null;
    };
    el.addEventListener("wheel", rueda, { passive: false });
    el.addEventListener("touchstart", inicio, { capture: true, passive: true });
    el.addEventListener("touchmove", mover, { capture: true, passive: false });
    el.addEventListener("touchend", fin);
    return () => {
      el.removeEventListener("wheel", rueda);
      el.removeEventListener("touchstart", inicio, { capture: true });
      el.removeEventListener("touchmove", mover, { capture: true });
      el.removeEventListener("touchend", fin);
    };
  }, []);

  const compartir = async () => {
    const url = window.location.href;
    const datos = { title: `Tierra Milagro, ${edicion.nombre.toLowerCase()}`, url };
    if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
      await navigator.share(datos).catch(() => undefined);
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      toast.success(`Enlace a la página ${actual + 1} copiado`);
    } catch {
      toast.error("No se pudo copiar. Copie la dirección desde el navegador.");
    }
  };

  const ampliada = vista.z > 1;
  const desplazamiento =
    !doble || !medidas
      ? 0
      : actual === 0
        ? -medidas.ancho / 2
        : visibles.length === 1
          ? medidas.ancho / 2
          : 0;
  const paginas = visibles.map((i) => i + 1).join(" y ");
  const tituloPanel = PANELES.find((p) => p.id === panel)?.nombre;

  return (
    <div ref={raiz} className="flex h-dvh flex-col overflow-hidden bg-lector text-lector-texto">
      <header className="flex h-16 shrink-0 items-center gap-1 border-b border-lector-linea px-2 md:px-4">
        <Link
          to="/ediciones"
          aria-label="Salir del lector y volver a las ediciones"
          className="flex h-11 shrink-0 items-center gap-2 rounded-md px-2 hover:bg-lector-linea"
        >
          <ArrowLeft className="size-5" aria-hidden />
          <img
            src={logo.url}
            alt="Tierra Milagro"
            width={1000}
            height={242}
            className="hidden h-9 w-auto rounded-xs bg-papel p-1 lg:block"
          />
        </Link>
        <h1 className="mr-auto min-w-0 truncate px-1 font-bold">
          <span className="sr-only">Tierra Milagro, </span>
          {edicion.nombre}
        </h1>
        {PANELES.map(({ id, nombre, icono: Icono }) => (
          <Boton
            key={id}
            etiqueta={nombre}
            activo={panel === id}
            deshabilitado={!libro}
            onClick={() => setPanel((p) => (p === id ? null : id))}
          >
            <Icono className="size-5" aria-hidden />
          </Boton>
        ))}
        <span className="mx-2 hidden h-7 w-px bg-lector-linea md:block" aria-hidden />
        <Boton etiqueta="Compartir esta página" onClick={() => void compartir()}>
          <Share2 className="size-5" aria-hidden />
        </Boton>
        <a
          href={edicion.pdf}
          download={`tierra-milagro-${edicion.slug}.pdf`}
          aria-label="Descargar PDF"
          title="Descargar PDF"
          className="hidden size-11 shrink-0 place-items-center rounded-md hover:bg-lector-linea sm:grid"
        >
          <Download className="size-5" aria-hidden />
        </a>
        <Boton
          etiqueta={completa ? "Salir de pantalla completa" : "Pantalla completa"}
          onClick={pantallaCompleta}
          className="hidden md:grid"
        >
          {completa ? (
            <Minimize className="size-5" aria-hidden />
          ) : (
            <Maximize className="size-5" aria-hidden />
          )}
        </Boton>
      </header>

      <div className="relative flex min-h-0 flex-1">
        {panel && libro && (
          <aside
            aria-label={tituloPanel}
            className="absolute inset-x-0 bottom-0 z-30 flex h-[70%] flex-col rounded-t-xl bg-lector-panel md:static md:h-auto md:w-84 md:shrink-0 md:rounded-none"
          >
            <div className="flex items-center justify-between py-2 pl-5 pr-2">
              <h2 className="text-lg font-extrabold">{tituloPanel}</h2>
              <Boton etiqueta="Cerrar panel" onClick={() => setPanel(null)}>
                <X className="size-5" aria-hidden />
              </Boton>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-6 pt-1">
              {panel === "contenido" && (
                <PanelContenido
                  edicion={edicion}
                  actual={visibles.at(-1) ?? 0}
                  onIr={elegirEnPanel}
                />
              )}
              {panel === "paginas" && (
                <PanelPaginas libro={libro} visibles={visibles} onIr={elegirEnPanel} />
              )}
              {panel === "buscar" && (
                <PanelBuscar
                  textos={textos}
                  consulta={consulta}
                  onConsulta={setConsulta}
                  onIr={elegirEnPanel}
                />
              )}
              {panel === "texto" && <PanelTexto textos={textos} visibles={visibles} />}
            </div>
          </aside>
        )}

        <div
          ref={marco}
          role="region"
          aria-label="Revista"
          className="relative min-w-0 flex-1 touch-none overflow-hidden"
        >
          <div
            className={cn(
              "absolute inset-0 origin-top-left",
              !arrastrando &&
                "transition-transform duration-150 ease-out motion-reduce:transition-none",
            )}
            style={{ transform: `translate(${vista.x}px, ${vista.y}px) scale(${vista.z})` }}
            onDoubleClick={(e) => {
              const r = marco.current?.getBoundingClientRect();
              if (r && espacio && ampliada === false)
                setVista((v) => acercar(v, 2.2, e.clientX - r.left, e.clientY - r.top, espacio));
            }}
          >
            <div className="grid size-full place-items-center">
              <div
                ref={soporte}
                className="libro-revista transition-transform duration-500 ease-out motion-reduce:transition-none"
                style={
                  medidas
                    ? {
                        width: medidas.ancho * (doble ? 2 : 1),
                        height: medidas.alto,
                        transform: `translateX(${desplazamiento}px)`,
                      }
                    : undefined
                }
              />
            </div>
          </div>

          {ampliada && (
            <div
              className={cn(
                "absolute inset-0 z-10",
                arrastrando ? "cursor-grabbing" : "cursor-grab",
              )}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                setArrastrando(true);
              }}
              onPointerMove={(e) => {
                if (!arrastrando || !espacio || !e.isPrimary) return;
                const { movementX, movementY } = e;
                setVista((v) =>
                  limitarVista({ ...v, x: v.x + movementX, y: v.y + movementY }, espacio),
                );
              }}
              onPointerUp={() => setArrastrando(false)}
              onPointerCancel={() => setArrastrando(false)}
              onDoubleClick={() => setVista(VISTA_INICIAL)}
            />
          )}

          {!libro && !fallo && (
            <div className="absolute inset-0 grid place-items-center">
              <div className="w-52 text-center">
                <img
                  src={edicion.portada}
                  alt=""
                  width={900}
                  height={1165}
                  className="w-full rounded-xs shadow-libro"
                />
                <div className="mt-6 h-1.5 overflow-hidden rounded-full bg-lector-linea">
                  <div
                    className="h-full origin-left bg-sol transition-transform"
                    style={{ transform: `scaleX(${avance / 100})` }}
                  />
                </div>
                <p className="mt-3" role="status">
                  Abriendo la revista…
                </p>
              </div>
            </div>
          )}
          {fallo && (
            <div className="absolute inset-0 grid place-items-center p-6 text-center" role="alert">
              <div className="max-w-sm">
                <p className="text-xl font-extrabold">No se pudo abrir la revista</p>
                <p className="mt-2">Revise su conexión e intente de nuevo.</p>
                <button
                  type="button"
                  onClick={() => setIntento((n) => n + 1)}
                  className="mt-5 h-12 rounded-md bg-sol px-6 font-bold text-tinta"
                >
                  Intentar de nuevo
                </button>
              </div>
            </div>
          )}

          {libro && (
            <>
              <Boton
                etiqueta="Página anterior"
                onClick={anterior}
                deshabilitado={actual === 0}
                className="absolute left-3 top-1/2 z-20 hidden size-13 -translate-y-1/2 rounded-full bg-lector-panel md:grid"
              >
                <ChevronLeft className="size-7" aria-hidden />
              </Boton>
              <Boton
                etiqueta="Página siguiente"
                onClick={siguiente}
                deshabilitado={visibles.at(-1) === total - 1}
                className="absolute right-3 top-1/2 z-20 hidden size-13 -translate-y-1/2 rounded-full bg-lector-panel md:grid"
              >
                <ChevronRight className="size-7" aria-hidden />
              </Boton>
            </>
          )}
        </div>
      </div>

      <footer className="flex h-16 shrink-0 items-center gap-2 border-t border-lector-linea px-2 md:gap-4 md:px-5">
        <Boton
          etiqueta="Retroceder una página"
          onClick={anterior}
          deshabilitado={!libro || actual === 0}
          className="md:hidden"
        >
          <ChevronLeft className="size-6" aria-hidden />
        </Boton>
        <p className="shrink-0 text-sm tabular-nums md:w-40 md:text-base" aria-live="polite">
          <span className="hidden md:inline">{visibles.length > 1 ? "Páginas " : "Página "}</span>
          <strong>{deslizando !== null ? deslizando + 1 : paginas}</strong> de {total}
        </p>
        <input
          type="range"
          aria-label="Ir a una página"
          aria-valuetext={`Página ${(deslizando ?? actual) + 1}`}
          min={0}
          max={total - 1}
          value={deslizando ?? actual}
          disabled={!libro}
          onChange={(e) => setDeslizando(Number(e.target.value))}
          onPointerUp={() => {
            if (deslizando !== null) irA(deslizando);
            setDeslizando(null);
          }}
          onKeyUp={() => {
            if (deslizando !== null) irA(deslizando);
            setDeslizando(null);
          }}
          onBlur={() => setDeslizando(null)}
          className="h-11 min-w-0 flex-1 cursor-pointer accent-sol"
        />
        <div className="hidden items-center sm:flex">
          <Boton etiqueta="Alejar" onClick={() => zoomCentro(1 / 1.4)} deshabilitado={!ampliada}>
            <ZoomOut className="size-5" aria-hidden />
          </Boton>
          <span className="w-13 text-center text-sm tabular-nums">
            {Math.round(vista.z * 100)}%
          </span>
          <Boton etiqueta="Acercar" onClick={() => zoomCentro(1.4)} deshabilitado={!libro}>
            <ZoomIn className="size-5" aria-hidden />
          </Boton>
        </div>
        <Boton
          etiqueta="Avanzar una página"
          onClick={siguiente}
          deshabilitado={!libro || visibles.at(-1) === total - 1}
          className="md:hidden"
        >
          <ChevronRight className="size-6" aria-hidden />
        </Boton>
      </footer>
    </div>
  );
}
