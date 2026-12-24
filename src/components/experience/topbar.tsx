import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { Wordmark } from "@/components/experience/wordmark";
import { PROJECT } from "@/lib/project";
import { cn } from "@/lib/cn";

export function Topbar({
  count,
  onGallery,
  onSelection,
  onDownload,
}: {
  count: number;
  onGallery: () => void;
  onSelection: () => void;
  onDownload: () => void;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight * 0.72);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-30 border-b border-mist/20 bg-ink/85 backdrop-blur-md transition-transform duration-300",
        visible ? "translate-y-0" : "-translate-y-full",
      )}
    >
      <div className="flex h-16 items-center justify-between gap-3 px-5 md:px-10 lg:px-16">
        <button type="button" onClick={onGallery} className="motion-press flex items-center gap-4">
          <Wordmark className="text-xl" />
          <span className="hidden font-display text-lg font-light italic text-mist sm:inline">
            {PROJECT.name}
          </span>
        </button>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onSelection}
            className="motion-press flex h-11 items-center gap-2 px-3 text-xs tracking-meta text-mist uppercase"
          >
            Selezione
            <span className="grid min-w-6 place-items-center bg-cobalt px-1.5 py-0.5 text-paper tabular-nums">
              {count}
            </span>
          </button>
          <button
            type="button"
            onClick={onDownload}
            aria-label="Scarica tutto"
            className="motion-press grid size-11 place-items-center text-paper sm:hidden"
          >
            <Download size={18} strokeWidth={1.5} />
          </button>
          <button
            type="button"
            onClick={onDownload}
            className="motion-press hidden h-11 border border-paper px-4 text-xs tracking-meta text-paper uppercase hover:bg-paper hover:text-ink sm:inline-flex sm:items-center"
          >
            Scarica
          </button>
        </div>
      </div>
    </header>
  );
}
