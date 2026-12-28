import Image from "next/image";

interface EstateImageProps {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
}

// Local estate photos are 1344 × 756. Admin-provided external URLs keep their
// original dimensions and do not need an open remote image proxy.
export function EstateImage({ src, alt, sizes, priority = false, className }: EstateImageProps) {
  if (!src.startsWith("/images/")) {
    return (
      <img
        src={src}
        alt={alt}
        className={className}
        decoding="async"
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
      />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={1344}
      height={756}
      sizes={sizes}
      priority={priority}
      className={className}
    />
  );
}
