import { CarouselItem } from "@/types/carousel";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

export async function getPublicCarouselItems(): Promise<CarouselItem[]> {
  try {
    const normalizedBase = API_BASE_URL.replace(/\/+$/, "");
    const endpoint = normalizedBase.endsWith("/api")
      ? `${normalizedBase}/carousel`
      : `${normalizedBase}/api/carousel`;

    const res = await fetch(endpoint, {
      next: { revalidate: 60 },
    });

    if (!res.ok) {
      return [];
    }

    const data = await res.json();
    if (!Array.isArray(data)) {
      return [];
    }

    return data
      .filter((item) => item && item.isActive !== false && item.mediaUrl)
      .sort(
        (a, b) =>
          Number(a.sortOrder ?? 0) - Number(b.sortOrder ?? 0) ||
          Number(a.id ?? 0) - Number(b.id ?? 0)
      );
  } catch {
    return [];
  }
}