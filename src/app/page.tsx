import SmoothScroll from "@/components/smooth-scroll";
import HomeHero from "@/components/home/hero";
import HomeCategories from "@/components/home/categories";
import HomeFeatured from "@/components/home/featured";
import HomeHowItWorks from "@/components/home/how-it-works";
import HomeWhy from "@/components/home/why";
import { ScrollProgress } from "@/components/home/motion";
import { API_URL } from "@/lib/api-url";
import type { MenuItem } from "@/lib/pizzahub";

export const dynamic = "force-dynamic";

const CATEGORY_CARDS = [
  { name: "Classic Pizzas", img: "photo-1574071318508-1cdbab80d002" },
  { name: "Vegetarian Pizzas", img: "photo-1595854341625-f33ee10dbf94" },
  { name: "Meat Lovers", img: "photo-1628840042765-356cda07504e" },
  { name: "Specialty / Gourmet Pizzas", img: "photo-1604382354936-07c5d9983bd3" },
  { name: "Sides & Appetizers", img: "photo-1565299624946-b28f40a0ae38" },
  { name: "Beverages & Desserts", img: "photo-1567620905732-2d1ec7ab7445" },
];

async function getFeaturedItems(): Promise<MenuItem[]> {
  try {
    const response = await fetch(
      `${API_URL}/api/menu-items?featured=true&limit=6`,
      { cache: "no-store" },
    );
    if (!response.ok) return [];
    const payload = await response.json();
    return Array.isArray(payload.data) ? payload.data : [];
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const featured = await getFeaturedItems();

  return (
    <SmoothScroll>
      <ScrollProgress />
      <main className="overflow-x-clip">
        <HomeHero />
        <HomeCategories categories={CATEGORY_CARDS} />
        <HomeFeatured items={featured} />
        <HomeHowItWorks />
        <HomeWhy />
      </main>
    </SmoothScroll>
  );
}
