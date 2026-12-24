import { PROJECT } from "@/lib/project";
import { Wordmark } from "@/components/experience/wordmark";

export function Intro({ leaving, onEnter }: { leaving: boolean; onEnter: () => void }) {
  return (
    <div
      className="intro-layer fixed inset-0 z-60 flex flex-col bg-ink px-5 py-6 md:px-10 md:py-8"
      data-leaving={leaving ? "true" : "false"}
    >
      <header className="flex items-center justify-between">
        <Wordmark className="text-2xl md:text-3xl" />
        <p className="text-xs tracking-meta text-mist">{PROJECT.payoff}</p>
      </header>

      <div className="flex flex-1 flex-col justify-center">
        <p className="rise text-xs tracking-meta text-mist">Consegna privata</p>
        <h1 className="rise rise-1 font-display text-intro leading-display mt-5 font-light">
          Villa
          <br />
          Aurea
        </h1>
        <p className="rise rise-2 mt-6 font-display text-2xl font-light italic text-paper md:text-3xl">
          per {PROJECT.client}
        </p>
        <p className="rise rise-3 mt-3 text-sm text-mist">
          {PROJECT.shoot} · {PROJECT.location}
        </p>
        <div className="rise rise-4 mt-8 h-px w-12 bg-cobalt" />
        <button
          type="button"
          onClick={onEnter}
          className="motion-press rise rise-5 mt-8 w-fit border border-paper px-6 py-4 text-xs tracking-meta text-paper uppercase hover:bg-paper hover:text-ink"
        >
          Apri la consegna
        </button>
      </div>

      <p className="rise rise-6 max-w-sm text-sm leading-relaxed text-mist">
        Non è una cartella di file. È la sequenza del progetto, pronta da guardare e scegliere.
      </p>
    </div>
  );
}
