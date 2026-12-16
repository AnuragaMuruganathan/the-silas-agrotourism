"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { NAV } from "@/lib/data";

export default function Header() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  const nav = useRef<HTMLElement>(null);
  const pill = useRef<HTMLSpanElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); }),
      { rootMargin: "-50% 0px -50% 0px" },
    );
    document.querySelectorAll("main > [id]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // One green marker slides between the links instead of blinking on and off.
  useEffect(() => {
    const place = () => {
      const p = pill.current!, link = nav.current!.querySelector<HTMLElement>("a[aria-current]:not(.btn)");
      p.style.opacity = link ? "1" : "0";
      if (!link) return;
      p.style.transform = `translate(${link.offsetLeft}px, ${link.offsetTop}px)`;
      p.style.width = `${link.offsetWidth}px`;
      p.style.height = `${link.offsetHeight}px`;
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(nav.current!);
    return () => ro.disconnect();
  }, [active]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setOpen(false); toggle.current?.focus(); }
    };
    const wide = matchMedia("(min-width: 1024px)");
    const onWide = () => wide.matches && setOpen(false);
    document.body.style.overflow = "hidden";
    addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => {
      document.body.style.overflow = "";
      removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  return (
    <header className="site-header">
      <a href="#top" className="brand" onClick={() => setOpen(false)}>
        <Image src="/brand/logo.webp" width={471} height={137} alt="The SILA'S Agrotourism, back to top" priority />
      </a>
      <nav ref={nav} id="site-nav" className={open ? "nav is-open" : "nav"} aria-label="Main">
        <span ref={pill} className="nav-pill" aria-hidden="true" />
        {NAV.map((n) => (
          <a key={n.id} href={`#${n.id}`} aria-current={active === n.id ? "true" : undefined} onClick={() => setOpen(false)}>
            {n.label}
          </a>
        ))}
        <a href="#visit" className="btn btn-sun nav-book" onClick={() => setOpen(false)}>Book a visit</a>
      </nav>
      <button ref={toggle} type="button" className="menu-toggle" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)}>
        {open ? "Close" : "Menu"}
      </button>
    </header>
  );
}
