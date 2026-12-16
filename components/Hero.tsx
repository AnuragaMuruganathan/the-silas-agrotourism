"use client";
import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK, headerHeight } from "@/lib/motion";
import Photo from "./Photo";
import Heading from "./Heading";
import Mist from "./Mist";

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      gsap.fromTo(".hero-photo", { scale: 1.05 }, { scale: 1, duration: 3, ease: "power2.out", force3D: true });
      // The words clear before the mist reaches them.
      gsap.to(".hero-copy", { autoAlpha: 0, y: -24, ease: "none", scrollTrigger: { trigger: root.current, start: () => `top+=40 ${headerHeight()}`, end: "+=200", scrub: true } });
      // The view pushes in as you scroll away.
      gsap.to(".hero-photo img", { scale: 1.14, ease: "none", scrollTrigger: { trigger: root.current, start: () => `top ${headerHeight()}`, end: "bottom top", scrub: true } });
    });
    // The photo leans gently with the pointer.
    mm.add(`${MOTION_OK} and (pointer: fine)`, () => {
      const el = root.current!;
      const x = gsap.quickTo(".hero-drift", "x", { duration: 1.2, ease: "power3.out" });
      const y = gsap.quickTo(".hero-drift", "y", { duration: 1.2, ease: "power3.out" });
      const move = (e: PointerEvent) => { x((0.5 - e.clientX / innerWidth) * 26); y((0.5 - e.clientY / innerHeight) * 16); };
      const rest = () => { x(0); y(0); };
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", rest);
      return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", rest); };
    });
  }, { scope: root });
  return (
    <section ref={root} className="hero screen" data-screen aria-label="Introduction">
      <div className="hero-drift"><div className="hero-photo">
        <Photo name="hero" alt="Sunrise behind The SILA'S Ferris wheel, above the forest of Bedugul" sizes="130vw" priority />
      </div></div>
      <Mist />
      <div className="hero-copy">
        <Heading as="h1" onLoad>{"The right place to be happy, fun & learning"}</Heading>
        <p>A family farm park in the hills of Bedugul, Bali.</p>
        <div className="row">
          <a className="btn btn-sun" href="#visit">Book a visit</a>
          <a className="btn btn-mist" href="#rides">See the rides</a>
        </div>
      </div>
    </section>
  );
}
