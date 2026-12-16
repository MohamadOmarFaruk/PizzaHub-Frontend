"use client";

import { motion } from "framer-motion";
import { MapPin, ShoppingBag, Truck } from "lucide-react";
import { Reveal, Stagger, StaggerItem } from "./motion";

const STEPS = [
  {
    icon: MapPin,
    title: "Find your favourite",
    body: "Filter approved menu items by category, location, price or name from local vendors.",
  },
  {
    icon: ShoppingBag,
    title: "Place your order",
    body: "Pick a delivery date and address, add a message, and send the order straight to the kitchen.",
  },
  {
    icon: Truck,
    title: "Kitchen responds",
    body: "The vendor accepts or rejects your order. Follow every status on the timeline in your dashboard.",
  },
];

export default function HomeHowItWorks() {
  return (
    <section id="how-it-works" className="relative border-y border-border bg-card/60">
      <div className="container-page py-16 sm:py-20">
        <Reveal className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
            Simple by design
          </p>
          <h2 className="mt-2 text-3xl font-bold sm:text-4xl">
            How PizzaHub works
          </h2>
        </Reveal>

        <div className="relative mt-10">
          <motion.span
            aria-hidden="true"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 1.3, ease: [0.16, 1, 0.3, 1] }}
            className="absolute left-[8%] right-[8%] top-9 hidden h-px origin-left bg-gradient-to-r from-primary/10 via-primary/50 to-primary/10 md:block"
          />

          <Stagger step={0.14} className="grid gap-5 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <StaggerItem key={step.title} className="h-full">
                <div className="group card-surface relative h-full overflow-hidden p-6 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/10">
                  <span className="pointer-events-none absolute -right-1 -top-3 select-none font-[family-name:var(--font-display)] text-6xl font-bold text-foreground/[0.05] transition-colors duration-300 group-hover:text-primary/10">
                    0{index + 1}
                  </span>
                  <span className="relative flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105">
                    <step.icon className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 text-lg font-semibold">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {step.body}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </div>
    </section>
  );
}
