"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type Variants,
} from "framer-motion";
import {
  ArrowRight,
  BadgeCheck,
  Clock3,
  Flame,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { CountUp, EASE, Marquee } from "./motion";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1200&q=80";

const TICKER = [
  "Wood-fired ovens",
  "56-hour dough",
  "Admin approved menus",
  "Local kitchens",
  "Delivered hot",
  "San Marzano tomatoes",
];

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.15 } },
};

const line: Variants = {
  hidden: { y: "110%" },
  show: { y: "0%", transition: { duration: 0.95, ease: EASE } },
};

const fade: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
};

export default function HomeHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const badgeY = useTransform(scrollYProgress, [0, 1], [0, -60]);
  const glowScale = useTransform(scrollYProgress, [0, 1], [1, 1.25]);

  return (
    <section ref={sectionRef} className="relative overflow-hidden">
      {/* Ambient backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <motion.div
          style={{ scale: glowScale }}
          className="absolute -left-40 -top-40 size-[34rem] rounded-full bg-primary/20 blur-[130px]"
        />
        <div className="absolute -right-24 top-10 size-[30rem] rounded-full bg-orange-400/20 blur-[140px]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] bg-[size:72px_72px] opacity-40 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,black,transparent)]" />
        <span className="absolute -top-10 left-1/2 hidden -translate-x-1/2 select-none font-[family-name:var(--font-display)] text-[18rem] font-bold leading-none text-foreground/[0.03] lg:block">
          PIZZA
        </span>
      </div>

      <div className="container-page relative grid items-center gap-14 py-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:py-24">
        <motion.div variants={container} initial="hidden" animate="show">
          <motion.span
            variants={fade}
            className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-primary"
          >
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary/70" />
              <span className="relative inline-flex size-2 rounded-full bg-primary" />
            </span>
            PizzaHub marketplace
          </motion.span>

          <h1 className="mt-6 font-[family-name:var(--font-display)] text-[2.6rem] font-bold leading-[1.02] tracking-[-0.03em] sm:text-6xl lg:text-[4.2rem]">
            {["Real pizza.", "Real local kitchens."].map((text) => (
              <span key={text} className="block overflow-hidden pb-1">
                <motion.span variants={line} className="block">
                  {text}
                </motion.span>
              </span>
            ))}
            <span className="block overflow-hidden pb-2">
              <motion.span
                variants={line}
                className="block bg-gradient-to-r from-red-600 via-red-500 to-orange-500 bg-clip-text text-transparent"
              >
                Delivered hot.
              </motion.span>
            </span>
          </h1>

          <motion.p
            variants={fade}
            className="mt-6 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg"
          >
            Wood-fired classics and bold new slices from independent pizzerias
            near you. Order in a couple of taps — every pizza is approved by the
            PizzaHub team before it hits the menu.
          </motion.p>

          <motion.div variants={fade} className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/browse-pizza"
              className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-red-600/25 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-red-600/30"
            >
              <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
              <ShoppingBag className="size-4" aria-hidden="true" />
              Browse Pizza
              <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
            </Link>
            <Link
              href="/browse-pizza?sort=newest"
              className="inline-flex items-center gap-2 rounded-full border border-border bg-card/80 px-6 py-3.5 text-sm font-semibold backdrop-blur transition hover:-translate-y-0.5 hover:bg-accent"
            >
              Order Now
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </motion.div>

          <motion.dl
            variants={fade}
            className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-border pt-6"
          >
            {[
              { value: 38, suffix: " min", label: "Avg. delivery" },
              { value: 100, suffix: "%", label: "Admin approved" },
              { value: 9, suffix: "", label: "Pizza categories" },
            ].map((stat) => (
              <div key={stat.label}>
                <dt className="font-[family-name:var(--font-display)] text-2xl font-bold text-foreground sm:text-3xl">
                  <CountUp value={stat.value} suffix={stat.suffix} />
                </dt>
                <dd className="mt-1 text-xs text-muted-foreground">
                  {stat.label}
                </dd>
              </div>
            ))}
          </motion.dl>
        </motion.div>

        {/* Visual */}
        <motion.div
          initial={reduce ? false : { opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.1, ease: EASE, delay: 0.15 }}
          className="relative mx-auto w-full max-w-md lg:max-w-none"
        >
          <motion.div
            style={reduce ? undefined : { y: imageY }}
            className="relative aspect-[4/5] overflow-hidden rounded-[2.5rem] border border-border shadow-2xl shadow-red-950/25"
          >
            <Image
              src={HERO_IMAGE}
              alt="Freshly baked pizza on a wooden board"
              fill
              priority
              unoptimized
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/5 to-transparent" />

            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3 rounded-2xl border border-white/20 bg-black/45 p-4 text-white backdrop-blur-xl">
              <div>
                <p className="text-[10px] uppercase tracking-[0.22em] text-white/70">
                  Today&apos;s favourite
                </p>
                <p className="mt-0.5 text-lg font-semibold">
                  Wood-fired Margherita
                </p>
              </div>
              <span className="rounded-full bg-white px-3 py-1.5 text-sm font-bold text-red-600">
                $14.90
              </span>
            </div>
          </motion.div>

          {/* Rotating seal */}
          <motion.div
            style={reduce ? undefined : { y: badgeY }}
            className="absolute -right-4 -top-6 hidden size-24 text-primary sm:block lg:-right-8"
          >
            <motion.svg
              viewBox="0 0 200 200"
              className="size-full drop-shadow-lg"
              animate={reduce ? undefined : { rotate: 360 }}
              transition={{ duration: 26, repeat: Infinity, ease: "linear" }}
            >
              <defs>
                <path
                  id="hero-seal-path"
                  d="M100,100 m-74,0 a74,74 0 1,1 148,0 a74,74 0 1,1 -148,0"
                />
              </defs>
              <circle cx="100" cy="100" r="98" className="fill-card stroke-border" strokeWidth="2" />
              <text
                className="fill-primary text-[15px] font-bold uppercase"
                style={{ letterSpacing: "0.32em" }}
              >
                <textPath href="#hero-seal-path" startOffset="0">
                  Wood fired · Local kitchens ·
                </textPath>
              </text>
            </motion.svg>
            <span className="absolute inset-0 flex items-center justify-center">
              <Flame className="size-7" aria-hidden="true" />
            </span>
          </motion.div>

          {/* Floating cards */}
          <motion.div
            animate={reduce ? undefined : { y: [0, -9, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -left-3 top-8 hidden items-center gap-2 rounded-2xl border border-border bg-card/95 p-3 shadow-xl backdrop-blur sm:flex lg:-left-10"
          >
            <span className="flex size-9 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600">
              <BadgeCheck className="size-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-semibold">Verified vendors</p>
              <p className="text-[11px] text-muted-foreground">
                Premium kitchens only
              </p>
            </div>
          </motion.div>

          <motion.div
            animate={reduce ? undefined : { y: [0, 10, 0] }}
            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
            className="absolute -right-3 bottom-24 hidden items-center gap-2 rounded-2xl border border-border bg-card/95 p-3 shadow-xl backdrop-blur sm:flex lg:-right-8"
          >
            <span className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Clock3 className="size-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-semibold">38 min average</p>
              <p className="text-[11px] text-muted-foreground">Oven to door</p>
            </div>
          </motion.div>

          <span className="absolute -left-2 bottom-10 inline-flex -rotate-6 items-center gap-1.5 rounded-full bg-foreground px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-background shadow-lg">
            <Sparkles className="size-3" aria-hidden="true" />
            Est. 2026
          </span>
        </motion.div>
      </div>

      {/* Ticker */}
      <div className="relative border-y border-border bg-foreground py-3.5 text-background/70">
        <Marquee items={TICKER} duration={30} />
      </div>
    </section>
  );
}
