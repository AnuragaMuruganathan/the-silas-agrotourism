"use client";
import { useRef, useState } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/motion";
import { LESSONS } from "@/lib/data";
import Photo from "./Photo";
import Heading from "./Heading";

/* Planting beds running to the horizon, drawn as the section arrives. */
const ROWS = Array.from({ length: 15 }, (_, i) => {
  const x = -900 + i * 230;
  return `M${x} 620 C ${Math.round(x * 0.62 + 280)} 380, ${Math.round(x * 0.3 + 520)} 180, ${720 + (i - 7) * 26} 0`;
});

export default function Learn() {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(0);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      gsap.fromTo(".furrows path", { strokeDashoffset: 1 }, {
        strokeDashoffset: 0, ease: "none", stagger: 0.03,
        scrollTrigger: { trigger: root.current, start: "top 90%", end: "top 5%", scrub: 0.6 },
      });
      // Panels sprout out of the soil, photos settling as they grow.
      gsap.from(".bed", {
        clipPath: "inset(100% 0% 0% 0% round 10px)", yPercent: 12, duration: 1, ease: "power4.out", stagger: 0.1,
        scrollTrigger: { trigger: ".beds", start: "top 80%" },
      });
      gsap.from(".bed-photo img", {
        scale: 1.35, duration: 1.5, ease: "power3.out", stagger: 0.1,
        scrollTrigger: { trigger: ".beds", start: "top 80%" },
      });
    });
  }, { scope: root });
  return (
    <section ref={root} id="learn" className="learn screen" data-screen aria-labelledby="learn-h">
      <svg className="furrows" viewBox="0 0 1440 620" preserveAspectRatio="none" aria-hidden="true">
        {ROWS.map((d, i) => <path key={i} d={d} pathLength={1} />)}
      </svg>
      <div className="learn-head">
        <Heading id="learn-h">Put the books down and pick a strawberry</Heading>
      </div>
      <ul className="beds">
        {LESSONS.map((l, i) => (
          <li key={l.name} className={i === open ? "bed is-open" : "bed"} onPointerEnter={(e) => { if (e.pointerType === "mouse") setOpen(i); }}>
            <button type="button" onClick={() => setOpen(i)} onFocus={() => setOpen(i)} aria-describedby={`bed-${i}`}>
              <span className="bed-photo"><Photo name={l.img} alt={l.alt} pos={l.pos} sizes="(max-width: 900px) 100vw, 45vw" /></span>
              <span className="bed-name">{l.name}</span>
              <span className="bed-price">{l.price}</span>
            </button>
            <p id={`bed-${i}`}>{l.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
