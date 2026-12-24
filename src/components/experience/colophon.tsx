import { formatSize, PHOTOS, PROJECT, sumBytes } from "@/lib/project";
import { Wordmark } from "@/components/experience/wordmark";

const FACTS = [
  ["Progetto", PROJECT.name],
  ["Cliente", PROJECT.client],
  ["Servizio", PROJECT.service],
  ["Luogo", PROJECT.location],
  ["Shooting", PROJECT.shoot],
  ["Consegna", PROJECT.delivery],
  ["Fotografa", PROJECT.photographer],
  ["Studio", PROJECT.studio],
  ["Fotografie", String(PHOTOS.length)],
  ["Originali", formatSize(sumBytes(PHOTOS))],
  ["Formato", "JPEG · sRGB"],
];

export function Colophon() {
  return (
    <footer id="progetto" className="border-t border-mist/20 px-5 py-20 md:px-10 md:py-28 lg:px-16">
      <p className="text-xs tracking-meta text-mist">Scheda di consegna</p>
      <h2 className="font-display text-section leading-display mt-4 font-light">Progetto</h2>
      <dl className="mt-12 max-w-3xl">
        {FACTS.map(([label, value]) => (
          <div
            key={label}
            className="flex items-baseline justify-between gap-6 border-b border-mist/15 py-4"
          >
            <dt className="w-32 shrink-0 text-xs tracking-meta text-mist uppercase">{label}</dt>
            <dd className="text-base">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-16 flex flex-col gap-4 border-t border-mist/20 pt-8 sm:flex-row sm:items-end sm:justify-between">
        <Wordmark className="text-3xl" />
        <p className="max-w-xs text-sm leading-relaxed text-mist">
          {PROJECT.payoff}. La selezione e le note restano in questo browser, in attesa di un link privato.
        </p>
      </div>
    </footer>
  );
}
