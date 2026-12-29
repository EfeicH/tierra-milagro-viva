import { useEffect, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Contrast, Menu, X } from "lucide-react";

import agricultura from "@/assets/agricultura.webp.asset.json";
import govco from "@/assets/govco.svg.asset.json";
import logo from "@/assets/logo.webp.asset.json";
import urt from "@/assets/urt.webp.asset.json";
import { contacto } from "@/data/contacto";

const enlaces = [
  { to: "/", texto: "Inicio" },
  { to: "/ediciones", texto: "Ediciones" },
  { to: "/acerca", texto: "Acerca de la revista" },
  { to: "/contacto", texto: "Contacto" },
] as const;

const TAMANOS = [100, 112.5, 125];

function Accesibilidad() {
  const [tamano, setTamano] = useState(0);
  const [contraste, setContraste] = useState(false);

  useEffect(() => {
    setTamano(Math.min(2, Math.max(0, Number(localStorage.getItem("tm-tamano")) || 0)));
    setContraste(localStorage.getItem("tm-contraste") === "1");
  }, []);

  const cambiarTamano = (n: number) => {
    setTamano(n);
    localStorage.setItem("tm-tamano", String(n));
  };
  useEffect(() => {
    document.documentElement.style.fontSize = `${TAMANOS[tamano] ?? 100}%`;
    document.documentElement.classList.toggle("alto-contraste", contraste);
  }, [tamano, contraste]);

  const boton =
    "grid size-10 place-items-center rounded-sm font-bold hover:bg-tinta disabled:opacity-50 disabled:hover:bg-transparent aria-pressed:bg-papel aria-pressed:text-tinta";
  return (
    <div className="flex" role="group" aria-label="Opciones de accesibilidad">
      <button
        type="button"
        className={boton}
        aria-label="Reducir el tamaño del texto"
        title="Reducir texto"
        disabled={tamano === 0}
        onClick={() => cambiarTamano(tamano - 1)}
      >
        A−
      </button>
      <button
        type="button"
        className={boton}
        aria-label="Aumentar el tamaño del texto"
        title="Aumentar texto"
        disabled={tamano === TAMANOS.length - 1}
        onClick={() => cambiarTamano(tamano + 1)}
      >
        A+
      </button>
      <button
        type="button"
        className={boton}
        aria-label="Alto contraste"
        title="Alto contraste"
        aria-pressed={contraste}
        onClick={() => {
          setContraste(!contraste);
          localStorage.setItem("tm-contraste", contraste ? "0" : "1");
        }}
      >
        <Contrast className="size-5" aria-hidden />
      </button>
    </div>
  );
}

function Encabezado() {
  const [abierto, setAbierto] = useState(false);
  return (
    <>
      <div className="bg-govco text-papel">
        <div className="mx-auto flex h-11 max-w-7xl items-center justify-between px-5 md:px-8">
          <a href="https://www.gov.co" aria-label="Ir al portal del Estado colombiano GOV.CO">
            <img src={govco.url} alt="GOV.CO" width={1200} height={274} className="h-7 w-auto" />
          </a>
          <Accesibilidad />
        </div>
      </div>
      <header className="sticky top-0 z-40 border-b bg-background">
        <div className="mx-auto flex h-20 max-w-7xl items-center gap-5 px-5 md:px-8">
          <Link to="/" className="shrink-0 bg-papel p-1" onClick={() => setAbierto(false)}>
            <img
              src={logo.url}
              alt="Tierra Milagro, ir al inicio"
              width={1000}
              height={242}
              className="h-10 w-auto md:h-11"
            />
          </Link>
          <nav
            id="menu"
            aria-label="Principal"
            className={`${abierto ? "flex" : "hidden"} absolute inset-x-0 top-full flex-col border-b bg-background px-5 py-3 lg:static lg:mx-auto lg:flex lg:flex-row lg:gap-7 lg:border-0 lg:p-0`}
          >
            {enlaces.map((e) => (
              <Link
                key={e.to}
                to={e.to}
                activeOptions={{ exact: e.to === "/" }}
                onClick={() => setAbierto(false)}
                className="border-b-3 border-transparent py-3 text-lg font-bold hover:text-primary data-[status=active]:border-sol data-[status=active]:text-primary lg:py-2 lg:text-base"
              >
                {e.texto}
              </Link>
            ))}
          </nav>
          <a
            href="https://www.urt.gov.co"
            className="ml-auto hidden shrink-0 bg-papel p-1 sm:block lg:ml-0"
          >
            <img
              src={urt.url}
              alt="Unidad de Restitución de Tierras"
              width={187}
              height={70}
              className="h-14 w-auto"
            />
          </a>
          <button
            type="button"
            aria-expanded={abierto}
            aria-controls="menu"
            aria-label={abierto ? "Cerrar menú" : "Abrir menú"}
            onClick={() => setAbierto(!abierto)}
            className="ml-auto grid size-12 place-items-center rounded-md hover:bg-accent sm:ml-0 lg:hidden"
          >
            {abierto ? <X aria-hidden /> : <Menu aria-hidden />}
          </button>
        </div>
      </header>
    </>
  );
}

function Pie() {
  return (
    <footer>
      <div className="border-t bg-papel">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-12 gap-y-6 px-5 py-8 md:px-8">
          <img
            src={agricultura.url}
            alt="Ministerio de Agricultura y Desarrollo Rural"
            width={300}
            height={178}
            loading="lazy"
            className="h-20 w-auto"
          />
          <img
            src={urt.url}
            alt="Unidad de Restitución de Tierras"
            width={187}
            height={70}
            loading="lazy"
            className="h-17 w-auto"
          />
        </div>
      </div>
      <div className="h-1.5 [background-image:linear-gradient(90deg,var(--sol)_50%,var(--azul)_50%_75%,var(--rojo)_75%)]" />
      <div className="bg-pie text-pie-texto">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-[1.4fr_1fr_1fr] md:px-8">
          <div>
            <p className="text-xl font-extrabold">Unidad de Restitución de Tierras</p>
            <address className="mt-3 max-w-xs not-italic leading-relaxed">
              {contacto.direccion}
              <br />
              {contacto.ciudad}
            </address>
          </div>
          <div>
            <p className="font-extrabold">Atención a la ciudadanía</p>
            <ul className="mt-3 space-y-2">
              <li>
                <a className="underline-offset-4 hover:underline" href={`tel:${contacto.lineaTel}`}>
                  Línea gratuita: {contacto.linea}
                </a>
              </li>
              <li>
                <a
                  className="break-all underline-offset-4 hover:underline"
                  href={`mailto:${contacto.correo}`}
                >
                  {contacto.correo}
                </a>
              </li>
            </ul>
          </div>
          <nav aria-label="Pie de página">
            <ul className="space-y-2">
              {enlaces.map((e) => (
                <li key={e.to}>
                  <Link to={e.to} className="underline-offset-4 hover:underline">
                    {e.texto}
                  </Link>
                </li>
              ))}
              <li>
                <a href="https://www.urt.gov.co" className="underline-offset-4 hover:underline">
                  urt.gov.co
                </a>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}

export function Sitio({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#contenido"
        className="sr-only z-50 bg-sol p-3 font-bold text-tinta focus:not-sr-only focus:absolute"
      >
        Saltar al contenido
      </a>
      <Encabezado />
      <main id="contenido" className="flex-1">
        {children}
      </main>
      <Pie />
    </div>
  );
}
