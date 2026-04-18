import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import {
  BOOKING_ORIGIN,
  MARKETING_ORIGIN,
  surfaceForHost,
} from "@/lib/urls";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const reqHeaders = await headers();
  const surface = surfaceForHost(reqHeaders.get("host"));
  const origin = surface === "booking" ? BOOKING_ORIGIN : MARKETING_ORIGIN;

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/api", "/_next/"],
      },
    ],
    sitemap: `${origin}/sitemap.xml`,
    host: origin,
  };
}
