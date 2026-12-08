import type { Area } from "react-easy-crop";

/** Book images are cropped to the storefront's 2:3 cover shape before upload. */
export const COVER_ASPECT = 2 / 3;
/** Shop logos are square. */
export const LOGO_ASPECT = 1;

/**
 * Draws `area` (source pixels) of `file` onto a canvas `aspect` wide/high and at most `maxWidth` wide, and returns it
 * as a JPEG.
 */
export async function cropImage(
  file: File,
  area: Area,
  aspect: number,
  maxWidth: number,
): Promise<File> {
  const bitmap = await createImageBitmap(file);
  const width = Math.round(Math.min(area.width, maxWidth));
  const height = Math.round(width / aspect);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff"; // transparent PNGs become white, not black, as JPEG
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(
    bitmap,
    area.x,
    area.y,
    area.width,
    area.height,
    0,
    0,
    width,
    height,
  );
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.9),
  );
  if (!blob) throw new Error("Could not encode the cropped image");
  return new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", {
    type: "image/jpeg",
  });
}
