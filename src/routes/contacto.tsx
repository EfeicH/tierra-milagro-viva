import { createFileRoute } from "@tanstack/react-router";
import { Mail } from "lucide-react";

import { Sitio } from "@/components/sitio/Sitio";
import { contacto } from "@/data/contacto";
import { meta } from "@/lib/meta";

export const Route = createFileRoute("/contacto")({
  head: () => ({
    meta: meta(
      "Contacto | Tierra Milagro",
      "Canales de atención de la Unidad de Restitución de Tierras para consultas sobre la revista Tierra Milagro.",
    ),
  }),
  component: Contacto,
});

const enlace = "font-bold text-primary underline decoration-sol decoration-3 underline-offset-4";

function Contacto() {
  return (
    <Sitio>
      <div className="mx-auto grid max-w-7xl gap-14 px-5 py-16 md:px-8 md:py-20 lg:grid-cols-2">
        <div>
          <h1 className="text-5xl font-black text-primary md:text-6xl">Contacto</h1>
          <p className="mt-5 max-w-prose text-lg leading-relaxed">
            Escriba a la Unidad de Restitución de Tierras para consultas sobre la revista. Mencione
            «Tierra Milagro» en el asunto.
          </p>
          <a
            href={`mailto:${contacto.correo}?subject=${encodeURIComponent("Revista Tierra Milagro")}`}
            className="mt-8 inline-flex min-h-14 items-center gap-3 rounded-md bg-primary px-6 py-3 font-extrabold text-primary-foreground hover:bg-azul md:text-lg"
          >
            <Mail className="shrink-0" aria-hidden />
            <span className="break-all">{contacto.correo}</span>
          </a>
        </div>
        <dl className="space-y-7 border-t-3 border-sol pt-8 text-lg">
          <div>
            <dt className="font-extrabold text-primary">Teléfonos</dt>
            <dd className="mt-2 space-y-2">
              <p>
                Línea gratuita nacional:{" "}
                <a className={enlace} href={`tel:${contacto.lineaTel}`}>
                  {contacto.linea}
                </a>
              </p>
              <p>
                Bogotá:{" "}
                <a className={enlace} href={`tel:${contacto.bogotaTel}`}>
                  {contacto.bogota}
                </a>
              </p>
              <p>
                PBX:{" "}
                <a className={enlace} href={`tel:${contacto.pbxTel}`}>
                  {contacto.pbx}
                </a>
              </p>
              <p>
                WhatsApp:{" "}
                <a className={enlace} href={contacto.whatsappUrl}>
                  {contacto.whatsapp}
                </a>
              </p>
              <p className="text-muted-foreground">{contacto.horarioRemoto}</p>
            </dd>
          </div>
          <div>
            <dt className="font-extrabold text-primary">Sede principal</dt>
            <dd className="mt-2">
              {contacto.direccion}
              <br />
              {contacto.ciudad}
            </dd>
          </div>
          <div>
            <dt className="font-extrabold text-primary">Atención presencial en Bogotá</dt>
            <dd className="mt-2">
              {contacto.puntoAtencion}
              <p className="text-muted-foreground">{contacto.horarioPresencial}</p>
            </dd>
          </div>
        </dl>
      </div>
    </Sitio>
  );
}
