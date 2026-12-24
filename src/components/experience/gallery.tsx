import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Check, Heart } from "lucide-react";
import { PhotoImage } from "@/components/experience/photo-image";
import { refreshMotion } from "@/components/experience/motion";
import { cn } from "@/lib/cn";
import { FILTERS, type FilterId, type Frame, type Photo } from "@/lib/project";

const SPAN: Record<Frame, string> = {
  feature: "col-span-12 md:col-span-8",
  wide: "col-span-12 md:col-span-8",
  bleed: "col-span-12",
  portrait: "col-span-12 md:col-span-4",
  tall: "col-span-12 md:col-span-4",
  square: "col-span-12 md:col-span-4",
};

const ASPECT: Record<Frame, string> = {
  feature: "aspect-feature",
  wide: "aspect-wide",
  bleed: "aspect-bleed",
  portrait: "aspect-portrait",
  tall: "aspect-tall",
  square: "aspect-square",
};

export function Gallery({
  photos,
  filter,
  onFilter,
  favorites,
  onOpen,
  onToggle,
}: {
  photos: Photo[];
  filter: FilterId;
  onFilter: (filter: FilterId) => void;
  favorites: string[];
  onOpen: (id: string) => void;
  onToggle: (photo: Photo) => void;
}) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !root.current) return;
    gsap.registerPlugin(ScrollTrigger);
    const context = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-clip]").forEach((element) => {
        const top = element.getBoundingClientRect().top;
        if (top < window.innerHeight * 0.92) return;
        gsap.fromTo(
          element,
          { clipPath: "inset(12% 0% 12% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 1.05,
            ease: "power3.out",
            scrollTrigger: { trigger: element, start: "top 92%", once: true },
          },
        );
      });
    }, root);
    refreshMotion();
    return () => context.revert();
  }, [filter]);

  return (
    <section id="consegna" ref={root} className="scroll-mt-20 px-5 py-20 md:px-10 md:py-28 lg:px-16">
      <div className="flex items-end justify-between gap-6">
        <h2 className="font-display text-section leading-display font-light">Consegna</h2>
        <p className="pb-2 text-xs tracking-meta text-mist tabular-nums">{photos.length} fotografie</p>
      </div>

      <div
        className="no-scrollbar mt-8 flex gap-2 overflow-x-auto pb-2"
        role="toolbar"
        aria-label="Filtra la consegna"
      >
        {FILTERS.map((item) => {
          const active = item.id === filter;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => onFilter(item.id)}
              className={cn(
                "motion-press h-11 shrink-0 border px-4 text-xs tracking-meta uppercase",
                active
                  ? "border-paper bg-paper text-ink"
                  : "border-mist/25 text-mist hover:border-mist hover:text-paper",
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="mt-6 grid grid-cols-12 gap-2 md:gap-3">
        {photos.map((photo, index) => {
          const selected = favorites.includes(photo.id);
          return (
            <article key={photo.id} className={cn("relative", SPAN[photo.frame])}>
              <div className={ASPECT[photo.frame]} aria-hidden="true" />
              <button
                type="button"
                data-clip
                onClick={() => onOpen(photo.id)}
                className="group absolute inset-0 overflow-hidden bg-anthracite text-left ring-paper ring-inset focus-visible:ring-2"
              >
                <PhotoImage
                  photo={photo}
                  alt={`${photo.title}, ${photo.category}`}
                  widths={[640, 1100, 1600]}
                  sizes="(max-width: 768px) 100vw, 60vw"
                  priority={index < 2}
                  onLoad={refreshMotion}
                  className="frame-img absolute inset-0 size-full object-cover"
                />
                <span className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-ink/80 to-transparent px-3 pt-12 pb-3">
                  <span className="text-xs tracking-meta text-paper">{photo.index}</span>
                  <span className="text-xs text-mist">{photo.filename}</span>
                </span>
              </button>
              {selected ? (
                <span className="pointer-events-none absolute top-3 left-3 z-10 grid size-7 place-items-center bg-cobalt text-paper">
                  <Check size={14} strokeWidth={2.25} aria-hidden="true" />
                </span>
              ) : null}
              <button
                type="button"
                aria-pressed={selected}
                aria-label={selected ? `Rimuovi ${photo.filename} dalla selezione` : `Aggiungi ${photo.filename} alla selezione`}
                onClick={() => onToggle(photo)}
                className={cn(
                  "motion-press absolute top-2 right-2 z-10 grid size-11 place-items-center",
                  selected ? "bg-cobalt text-paper" : "bg-ink/55 text-paper hover:bg-ink/75",
                )}
              >
                <Heart
                  key={selected ? "on" : "off"}
                  size={18}
                  strokeWidth={1.75}
                  className={cn(selected && "heart-pop fill-current")}
                />
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
