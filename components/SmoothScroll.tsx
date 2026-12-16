"use client";
import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger, headerHeight } from "@/lib/motion";

const glide = (t: number) => 1 - Math.pow(1 - t, 4);

/**
 * Smooth scrolling, exact anchor landings, and a soft settle that finishes
 * a scroll on the nearest full-screen section so no screen rests half cut.
 */
export default function SmoothScroll() {
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lenis = reduced ? null : new Lenis({ lerp: 0.11, wheelMultiplier: 1 });
    const tick = (t: number) => lenis?.raf(t * 1000);
    let timer = 0;
    let gliding = false;

    const go = (y: number, duration: number) => {
      if (!lenis) return window.scrollTo(0, y);
      gliding = true;
      lenis.scrollTo(y, { duration, easing: glide, onComplete: () => { gliding = false; } });
    };

    const topOf = (el: Element) => Math.round(el.getBoundingClientRect().top + window.scrollY - headerHeight());

    const settle = () => {
      if (gliding || !matchMedia("(min-width: 1024px) and (min-height: 620px) and (pointer: fine)").matches) return;
      const y = window.scrollY;
      const view = window.innerHeight - headerHeight();
      const stops: number[] = [];
      document.querySelectorAll<HTMLElement>("[data-screen]").forEach((el) => {
        const top = topOf(el);
        stops.push(top);
        if (el.offsetHeight > view * 1.2) stops.push(top + el.offsetHeight - view);
      });
      const near = stops.reduce((a, b) => (Math.abs(b - y) < Math.abs(a - y) ? b : a), stops[0]);
      const gap = Math.abs(near - y);
      if (gap > 3 && gap < view * 0.36) go(near, 0.7);
    };

    const onScroll = () => {
      ScrollTrigger.update();
      clearTimeout(timer);
      timer = window.setTimeout(settle, 170);
    };

    if (lenis) {
      lenis.on("scroll", onScroll);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }

    const cancel = () => { gliding = false; };
    window.addEventListener("wheel", cancel, { passive: true });

    const onClick = (e: MouseEvent) => {
      const link = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!link || e.metaKey || e.ctrlKey) return;
      const id = link.hash.slice(1);
      const target = id === "top" ? document.body : document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      go(id === "top" ? 0 : topOf(target), 1.25);
      history.replaceState(null, "", id === "top" ? location.pathname : link.hash);
      if (id !== "top") {
        target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
      }
    };
    document.addEventListener("click", onClick);

    const onJump = (e: Event) => go((e as CustomEvent<number>).detail, 0.9);
    window.addEventListener("silas:scroll", onJump);

    // A masked photo does not count as visible, so lazy loading would start too late.
    // Fetch each section's photos while it is still more than a screen away.
    const ahead = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      ahead.unobserve(e.target);
      e.target.querySelectorAll<HTMLImageElement>('img[loading="lazy"]').forEach((img) => { img.loading = "eager"; });
    }), { rootMargin: "130% 0px" });
    const watch = () => document.querySelectorAll("main > section").forEach((s) => ahead.observe(s));
    window.addEventListener("scroll", watch, { once: true, passive: true });

    // Land precisely when the page is opened on a section link.
    const deep = location.hash && document.getElementById(location.hash.slice(1));
    document.fonts.ready.then(() => {
      ScrollTrigger.refresh();
      if (deep) window.scrollTo(0, topOf(deep));
    });

    return () => {
      clearTimeout(timer);
      ahead.disconnect();
      window.removeEventListener("scroll", watch);
      gsap.ticker.remove(tick);
      lenis?.destroy();
      window.removeEventListener("wheel", cancel);
      document.removeEventListener("click", onClick);
      window.removeEventListener("silas:scroll", onJump);
    };
  }, []);
  return null;
}
