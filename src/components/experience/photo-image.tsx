import { useState } from "react";
import { photoUrl, type Photo } from "@/lib/project";
import { cn } from "@/lib/cn";

type PhotoImageProps = {
  photo: Photo;
  alt: string;
  widths: number[];
  sizes: string;
  className?: string;
  priority?: boolean;
  onLoad?: () => void;
};

export function PhotoImage({
  photo,
  alt,
  widths,
  sizes,
  className,
  priority = false,
  onLoad,
}: PhotoImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span
        className={cn(
          "absolute inset-0 grid place-items-center bg-anthracite px-4 text-center text-xs tracking-meta text-mist",
          className,
        )}
      >
        Immagine non disponibile
      </span>
    );
  }

  const largest = widths[widths.length - 1] ?? 1200;

  return (
    <img
      src={photoUrl(photo, largest)}
      srcSet={widths.map((width) => `${photoUrl(photo, width)} ${width}w`).join(", ")}
      sizes={sizes}
      alt={alt}
      className={className}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      draggable={false}
      onLoad={onLoad}
      onError={() => setFailed(true)}
    />
  );
}
