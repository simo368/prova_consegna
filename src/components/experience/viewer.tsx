import { useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, Download, Heart, X } from "lucide-react";
import { PhotoImage } from "@/components/experience/photo-image";
import { cn } from "@/lib/cn";
import { FILTERS, formatSize, type Photo } from "@/lib/project";

export function Viewer({
  photos,
  photo,
  selected,
  note,
  busy,
  keysEnabled,
  onClose,
  onPrev,
  onNext,
  onSelect,
  onJump,
  onNote,
  onDownload,
}: {
  photos: Photo[];
  photo: Photo;
  selected: boolean;
  note: string;
  busy: boolean;
  keysEnabled: boolean;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSelect: (id: string) => void;
  onJump: (id: string) => void;
  onNote: (id: string, value: string) => void;
  onDownload: (photo: Photo) => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const index = photos.findIndex((item) => item.id === photo.id);
  const atStart = index <= 0;
  const atEnd = index >= photos.length - 1;
  const pointer = useRef<number | null>(null);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  useEffect(() => {
    root.current?.querySelector<HTMLElement>("[data-close]")?.focus();
  }, []);

  useEffect(() => {
    const node = root.current;

    function onKey(event: KeyboardEvent) {
      if (!keysEnabled) return;
      const target = event.target;
      if (target instanceof HTMLTextAreaElement) {
        if (event.key === "Escape") onClose();
        return;
      }
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight" && !atEnd) onNext();
      if (event.key === "ArrowLeft" && !atStart) onPrev();
      if (event.key.toLowerCase() === "f") onSelect(photo.id);
    }

    function trap(event: KeyboardEvent) {
      if (event.key !== "Tab" || !node) return;
      const items = [...node.querySelectorAll<HTMLElement>("button, textarea")].filter(
        (item) => !item.hasAttribute("disabled"),
      );
      const first = items[0];
      const last = items[items.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    window.addEventListener("keydown", onKey);
    node?.addEventListener("keydown", trap);
    return () => {
      window.removeEventListener("keydown", onKey);
      node?.removeEventListener("keydown", trap);
    };
  }, [atEnd, atStart, keysEnabled, onClose, onNext, onPrev, onSelect, photo.id]);

  useEffect(() => {
    document.getElementById(`thumb-${photo.id}`)?.scrollIntoView({
      inline: "center",
      block: "nearest",
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  }, [photo.id]);

  return (
    <div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label={photo.title}
      className="fixed inset-0 z-50 flex flex-col bg-ink text-paper"
    >
      <header className="flex h-16 shrink-0 items-center justify-between gap-3 px-3 md:px-6">
        <button
          type="button"
          data-close
          onClick={onClose}
          className="motion-press grid size-11 place-items-center text-paper"
          aria-label="Chiudi"
        >
          <X size={20} strokeWidth={1.5} />
        </button>
        <div className="min-w-0 text-center">
          <p className="truncate text-sm text-paper">{photo.title}</p>
          <p className="text-xs tracking-meta text-mist tabular-nums">
            {photo.index} / {String(photos.length).padStart(3, "0")}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onDownload(photo)}
          disabled={busy}
          className="motion-press grid size-11 place-items-center text-paper disabled:opacity-40"
          aria-label={`Scarica ${photo.filename}`}
        >
          <Download size={18} strokeWidth={1.5} />
        </button>
      </header>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <div className="flex min-h-0 flex-1 flex-col">
          <div
            className="relative min-h-72 flex-1"
            onPointerDown={(event) => {
              pointer.current = event.clientX;
            }}
            onPointerUp={(event) => {
              if (pointer.current == null) return;
              const delta = event.clientX - pointer.current;
              pointer.current = null;
              if (delta > 56 && !atStart) onPrev();
              if (delta < -56 && !atEnd) onNext();
            }}
          >
            <PhotoImage
              key={photo.id}
              photo={photo}
              alt={photo.title}
              widths={[900, 1600, 2200]}
              sizes="(max-width: 1024px) 100vw, 70vw"
              priority
              className="viewer-still absolute inset-0 m-auto max-h-full max-w-full object-contain"
            />
            <button
              type="button"
              onClick={onPrev}
              disabled={atStart}
              aria-label="Fotografia precedente"
              className="motion-press absolute top-1/2 left-2 grid size-11 -translate-y-1/2 place-items-center bg-ink/50 text-paper disabled:opacity-25 md:left-4"
            >
              <ChevronLeft size={22} strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={onNext}
              disabled={atEnd}
              aria-label="Fotografia successiva"
              className="motion-press absolute top-1/2 right-2 grid size-11 -translate-y-1/2 place-items-center bg-ink/50 text-paper disabled:opacity-25 md:right-4"
            >
              <ChevronRight size={22} strokeWidth={1.5} />
            </button>
          </div>
          <div className="flex justify-center py-3">
            <button
              type="button"
              aria-pressed={selected}
              onClick={() => onSelect(photo.id)}
              className={cn(
                "motion-press inline-flex h-11 items-center gap-2 border px-4 text-xs tracking-meta uppercase",
                selected ? "border-cobalt bg-cobalt text-paper" : "border-mist/30 text-paper",
              )}
            >
              <Heart
                key={selected ? "on" : "off"}
                size={16}
                className={cn(selected && "heart-pop fill-current")}
              />
              {selected ? "In selezione" : "Preferito"}
            </button>
          </div>
        </div>

        <aside className="hidden min-h-0 w-80 shrink-0 flex-col overflow-y-auto border-l border-mist/20 px-6 py-6 lg:flex">
          <Notes photo={photo} note={note} onNote={onNote} />
        </aside>
      </div>

      <details className="border-t border-mist/20 px-5 py-3 lg:hidden">
        <summary className="cursor-pointer text-xs tracking-meta text-mist uppercase">
          Note e informazioni
        </summary>
        <div className="pt-4">
          <Notes photo={photo} note={note} onNote={onNote} />
        </div>
      </details>

      <div className="no-scrollbar flex h-20 shrink-0 items-center gap-2 overflow-x-auto border-t border-mist/20 px-3">
        {photos.map((item) => {
          const current = item.id === photo.id;
          return (
            <button
              key={item.id}
              id={`thumb-${item.id}`}
              type="button"
              aria-current={current}
              aria-label={`Apri ${item.filename}`}
              onClick={() => onJump(item.id)}
              className={cn(
                "relative h-14 w-12 shrink-0 overflow-hidden bg-anthracite",
                current ? "ring-2 ring-paper ring-inset" : "opacity-70 hover:opacity-100",
              )}
            >
              <PhotoImage
                photo={item}
                alt=""
                widths={[180]}
                sizes="48px"
                className="absolute inset-0 size-full object-cover"
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Notes({
  photo,
  note,
  onNote,
}: {
  photo: Photo;
  note: string;
  onNote: (id: string, value: string) => void;
}) {
  return (
    <div>
      <p className="text-xs tracking-meta text-mist">Note su questa fotografia</p>
      <p className="mt-3 font-display text-2xl leading-none font-light">{photo.title}</p>
      <p className="mt-3 text-sm text-mist">{photo.note || "Nessuna nota dello studio, per ora."}</p>
      <dl className="mt-6 space-y-2 text-sm">
        <Info label="File" value={photo.filename} />
        <Info label="Categoria" value={FILTERS.find((item) => item.id === photo.category)?.label ?? photo.category} />
        <Info label="Originale" value={`${photo.width} × ${photo.height}`} />
        <Info label="Peso" value={formatSize(photo.bytes)} />
        <Info label="Camera" value={photo.camera} />
      </dl>
      <label className="mt-6 block text-xs tracking-meta text-mist uppercase" htmlFor="client-note">
        Nota del cliente
      </label>
      <textarea
        id="client-note"
        value={note}
        onChange={(event) => onNote(photo.id, event.target.value)}
        placeholder="Scrivi una nota per lo studio"
        className="mt-3 min-h-28 w-full resize-none border border-mist/25 bg-transparent px-3 py-3 text-sm leading-relaxed text-paper placeholder:text-mist/50"
      />
      <p className="mt-2 text-xs text-mist">Resta su questo dispositivo.</p>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-mist/15 pb-2">
      <dt className="text-mist">{label}</dt>
      <dd className="text-right">{value}</dd>
    </div>
  );
}
