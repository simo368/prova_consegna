import { X } from "lucide-react";
import { PhotoImage } from "@/components/experience/photo-image";
import { formatSize, sumBytes, type Photo } from "@/lib/project";

export function Selection({
  photos,
  onOpen,
  onRemove,
  onDownload,
}: {
  photos: Photo[];
  onOpen: (id: string) => void;
  onRemove: (photo: Photo) => void;
  onDownload: () => void;
}) {
  return (
    <section id="selezione" className="scroll-mt-20 border-t border-mist/20 px-5 py-20 md:px-10 md:py-28 lg:px-16">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs tracking-meta text-mist">La scelta del cliente</p>
          <h2 className="font-display mt-3 text-5xl leading-none font-light md:text-6xl">Selezione</h2>
        </div>
        <p className="text-sm text-mist tabular-nums">
          {photos.length === 0
            ? "Nessuna fotografia"
            : `${photos.length} · ${formatSize(sumBytes(photos))}`}
        </p>
      </div>

      {photos.length === 0 ? (
        <p className="mt-10 max-w-md text-base leading-relaxed text-mist">
          Segna un cuore sulle fotografie che vuoi tenere. La selezione si aggiorna subito e resta su
          questo dispositivo.
        </p>
      ) : (
        <ul className="no-scrollbar mt-10 flex gap-3 overflow-x-auto pb-2">
          {photos.map((photo) => (
            <li key={photo.id} className="relative w-36 shrink-0 md:w-44">
              <button type="button" onClick={() => onOpen(photo.id)} className="block w-full text-left">
                <span className="relative block aspect-portrait overflow-hidden bg-anthracite">
                  <PhotoImage
                    photo={photo}
                    alt={photo.title}
                    widths={[320, 480]}
                    sizes="176px"
                    className="absolute inset-0 size-full object-cover"
                  />
                </span>
                <span className="mt-2 block text-xs tracking-meta text-mist">{photo.index}</span>
                <span className="mt-1 block truncate text-sm">{photo.title}</span>
              </button>
              <button
                type="button"
                aria-label={`Rimuovi ${photo.filename}`}
                onClick={() => onRemove(photo)}
                className="motion-press absolute top-2 right-2 grid size-11 place-items-center bg-ink/70 text-paper"
              >
                <X size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <button
        type="button"
        onClick={onDownload}
        disabled={photos.length === 0}
        className="motion-press mt-8 h-12 border border-paper px-6 text-xs tracking-meta uppercase disabled:cursor-not-allowed disabled:border-mist/25 disabled:text-mist"
      >
        Scarica la selezione
      </button>
    </section>
  );
}
