"use client";
import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK, drift } from "@/lib/motion";
import Photo from "./Photo";
import Heading from "./Heading";

export default function Park() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      gsap.from(".park-tile", {
        clipPath: "inset(100% 0% 0% 0%)", duration: 1, ease: "power3.out", stagger: 0.1,
        scrollTrigger: { trigger: ".park-grid", start: "top 95%" },
      });
      gsap.from(".park-head > p", {
        y: 20, opacity: 0, duration: 0.8, ease: "power3.out",
        scrollTrigger: { trigger: root.current, start: "top 62%" },
      });
      drift(root.current!);
    });
  }, { scope: root });
  return (
    <section ref={root} id="park" className="park screen" data-screen aria-labelledby="park-h">
      <div className="park-head">
        <Heading id="park-h">Ten hectares of mountain air</Heading>
        <p>Play, farming and open nature, all in one place.</p>
      </div>
      <div className="park-grid">
        <figure className="park-tile t-wide" data-drift="5">
          <Photo name="playground" alt="Aerial view of the children's playground and its green lawn" sizes="(max-width: 900px) 100vw, 50vw" />
        </figure>
        <figure className="park-tile t-tall" data-drift="7">
          <Photo name="doves" alt="Little girl in pink feeding white doves by the water" sizes="(max-width: 900px) 50vw, 25vw" pos="50% 70%" />
        </figure>
        <blockquote className="park-tile t-quote">
          <p>Good place for everybody.</p>
          <footer>Google review</footer>
        </blockquote>
        <figure className="park-tile t-lawn" data-drift="4">
          <Photo name="lawn" alt="Giant yellow letters spelling The SILAS on the hilltop lawn" sizes="(max-width: 900px) 100vw, 25vw" pos="45% 80%" />
        </figure>
      </div>
    </section>
  );
}
