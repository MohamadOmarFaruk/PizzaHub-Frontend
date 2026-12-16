import SmoothScroll from "@/components/smooth-scroll";
import HomeHero from "@/components/home/hero";
import HomeCategories from "@/components/home/categories";
import HomeFeatured from "@/components/home/featured";
import HomeHowItWorks from "@/components/home/how-it-works";
import HomeWhy from "@/components/home/why";
import { ScrollProgress } from "@/components/home/motion";
import { API_URL } from "@/lib/api-url";
import type { Product } from "@/lib/pizzahub";

export const dynamic = "force-dynamic";

const CATEGORY_CARDS = [
  { name: "Margherita Pizza", img: "photo-1574071318508-1cdbab80d002" },
  { name: "Pepperoni Pizza", img: "photo-1628840042765-356cda07504e" },
  { name: "Cheese Pizza", img: "photo-1548369937-47519962c11a" },
  { name: "BBQ Chicken Pizza", img: "photo-1565299624946-b28f40a0ae38" },
  { name: "Chicken Pizza", img: "photo-1567620905732-2d1ec7ab7445" },
  { name: "Beef Pizza", img: "photo-1594007654729-407eedc4be65" },
  { name: "Seafood Pizza", img: "photo-1571407970349-bc81e7e96d47" },
  { name: "Vegetable Pizza", img: "photo-1595854341625-f33ee10dbf94" },
  { name: "Special Pizza", img: "photo-1604382354936-07c5d9983bd3" },
];

async function getFeaturedProducts(): Promise<Product[]> {
  try {
    const response = await fetch(`${API_URL}/api/products?limit=6&sort=newest`, {
      cache: "no-store",
    });
    if (!response.ok) return [];
    const payload = await response.json();
    return Array.isArray(payload.data) ? payload.data : [];
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const featured = await getFeaturedProducts();

  return (
    <SmoothScroll>
      <ScrollProgress />
      <main className="overflow-x-clip">
        <HomeHero />
        <HomeCategories categories={CATEGORY_CARDS} />
        <HomeFeatured products={featured} />
        <HomeHowItWorks />
        <HomeWhy />
      </main>
    </SmoothScroll>
  );
}
