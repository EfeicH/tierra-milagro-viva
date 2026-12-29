import { createFileRoute } from "@tanstack/react-router";

import foto24 from "@/assets/foto24.webp.asset.json";
import { Sitio } from "@/components/sitio/Sitio";
import { meta } from "@/lib/meta";

export const Route = createFileRoute("/acerca")({
  head: () => ({
    meta: meta(
      "Acerca de la revista | Tierra Milagro",
      "Propósito y comité editorial de Tierra Milagro, publicación semestral de la Unidad de Restitución de Tierras y la Universidad de Cartagena.",
    ),
  }),
  component: Acerca,
});

const comite = [
  {
    entidad: "Unidad de Restitución de Tierras",
    personas: [
      ["Myriam Carolina Martínez Cárdenas", "Directora"],
      ["Christian Duque Parra", "Jefe Oficina Asesora de Comunicaciones"],
      [
        "Bibiana Marcela Linero Guiza",
        "Asesora, Grupo de Gestión en Contratación, Inteligencia de Mercado y Analítica",
      ],
      ["Yohana Andrea Sánchez Cabezas", "Supervisora del contrato 2654 de 2026"],
      ["Carlos Francisco Padilla Cortés", "Diseño y diagramación"],
    ],
  },
  {
    entidad: "Universidad de Cartagena",
    personas: [
      ["Carmen Isabel González Herrera", "Coordinadora general y administrativa"],
      ["Elfa Luz Mejía Mercado", "Coordinadora académica"],
      ["Emiro Méndez Flerez", "Miembro del comité, evaluador"],
    ],
  },
];

function Acerca() {
  return (
    <Sitio>
      <div className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-20">
        <h1 className="max-w-4xl text-5xl font-black leading-tight text-primary md:text-6xl">
          Una revista sobre la tierra y quienes vuelven a ella
        </h1>
        <div className="mt-12 grid gap-12 lg:grid-cols-2">
          <div className="max-w-prose space-y-5 text-lg leading-relaxed">
            <p>
              Tierra Milagro es la revista de restitución de tierras, justicia territorial y
              transformación del campo colombiano. Es una publicación semestral de la Unidad de
              Restitución de Tierras y la Universidad de Cartagena.
            </p>
            <p>
              Sus páginas ponen en diálogo la experiencia institucional, la investigación académica
              y los saberes de los territorios. Buscan que lo aprendido en la restitución de tierras
              circule y sirva a las comunidades, las instituciones y la academia.
            </p>
            <p>
              La restitución es más que un procedimiento jurídico. También reconstruye proyectos de
              vida, recupera memorias y fortalece la relación de las comunidades con su territorio.
            </p>
          </div>
          <figure>
            <img
              src={foto24.url}
              alt="Manos que tejen un sombrero de fibra natural"
              width={1200}
              height={708}
              className="w-full"
            />
            <figcaption className="mt-2 text-sm text-muted-foreground">
              Foto: Yira Rojas Acosta
            </figcaption>
          </figure>
        </div>
      </div>
      <section className="bg-arena-clara">
        <div className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-20">
          <h2 className="text-4xl font-black text-primary">Comité editorial</h2>
          <div className="mt-10 grid gap-12 md:grid-cols-2">
            {comite.map((c) => (
              <div key={c.entidad}>
                <h3 className="border-b-3 border-sol pb-3 text-xl font-extrabold text-primary">
                  {c.entidad}
                </h3>
                <dl className="mt-5 space-y-5">
                  {c.personas.map(([nombre, cargo]) => (
                    <div key={nombre}>
                      <dt className="text-lg font-bold">{nombre}</dt>
                      <dd className="text-muted-foreground">{cargo}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
        </div>
      </section>
    </Sitio>
  );
}
