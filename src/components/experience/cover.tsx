import { coverUrl, formatSize, PROJECT, sumBytes, PHOTOS } from "@/lib/project";

export function Cover({
  favorites,
  onDownload,
  onGallery,
  onSelection,
}: {
  favorites: number;
  onDownload: () => void;
  onGallery: () => void;
  onSelection: () => void;
}) {
  const weight = formatSize(sumBytes(PHOTOS));

  return (
    <section className="relative flex min-h-svh flex-col">
      <img
        src={coverUrl(2000)}
        srcSet={`${coverUrl(900)} 900w, ${coverUrl(1400)} 1400w, ${coverUrl(2000)} 2000w`}
        sizes="100vw"
        alt=""
        className="absolute inset-0 size-full object-cover"
        fetchPriority="high"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/45 to-ink/30" />
      <p className="writing-vertical absolute bottom-36 left-6 z-10 hidden text-xs tracking-meta text-mist lg:block">
        Link privato
      </p>

      <header className="relative z-10 flex items-center justify-between px-5 pt-6 md:px-10 lg:px-16 lg:pt-8">
        <p className="text-xs tracking-meta text-paper">D.oltre</p>
        <p className="text-xs tracking-meta text-mist">Consegna · {PROJECT.delivery}</p>
      </header>

      <div className="relative z-10 mt-auto px-5 pt-24 pb-8 md:px-10 md:pb-10 lg:px-16">
        <p className="cover-rise text-xs tracking-meta text-mist">{PROJECT.service}</p>
        <h1 className="cover-rise rise-1 font-display text-hero leading-display mt-4 font-light">
          Villa
          <br />
          Aurea
        </h1>
        <p className="cover-rise rise-2 mt-5 font-display text-2xl font-light italic md:text-3xl">
          per {PROJECT.client}
        </p>

        <div className="cover-rise rise-3 mt-10 flex flex-col gap-8 border-t border-mist/25 pt-6 md:flex-row md:items-end md:justify-between">
          <dl className="flex gap-8">
            <div>
              <dt className="text-xs tracking-meta text-mist">Fotografie</dt>
              <dd className="mt-2 font-display text-4xl font-light tabular-nums">{PHOTOS.length}</dd>
            </div>
            <div className="w-px bg-mist/25" />
            <div>
              <dt className="text-xs tracking-meta text-mist">Originali</dt>
              <dd className="mt-2 font-display text-4xl font-light tabular-nums">{weight}</dd>
            </div>
          </dl>
          <button
            type="button"
            onClick={onDownload}
            className="motion-press h-12 border border-paper px-6 text-xs tracking-meta text-paper uppercase hover:bg-paper hover:text-ink"
          >
            Scarica tutto
          </button>
        </div>

        <div className="cover-rise rise-4 mt-6 flex items-center justify-between gap-4 text-xs tracking-meta text-mist uppercase">
          <button type="button" onClick={onSelection} className="motion-press h-11">
            Preferiti {favorites}
          </button>
          <button type="button" onClick={onGallery} className="motion-press h-11">
            Scorri la consegna
          </button>
          <p className="hidden sm:block">{PROJECT.photographer}</p>
        </div>
      </div>
    </section>
  );
}
