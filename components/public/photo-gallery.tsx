"use client";

import * as React from "react";
import Image from "next/image";
import * as Dialog from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, X, Images } from "lucide-react";
import { cn } from "@/lib/utils";

export type GalleryImage = {
  src: string;
  alt: string;
};

const FALLBACK =
  "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1600&q=80";

export function PhotoGallery({
  images,
  viewAllLabel,
}: {
  images: GalleryImage[];
  viewAllLabel: string;
}) {
  const [open, setOpen] = React.useState(false);
  const [current, setCurrent] = React.useState(0);

  const safeImages =
    images.length > 0 ? images : [{ src: FALLBACK, alt: "" }];

  const openAt = (index: number) => {
    setCurrent(index);
    setOpen(true);
  };

  const next = () =>
    setCurrent((c) => (c + 1) % safeImages.length);
  const prev = () =>
    setCurrent((c) => (c - 1 + safeImages.length) % safeImages.length);

  return (
    <>
      <div className="grid grid-cols-1 gap-2 md:grid-cols-4 md:grid-rows-2 md:h-[60vh] md:max-h-[640px]">
        <button
          type="button"
          onClick={() => openAt(0)}
          className="relative aspect-[4/3] overflow-hidden rounded-2xl md:col-span-2 md:row-span-2 md:aspect-auto md:h-full"
        >
          <Image
            src={safeImages[0]!.src}
            alt={safeImages[0]!.alt}
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            priority
            className="object-cover transition-transform hover:scale-105"
          />
        </button>
        {safeImages.slice(1, 5).map((img, i) => (
          <button
            key={i}
            type="button"
            onClick={() => openAt(i + 1)}
            className={cn(
              "relative hidden overflow-hidden rounded-2xl md:block",
              i === 3 && "relative",
            )}
          >
            <Image
              src={img.src}
              alt={img.alt}
              fill
              sizes="25vw"
              className="object-cover transition-transform hover:scale-105"
            />
            {i === 3 && safeImages.length > 5 ? (
              <span className="absolute inset-0 flex items-center justify-center bg-black/40 text-sm font-medium text-white">
                <Images className="mr-2 h-4 w-4" />
                +{safeImages.length - 5}
              </span>
            ) : null}
          </button>
        ))}
        {safeImages.length > 1 ? (
          <button
            type="button"
            onClick={() => openAt(0)}
            className="absolute right-6 top-6 inline-flex items-center gap-2 rounded-full bg-white/95 px-4 py-2 text-xs font-medium text-[var(--color-foreground)] shadow-sm md:hidden"
          >
            <Images className="h-4 w-4" />
            {viewAllLabel}
          </button>
        ) : null}
      </div>

      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[80] bg-black/95" />
          <Dialog.Content
            className="fixed inset-0 z-[90] flex flex-col"
            aria-describedby={undefined}
          >
            <Dialog.Title className="sr-only">{viewAllLabel}</Dialog.Title>
            <div className="flex items-center justify-between p-4 text-white">
              <span className="text-sm">
                {current + 1} / {safeImages.length}
              </span>
              <Dialog.Close asChild>
                <button
                  type="button"
                  aria-label="Close"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
                >
                  <X className="h-5 w-5" />
                </button>
              </Dialog.Close>
            </div>
            <div className="relative flex flex-1 items-center justify-center p-4">
              <button
                type="button"
                onClick={prev}
                aria-label="Previous"
                className="absolute left-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <div className="relative h-full max-h-[calc(100vh-120px)] w-full max-w-5xl">
                <Image
                  src={safeImages[current]!.src}
                  alt={safeImages[current]!.alt}
                  fill
                  sizes="100vw"
                  className="object-contain"
                />
              </div>
              <button
                type="button"
                onClick={next}
                aria-label="Next"
                className="absolute right-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
