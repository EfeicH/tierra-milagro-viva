import { cn } from "@/lib/utils";

/** La cinta tricolor que recorre las páginas de la revista. */
export function Cinta({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1000 700"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
      className={cn("cinta pointer-events-none", className)}
      strokeWidth={34}
    >
      <path
        pathLength={1}
        className="stroke-rojo"
        d="M1040 120C900 60 830 150 860 260s150 130 120 250-190 90-260 170-40 90-60 120"
      />
      <path
        pathLength={1}
        className="stroke-azul"
        d="M1040 40C860-10 740 110 790 260s160 160 110 250-210 60-300 130-110 60-140 120"
      />
      <path
        pathLength={1}
        className="stroke-sol"
        d="M900-40C700 20 560 60 590 200s230 130 220 260-190 110-330 100S260 660 200 760"
      />
    </svg>
  );
}
