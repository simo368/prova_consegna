import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useLenis } from "lenis/react";
import { Colophon } from "@/components/experience/colophon";
import { Cover } from "@/components/experience/cover";
import { DownloadDialog } from "@/components/experience/download-dialog";
import { Gallery } from "@/components/experience/gallery";
import { Intro } from "@/components/experience/intro";
import { MotionRoot, useScrollTo } from "@/components/experience/motion";
import { Selection } from "@/components/experience/selection";
import { Topbar } from "@/components/experience/topbar";
import { Viewer } from "@/components/experience/viewer";
import { downloadPhoto } from "@/lib/download";
import { PHOTOS, photosFor, type FilterId, type Photo } from "@/lib/project";
import { useHydrateSelection, useSelection } from "@/lib/selection-store";

type Archive = { photos: Photo[]; filename: string } | null;

export function Experience() {
  return (
    <MotionRoot>
      <ExperienceBody />
    </MotionRoot>
  );
}

function ExperienceBody() {
  useHydrateSelection();
  const favorites = useSelection((state) => state.favorites);
  const notes = useSelection((state) => state.notes);
  const toggleFavorite = useSelection((state) => state.toggleFavorite);
  const setNote = useSelection((state) => state.setNote);
  const scrollTo = useScrollTo();

  const [phase, setPhase] = useState<"intro" | "leaving" | "open">("intro");
  const [filter, setFilter] = useState<FilterId>("tutte");
  const [openId, setOpenId] = useState<string | null>(null);
  const [scope, setScope] = useState<"filter" | "selection">("filter");
  const [archive, setArchive] = useState<Archive>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [live, setLive] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const visible = useMemo(() => photosFor(filter), [filter]);
  const selectedPhotos = useMemo(
    () => PHOTOS.filter((photo) => favorites.includes(photo.id)),
    [favorites],
  );
  const viewerPhotos = scope === "selection" ? selectedPhotos : visible;
  const openPhoto = viewerPhotos.find((photo) => photo.id === openId) ?? null;
  const openIndex = openPhoto ? viewerPhotos.findIndex((photo) => photo.id === openPhoto.id) : -1;
  const overlay = phase !== "open" || openPhoto !== null || archive !== null;

  function enter() {
    setPhase("leaving");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(() => setPhase("open"), reduce ? 0 : 520);
  }

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => {
      setToast((current) => (current === message ? null : current));
    }, 3200);
  }

  function toggle(photo: Photo) {
    const adding = !favorites.includes(photo.id);
    toggleFavorite(photo.id);
    setLive(
      adding ? `${photo.filename} aggiunta alla selezione` : `${photo.filename} rimossa dalla selezione`,
    );
  }

  async function saveOne(photo: Photo) {
    setBusyId(photo.id);
    try {
      await downloadPhoto(photo);
      showToast(`${photo.filename} · scaricata`);
    } catch {
      showToast("Download non riuscito");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <LenisPause paused={overlay}>
      <div className="min-h-screen bg-ink text-paper" data-entered={phase === "intro" ? "false" : "true"}>
        <a
          href="#consegna"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-80 focus:bg-paper focus:px-4 focus:py-3 focus:text-ink"
        >
          Vai alla consegna
        </a>
        <p className="sr-only" aria-live="polite">
          {live}
        </p>
        {phase !== "open" ? <Intro leaving={phase === "leaving"} onEnter={enter} /> : null}
        {phase === "open" ? (
          <Topbar
            count={selectedPhotos.length}
            onGallery={() => scrollTo("consegna")}
            onSelection={() => scrollTo("selezione")}
            onDownload={() => setArchive({ photos: PHOTOS, filename: "Villa-Aurea.zip" })}
          />
        ) : null}
        <Cover
          favorites={selectedPhotos.length}
          onDownload={() => setArchive({ photos: PHOTOS, filename: "Villa-Aurea.zip" })}
          onGallery={() => scrollTo("consegna")}
          onSelection={() => scrollTo("selezione")}
        />
        <Gallery
          photos={visible}
          filter={filter}
          onFilter={setFilter}
          favorites={favorites}
          onOpen={(id) => {
            setScope("filter");
            setOpenId(id);
          }}
          onToggle={toggle}
        />
        <Selection
          photos={selectedPhotos}
          onOpen={(id) => {
            setScope("selection");
            setOpenId(id);
          }}
          onRemove={toggle}
          onDownload={() =>
            setArchive({ photos: selectedPhotos, filename: "Villa-Aurea_selezione.zip" })
          }
        />
        <Colophon />
        {openPhoto ? (
          <Viewer
            photos={viewerPhotos}
            photo={openPhoto}
            selected={favorites.includes(openPhoto.id)}
            note={notes[openPhoto.id] ?? ""}
            busy={busyId === openPhoto.id}
            keysEnabled={archive === null}
            onClose={() => setOpenId(null)}
            onPrev={() => {
              const previous = viewerPhotos[openIndex - 1];
              if (previous) setOpenId(previous.id);
            }}
            onNext={() => {
              const next = viewerPhotos[openIndex + 1];
              if (next) setOpenId(next.id);
            }}
            onJump={setOpenId}
            onSelect={(id) => {
              const photo = PHOTOS.find((item) => item.id === id);
              if (photo) toggle(photo);
            }}
            onNote={setNote}
            onDownload={(photo) => void saveOne(photo)}
          />
        ) : null}
        {archive ? (
          <DownloadDialog
            photos={archive.photos}
            filename={archive.filename}
            onClose={() => setArchive(null)}
            onDone={showToast}
          />
        ) : null}
        {toast ? (
          <div
            role="status"
            className="fixed bottom-6 left-1/2 z-80 -translate-x-1/2 border border-mist/25 bg-anthracite px-4 py-3 text-sm text-paper"
          >
            {toast}
          </div>
        ) : null}
      </div>
    </LenisPause>
  );
}

function LenisPause({ paused, children }: { paused: boolean; children: ReactNode }) {
  const lenis = useLenis();

  useEffect(() => {
    if (!lenis) return;
    if (paused) lenis.stop();
    else lenis.start();
  }, [lenis, paused]);

  return children;
}
