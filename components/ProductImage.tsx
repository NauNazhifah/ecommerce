'use client';

import React, { useState } from 'react';
import { AudioLines } from 'lucide-react';

interface ProductImageProps {
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
}

export function ProductImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  containerClassName = 'w-full h-full',
}: ProductImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`${containerClassName} bg-light-surface-container-low flex flex-col items-center justify-center gap-2 p-3 text-center text-light-on-surface-variant`}
        role="img"
        aria-label={alt}
      >
        <AudioLines className="w-6 h-6 text-light-tertiary shrink-0" aria-hidden="true" />
        <span className="text-label-md line-clamp-2">{alt}</span>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
