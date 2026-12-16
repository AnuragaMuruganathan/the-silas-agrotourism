"use client";
import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK, drift } from "@/lib/motion";
import { STABLE } from "@/lib/data";
import Photo from "./Photo";
import Heading from "./Heading";

export default function Stable() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      // Stall doors slide open from the left.
      const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top 72%" } });
      tl.from(".stall", { clipPath: "inset(0% 100% 0% 0%)", duration: 1, ease: "power3.out", stagger: 0.12 })
        // Prices arrive at a canter.
        .from(".fees > div", { x: 60, opacity: 0, duration: 0.7, ease: "power3.out", stagger: 0.08 }, 0.25)
        .from(".stable-copy > .btn", { y: 16, opacity: 0, duration: 0.5, ease: "power3.out", clearProps: "transform" }, 0.75);
      // Riders keep moving across their frames.
      drift(root.current!, "x");
    });
  }, { scope: root });
  return (
    <section ref={root} id="stable" className="stable screen" data-screen aria-labelledby="stable-h">
      <div className="stall s-main" data-drift="5">
        <Photo name="horse-main" alt="Smiling rider on a bay horse at The SILA'S Stable" sizes="(max-width: 900px) 100vw, 44vw" pos="46% 40%" />
      </div>
      <div className="stall s-side" data-drift="6">
        <Photo name="horse-sign" alt="Rider beside the thatched Stable sign" pos="50% 62%" />
      </div>
      <div className="stall s-side" data-drift="6">
        <Photo name="horse-lesson" alt="Riding lesson in the covered arena" pos="50% 60%" />
      </div>
      <div className="stable-copy">
        <Heading id="stable-h">Saddle up at the Stable</Heading>
        <p>First ride or long trail, a guide stays beside you.</p>
        <dl className="fees">
          {STABLE.map((s) => (
            <div key={s.name}>
              <dt>{s.name}<span>{s.detail}</span></dt>
              <dd>{s.price}</dd>
            </div>
          ))}
        </dl>
        <a className="btn btn-sun" href="#visit" data-interest="The SILA'S Stable">Book a ride</a>
      </div>
    </section>
  );
}
