import JSZip from "jszip";
import { photoUrl, PROJECT, type Photo } from "@/lib/project";

function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 2500);
}

export async function downloadPhoto(photo: Photo, signal?: AbortSignal) {
  const response = await fetch(photoUrl(photo, 1800), { signal });
  if (!response.ok) throw new Error(photo.filename);
  saveBlob(await response.blob(), photo.filename);
}

export async function downloadArchive(
  photos: Photo[],
  filename: string,
  onProgress: (ratio: number, label: string) => void,
  signal?: AbortSignal,
) {
  const zip = new JSZip();
  const folder = zip.folder("Villa-Aurea");
  if (!folder) throw new Error("archivio");

  for (let index = 0; index < photos.length; index += 1) {
    if (signal?.aborted) return;
    const photo = photos[index];
    if (!photo) continue;
    onProgress(index / photos.length, photo.filename);
    const response = await fetch(photoUrl(photo, 1400), { signal });
    if (!response.ok) throw new Error(photo.filename);
    folder.file(photo.filename, await response.arrayBuffer());
  }

  if (signal?.aborted) return;

  const lines = [
    `${PROJECT.studio}  ·  ${PROJECT.wordmark}`,
    PROJECT.payoff,
    "",
    PROJECT.name,
    `Cliente  ${PROJECT.client}`,
    `Fotografa  ${PROJECT.photographer}`,
    `Shooting  ${PROJECT.shoot}`,
    `Consegna  ${PROJECT.delivery}`,
    "",
    "Questo archivio contiene le prove web della consegna.",
    "",
    ...photos.map((photo) => `${photo.filename}  ${photo.title}`),
  ];
  folder.file("LEGGIMI.txt", lines.join("\n"));

  onProgress(0.94, "Compressione");
  const blob = await zip.generateAsync({ type: "blob" });
  if (signal?.aborted) return;
  onProgress(1, filename);
  saveBlob(blob, filename);
}
