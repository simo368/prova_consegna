import { useEffect, useRef, useState } from "react";
import { downloadArchive } from "@/lib/download";
import { formatSize, sumBytes, type Photo } from "@/lib/project";

export function DownloadDialog({
  photos,
  filename,
  onClose,
  onDone,
}: {
  photos: Photo[];
  filename: string;
  onClose: () => void;
  onDone: (message: string) => void;
}) {
  const [ratio, setRatio] = useState(0);
  const [label, setLabel] = useState("Preparazione");
  const [phase, setPhase] = useState<"working" | "done" | "error" | "empty">(
    photos.length === 0 ? "empty" : "working",
  );

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  const onCloseRef = useRef(onClose);
  const onDoneRef = useRef(onDone);
  onCloseRef.current = onClose;
  onDoneRef.current = onDone;

  useEffect(() => {
    if (photos.length === 0) return;
    const controller = new AbortController();
    let cancelled = false;

    downloadArchive(
      photos,
      filename,
      (next, name) => {
        if (!cancelled) {
          setRatio(next);
          setLabel(name);
        }
      },
      controller.signal,
    )
      .then(() => {
        if (cancelled || controller.signal.aborted) return;
        setPhase("done");
        onDoneRef.current(`${filename} · pronto`);
        window.setTimeout(() => {
          if (!cancelled) onCloseRef.current();
        }, 1400);
      })
      .catch((error: unknown) => {
        if (cancelled || controller.signal.aborted) return;
        if (error instanceof DOMException && error.name === "AbortError") return;
        setPhase("error");
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [filename, photos]);

  const percent = Math.round(ratio * 100);

  return (
    <div
      className="fixed inset-0 z-70 grid place-items-end bg-ink/75 p-4 sm:place-items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="archive-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-paper p-7 text-ink sm:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <p className="text-xs tracking-meta text-ink/55">Archivio</p>
        <h2 id="archive-title" className="font-display mt-3 text-4xl leading-none font-light">
          {phase === "done" ? "Pronto" : phase === "error" ? "Interrotto" : "Prove web"}
        </h2>
        <p className="mt-4 text-sm leading-relaxed text-ink/70">
          {phase === "empty"
            ? "La selezione è vuota. Segna almeno una fotografia."
            : phase === "error"
              ? "Non è stato possibile preparare l'archivio. Riprova tra un momento."
              : `${photos.length} fotografie · ${formatSize(sumBytes(photos))} di originali indicati. Il file che scarichi è la prova web.`}
        </p>

        {phase === "working" ? (
          <div className="mt-8">
            <div className="h-px w-full bg-ink/15">
              <div
                className="h-px origin-left bg-cobalt"
                style={{ transform: `scaleX(${Math.max(ratio, 0.04)})` }}
              />
            </div>
            <p className="mt-3 flex justify-between text-xs tracking-meta text-ink/55 tabular-nums">
              <span className="truncate pr-4">{label}</span>
              <span>{percent}%</span>
            </p>
          </div>
        ) : null}

        <button
          type="button"
          onClick={onClose}
          className="motion-press mt-8 h-11 text-xs tracking-meta uppercase"
        >
          {phase === "working" ? "Annulla" : "Chiudi"}
        </button>
      </div>
    </div>
  );
}
