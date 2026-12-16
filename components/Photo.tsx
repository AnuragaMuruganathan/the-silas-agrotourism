import sizesMap from "@/lib/images.json";

const dims = sizesMap as unknown as Record<string, [number, number]>;

type Props = {
  name: string;
  alt: string;
  sizes?: string;
  priority?: boolean;
  pos?: string;
  className?: string;
};

/** Local, pre-sized WebP with intrinsic dimensions so nothing shifts while loading. */
export default function Photo({ name, alt, sizes = "(max-width: 900px) 100vw, 50vw", priority, pos, className }: Props) {
  const [w, h] = dims[name];
  const srcSet = w >= 900 ? `/img/${name}-720.webp 720w, /img/${name}.webp ${w}w` : undefined;
  return (
    <img
      className={className}
      src={`/img/${name}.webp`}
      srcSet={srcSet}
      sizes={srcSet ? sizes : undefined}
      width={w}
      height={h}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      style={pos ? { objectPosition: pos } : undefined}
    />
  );
}
