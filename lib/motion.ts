"use client";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export const MOTION_OK = "(prefers-reduced-motion: no-preference)";
export { gsap, ScrollTrigger, useGSAP };

/** Photos marked data-drift slide slowly inside their frame as the section passes. */
export const drift = (root: HTMLElement, axis: "x" | "y" = "y") => {
  root.querySelectorAll<HTMLElement>("[data-drift]").forEach((box) => {
    const amount = Number(box.dataset.drift) || 5;
    const key = axis === "x" ? "xPercent" : "yPercent";
    gsap.fromTo(box.querySelector("img"), { [key]: -amount, scale: 1 + amount / 40 }, {
      [key]: amount, ease: "none",
      scrollTrigger: { trigger: box, start: "top bottom", end: "bottom top", scrub: true },
    });
  });
};

/** Height of the sticky header, read from the CSS token. */
export const headerHeight = () => document.querySelector<HTMLElement>(".site-header")?.offsetHeight ?? 0;
