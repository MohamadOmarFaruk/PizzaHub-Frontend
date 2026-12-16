"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Reveal, Stagger, StaggerItem } from "./motion";

type Category = { name: string; img: string };

export default function HomeCategories({
  categories,
}: {
  categories: Category[];
}) {
  const [hero, ...rest] = categories;

  return (
    <section id="categories" className="container-page py-14 sm:py-20">
      <Reveal className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
            Explore the menu
          </p>
          <h2 className="mt-2 text-3xl font-bold sm:text-4xl">
            Pick your pizza mood
          </h2>
        </div>
        <Link
          href="/browse-pizza"
          className="group inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold transition hover:bg-accent"
        >
          View all pizzas
          <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      </Reveal>

      <Stagger
        step={0.06}
        className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
      >
        {hero && (
          <StaggerItem className="col-span-2 row-span-2">
            <CategoryTile category={hero} featured />
          </StaggerItem>
        )}
        {rest.map((category) => (
          <StaggerItem key={category.name}>
            <CategoryTile category={category} />
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
}

function CategoryTile({
  category,
  featured = false,
}: {
  category: Category;
  featured?: boolean;
}) {
  return (
    <Link
      href={`/browse-pizza?category=${encodeURIComponent(category.name)}`}
      className={`group relative block h-full overflow-hidden rounded-2xl border border-border ${
        featured ? "aspect-square sm:aspect-auto sm:h-full sm:min-h-[20rem]" : "aspect-[4/3]"
      }`}
    >
      <motion.div
        whileHover={{ scale: 1.07 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-0"
      >
        <Image
          src={`https://images.unsplash.com/${category.img}?auto=format&fit=crop&w=900&q=70`}
          alt={category.name}
          fill
          unoptimized
          sizes={featured ? "(max-width: 1024px) 100vw, 50vw" : "(max-width: 640px) 50vw, 25vw"}
          className="object-cover"
        />
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent transition-opacity duration-500 group-hover:from-black/85" />

      <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-2">
        <div>
          <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/60">
            {featured ? "House favourite" : "Category"}
          </span>
          <p
            className={`mt-0.5 font-semibold text-white ${
              featured ? "text-2xl sm:text-3xl" : "text-sm"
            }`}
          >
            {category.name}
          </p>
        </div>
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white/15 text-white opacity-0 backdrop-blur transition duration-300 group-hover:opacity-100">
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}
