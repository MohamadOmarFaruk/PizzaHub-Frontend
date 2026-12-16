"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ChefHat,
  Clock3,
  Flame,
  Leaf,
  ShieldCheck,
  UtensilsCrossed,
} from "lucide-react";
import { Reveal, Stagger, StaggerItem } from "./motion";

const BENEFITS = [
  {
    icon: ShieldCheck,
    title: "Admin reviewed",
    body: "Every new pizza is approved before it can be ordered.",
  },
  {
    icon: ChefHat,
    title: "Vendor owned",
    body: "Vendors manage their own menu and incoming orders.",
  },
  {
    icon: Flame,
    title: "Baked fresh",
    body: "Order snapshots keep the exact pizza and price you chose.",
  },
  {
    icon: Leaf,
    title: "Local first",
    body: "Independent kitchens, not faceless chains.",
  },
];

const VENDOR_PERKS = [
  { icon: Clock3, text: "Go live in minutes with a Premium vendor account" },
  { icon: UtensilsCrossed, text: "Unlimited pizza listings once Premium is active" },
  { icon: ArrowRight, text: "Accept, cancel or complete orders as they arrive" },
];

export default function HomeWhy() {
  const reduce = useReducedMotion();

  return (
    <section id="why" className="container-page py-16 sm:py-20">
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
        <div>
          <Reveal>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
              Why PizzaHub
            </p>
            <h2 className="mt-2 text-3xl font-bold sm:text-4xl">
              A marketplace built around the oven
            </h2>
            <p className="mt-4 text-muted-foreground">
              We keep the experience transparent: approved menus, trusted
              vendors, clear order states and a dashboard for every role.
            </p>
          </Reveal>

          <Stagger step={0.09} className="mt-8 grid gap-5 sm:grid-cols-2">
            {BENEFITS.map((benefit) => (
              <StaggerItem key={benefit.title}>
                <div className="flex gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <benefit.icon className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-semibold">{benefit.title}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {benefit.body}
                    </p>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>

        <Reveal delay={0.1} className="h-full">
          <div className="card-surface relative h-full overflow-hidden">
            <div className="relative overflow-hidden bg-gradient-to-br from-red-600 to-orange-500 p-7 text-white">
              <motion.span
                aria-hidden="true"
                animate={
                  reduce
                    ? undefined
                    : { scale: [1, 1.25, 1], opacity: [0.25, 0.45, 0.25] }
                }
                transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
                className="pointer-events-none absolute -right-10 -top-16 size-56 rounded-full bg-white/25 blur-3xl"
              />
              <p className="relative text-xs font-semibold uppercase tracking-[0.2em] text-white/80">
                For pizzeria owners
              </p>
              <h3 className="relative mt-2 text-2xl font-bold">
                Turn your oven into a storefront
              </h3>
              <p className="relative mt-2 text-sm text-white/85">
                Register as a vendor, add your pizzas and manage orders from one
                focused dashboard.
              </p>
            </div>
            <div className="space-y-4 p-7">
              {VENDOR_PERKS.map((item) => (
                <div key={item.text} className="flex items-start gap-3 text-sm">
                  <item.icon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                  <span>{item.text}</span>
                </div>
              ))}
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/register?role=vendor"
                  className="group inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
                >
                  Join as vendor
                  <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden="true" />
                </Link>
                <Link
                  href="/dashboard/premium"
                  className="inline-flex rounded-full border border-border px-5 py-2.5 text-sm font-semibold transition hover:bg-accent"
                >
                  See Premium
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </div>

      {/* Closing CTA */}
      <Reveal className="mt-16 sm:mt-20">
        <div className="relative overflow-hidden rounded-[2.25rem] bg-[#1b1210] px-6 py-14 text-center text-white sm:px-12 sm:py-20">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_80%_at_50%_0%,rgba(239,68,68,0.45),transparent),radial-gradient(40%_60%_at_85%_100%,rgba(249,115,22,0.3),transparent)]"
          />
          <motion.div
            aria-hidden="true"
            animate={reduce ? undefined : { rotate: 360 }}
            transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
            className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full border border-dashed border-white/15"
          />
          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-white/80">
              <Flame className="size-3.5 text-orange-400" aria-hidden="true" />
              Ovens are on
            </span>
            <h2 className="mx-auto mt-5 max-w-2xl font-[family-name:var(--font-display)] text-3xl font-bold leading-tight sm:text-5xl">
              Hungry yet? Your next favourite slice is{" "}
              <span className="bg-gradient-to-r from-orange-300 to-amber-200 bg-clip-text text-transparent">
                minutes away.
              </span>
            </h2>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                href="/browse-pizza"
                className="group inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#1b1210] transition hover:-translate-y-0.5 hover:bg-white/90"
              >
                Browse Pizza
                <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-white/10"
              >
                Create an account
              </Link>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
