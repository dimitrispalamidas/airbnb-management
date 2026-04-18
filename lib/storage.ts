import { publicEnv } from "@/lib/env";

const BUCKET = "property-images";

export function publicImageUrl(path: string | null | undefined): string {
  if (!path) return "";
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  const base = publicEnv.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "") ?? "";
  if (!base) return "";
  return `${base}/storage/v1/object/public/${BUCKET}/${path.replace(/^\//, "")}`;
}
