/** Returns a JPEG no larger than `maxSide` pixels, or the original if that wouldn't be smaller. */
export async function shrinkImage(image: Blob, maxSide: number): Promise<Blob> {
  const bitmap = await createImageBitmap(image)
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement("canvas")
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const ctx = canvas.getContext("2d")
  if (!ctx) return image
  // A transparent PNG would otherwise turn black.
  ctx.fillStyle = "#fff"
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  const small = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.85))
  return small && small.size < image.size ? small : image
}
