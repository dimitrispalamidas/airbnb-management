"use client";

import * as React from "react";
import Image from "next/image";
import { toast } from "sonner";
import {
  ArrowDown,
  ArrowUp,
  ImagePlus,
  Star,
  StarOff,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { publicImageUrl } from "@/lib/storage";
import {
  deletePropertyImage,
  reorderImages,
  setCoverImage,
  updateImageAlt,
  uploadPropertyImages,
} from "@/app/actions/property-images";
import type { PropertyImage } from "@/lib/supabase/types";
import { AD } from "@/lib/admin/strings";

const ERROR_MAP: Record<string, string> = {
  no_files: AD.imageManager.errors.no_files,
  invalid_type: AD.imageManager.errors.invalid_type,
  too_large: AD.imageManager.errors.too_large,
  upload_failed: AD.imageManager.errors.upload_failed,
  server_error: AD.imageManager.errors.server_error,
};

export function ImageManager({
  propertyId,
  images,
}: {
  propertyId: string;
  images: PropertyImage[];
}) {
  const [order, setOrder] = React.useState(images);
  const [prevImages, setPrevImages] = React.useState(images);
  const [uploading, setUploading] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  if (images !== prevImages) {
    setPrevImages(images);
    setOrder(images);
  }

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    const fd = new FormData();
    Array.from(files).forEach((f) => fd.append("files", f));
    setUploading(true);
    const result = await uploadPropertyImages(propertyId, fd);
    setUploading(false);
    if (result.ok) {
      toast.success(
        files.length === 1
          ? AD.imageManager.uploadSuccessOne
          : AD.imageManager.uploadSuccessMany.replace(
              "{n}",
              String(files.length),
            ),
      );
    } else {
      toast.error(
        ERROR_MAP[result.message ?? ""] ?? AD.imageManager.uploadFailed,
      );
    }
    if (inputRef.current) inputRef.current.value = "";
  }

  async function move(id: string, dir: -1 | 1) {
    const idx = order.findIndex((i) => i.id === id);
    const target = idx + dir;
    if (idx < 0 || target < 0 || target >= order.length) return;
    const next = [...order];
    [next[idx], next[target]] = [next[target], next[idx]];
    setOrder(next);
    const ids = next.map((i) => i.id);
    const result = await reorderImages(propertyId, ids);
    if (!result.ok) {
      toast.error(AD.imageManager.reorderFailed);
      setOrder(order);
    }
  }

  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleFiles(e.dataTransfer.files);
        }}
        className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[var(--color-admin-border)] bg-[var(--color-admin-muted)]/40 px-4 py-10 text-center"
      >
        <UploadCloud className="h-6 w-6 text-[var(--color-admin-muted-foreground)]" />
        <p className="text-sm text-[var(--color-admin-foreground)]">
          {AD.imageManager.dragDropHint}
        </p>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
        >
          <ImagePlus className="h-4 w-4" />
          {uploading ? AD.imageManager.uploading : AD.imageManager.chooseFiles}
        </Button>
        <p className="text-[11px] text-[var(--color-admin-muted-foreground)]">
          {AD.imageManager.formatsHint}
        </p>
      </div>

      {order.length === 0 ? null : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {order.map((img, i) => (
            <li
              key={img.id}
              className="overflow-hidden rounded-xl border border-[var(--color-admin-border)] bg-[var(--color-admin-surface)]"
            >
              <div className="relative aspect-[4/3] bg-[var(--color-admin-muted)]">
                <Image
                  src={publicImageUrl(img.storage_path)}
                  alt={img.alt?.en || AD.imageManager.altDefault}
                  fill
                  sizes="(min-width:1024px) 25vw, 50vw"
                  className="object-cover"
                />
                {img.is_cover ? (
                  <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 text-[10px] uppercase tracking-wider text-white">
                    <Star className="h-3 w-3" /> {AD.imageManager.cover}
                  </span>
                ) : null}
              </div>

              <div className="space-y-2 p-3">
                <AltForm image={img} propertyId={propertyId} />

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => move(img.id, -1)}
                      disabled={i === 0}
                      aria-label={AD.imageManager.moveUp}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--color-admin-muted-foreground)] hover:bg-[var(--color-admin-muted)] disabled:opacity-30"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => move(img.id, 1)}
                      disabled={i === order.length - 1}
                      aria-label={AD.imageManager.moveDown}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--color-admin-muted-foreground)] hover:bg-[var(--color-admin-muted)] disabled:opacity-30"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="flex items-center gap-1">
                    {img.is_cover ? (
                      <span className="inline-flex h-8 w-8 items-center justify-center text-[var(--color-warning)]">
                        <StarOff className="h-4 w-4 opacity-30" />
                      </span>
                    ) : (
                      <form action={setCoverImage}>
                        <input type="hidden" name="property_id" value={propertyId} />
                        <input type="hidden" name="image_id" value={img.id} />
                        <button
                          type="submit"
                          aria-label={AD.imageManager.setCover}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--color-admin-muted-foreground)] hover:bg-[var(--color-admin-muted)] hover:text-[var(--color-warning)]"
                        >
                          <Star className="h-4 w-4" />
                        </button>
                      </form>
                    )}
                    <form action={deletePropertyImage}>
                      <input type="hidden" name="property_id" value={propertyId} />
                      <input type="hidden" name="id" value={img.id} />
                      <button
                        type="submit"
                        aria-label={AD.imageManager.deleteImage}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--color-admin-muted-foreground)] hover:bg-[var(--color-admin-muted)] hover:text-[var(--color-danger)]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function AltForm({
  image,
  propertyId,
}: {
  image: PropertyImage;
  propertyId: string;
}) {
  const [pending, startTransition] = React.useTransition();
  return (
    <form
      action={(fd) => {
        startTransition(async () => {
          const result = await updateImageAlt(fd);
          if (result.ok) toast.success(AD.imageManager.altSaved);
          else toast.error(AD.imageManager.altSaveFailed);
        });
      }}
      className="grid grid-cols-2 gap-1"
    >
      <input type="hidden" name="id" value={image.id} />
      <input type="hidden" name="property_id" value={propertyId} />
      <input
        name="alt_el"
        defaultValue={image.alt?.el ?? ""}
        placeholder={AD.imageManager.placeholderAltEl}
        maxLength={200}
        className="h-8 rounded-md border border-[var(--color-admin-border)] bg-[var(--color-admin-muted)] px-2 text-xs text-[var(--color-admin-foreground)]"
      />
      <input
        name="alt_en"
        defaultValue={image.alt?.en ?? ""}
        placeholder={AD.imageManager.placeholderAltEn}
        maxLength={200}
        className="h-8 rounded-md border border-[var(--color-admin-border)] bg-[var(--color-admin-muted)] px-2 text-xs text-[var(--color-admin-foreground)]"
      />
      <button
        type="submit"
        disabled={pending}
        className="col-span-2 mt-1 h-7 rounded-md border border-[var(--color-admin-border)] text-[11px] text-[var(--color-admin-muted-foreground)] hover:bg-[var(--color-admin-muted)]"
      >
        {pending ? AD.common.saving : AD.imageManager.saveAlt}
      </button>
    </form>
  );
}
