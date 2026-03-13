"use client";

import { useState } from "react";

interface ImagesGalleryProps {
  imageUrls: string[];
  title: string;
}

const ImagesGallery = ({ imageUrls, title }: ImagesGalleryProps) => {
  const [activeIndex, setActiveIndex] = useState(0);

  // Pad to always show 4 thumbnails
  const thumbs = [...imageUrls, ...Array(Math.max(0, 4 - imageUrls.length)).fill(null)];

  return (
    <div className="w-full flex flex-col gap-3">
      {/* Main image */}
      <div className="w-full h-[50vh] md:h-[70vh] border rounded-2xl overflow-hidden bg-muted/30">
        {imageUrls[activeIndex] ? (
          <img
            src={imageUrls[activeIndex]}
            alt={title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">
            Aucune image
          </div>
        )}
      </div>

      {/* Thumbnails */}
      <div className="w-full grid grid-cols-4 gap-2 md:gap-3">
        {thumbs.slice(0, 4).map((url, i) => (
          <button
            key={i}
            onClick={() => url && setActiveIndex(i)}
            className={`w-full h-20 md:h-28 rounded-xl overflow-hidden border-2 transition-all ${
              i === activeIndex && url
                ? "border-primary"
                : "border-transparent opacity-60 hover:opacity-100"
            } ${!url ? "cursor-default bg-muted/20" : "bg-muted/20"}`}
          >
            {url && (
              <img src={url} alt={`${title} ${i + 1}`} className="w-full h-full object-cover" />
            )}
          </button>
        ))}
      </div>
    </div>
  );
};

export default ImagesGallery;