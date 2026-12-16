"use client";
import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/motion";
import Photo from "./Photo";
import Heading from "./Heading";

export default function Dining() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      // Served on a round plate that opens to the full table.
      // Both shapes are spelled out: a circle cannot tween to the default "none".
      gsap.fromTo(".table", { clipPath: "circle(26% at 50% 50%)" }, {
        clipPath: "circle(75% at 50% 50%)", duration: 1, ease: "power3.out", stagger: 0.12, clearProps: "clipPath",
        scrollTrigger: { trigger: root.current, start: "top 85%" },
      });
      // The plate turns as it is set down.
      gsap.from(".table img", {
        rotation: -16, scale: 1.5, duration: 1.4, ease: "power3.out", stagger: 0.12,
        scrollTrigger: { trigger: root.current, start: "top 85%" },
      });
      gsap.from(".dish > div, .abian", {
        y: 26, opacity: 0, duration: 0.7, ease: "power3.out", stagger: 0.12, delay: 0.2,
        scrollTrigger: { trigger: root.current, start: "top 78%" },
      });
    });
  }, { scope: root });
  return (
    <section ref={root} id="dining" className="dining screen" data-screen aria-labelledby="dining-h">
      <div className="dish d-main">
        <figure className="table"><Photo name="pondok" alt="Wooden tables under the open roof of De Pondok Restaurant" sizes="(max-width: 900px) 100vw, 55vw" /></figure>
        <div>
          <h3>De Pondok Restaurant</h3>
          <p>Indonesian and international buffet, Bedugul vegetables.</p>
        </div>
      </div>
      <div className="dining-side">
        <Heading id="dining-h">Farm to table</Heading>
        <div className="dish">
          <figure className="table"><Photo name="kincir" alt="Bright greenhouse food court with wooden tables and bougainvillea" sizes="(max-width: 900px) 100vw, 40vw" pos="50% 60%" /></figure>
          <div>
            <h3>Rumah Kincir Food Court</h3>
            <p>Soto, bakso, fries and fresh juice.</p>
          </div>
        </div>
        <div className="abian">
          <h3>Warung Abian</h3>
          <p>Hot coffee while the little ones play.</p>
        </div>
      </div>
    </section>
  );
}
