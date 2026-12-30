import { cn } from "@/lib/utils"

/** A real screenshot of the app with sample data, from public/screens. */
export function Screen({ name, alt, width, height, className }: { name: string; alt: string; width: number; height: number; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- already sized and compressed
    <img src={`/screens/${name}.webp`} alt={alt} width={width} height={height} loading="lazy" decoding="async" draggable={false} className={cn("block w-full h-auto", className)} />
  )
}
