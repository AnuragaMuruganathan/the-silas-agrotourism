"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { RIDES } from "@/lib/data";
import { ScrollTrigger, useGSAP, headerHeight, gsap, MOTION_OK } from "@/lib/motion";
import Photo from "./Photo";
import Heading from "./Heading";

const WheelScene = dynamic(() => import("./WheelScene"), { ssr: false });
const LAST = RIDES.length - 1;

/** Dwells on each ride and moves briskly between them. */
const detent = (x: number) => {
  const i = Math.floor(x);
  const k = Math.min(1, Math.max(0, (x - i - 0.22) / 0.56));
  return i + k * k * (3 - 2 * k);
};

export default function Rides() {
  const root = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const kick = useRef<() => void>(() => {});
  const [active, setActive] = useState(0);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);

  // The 3D bundle loads only when the section is less than a screen away.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      // Without WebGL the ride photos stay in place of the wheel.
      if (document.createElement("canvas").getContext("webgl2")) setNear(true);
    }, { rootMargin: "80% 0px" });
    io.observe(root.current!);
    return () => io.disconnect();
  }, []);

  useGSAP(() => {
    // The wheel is already turning as it rolls into view, and settles on the first ride.
    gsap.matchMedia().add(MOTION_OK, () => {
      ScrollTrigger.create({
        trigger: root.current,
        start: "top bottom",
        end: () => `top ${headerHeight()}`,
        onUpdate: (self) => {
          progress.current = -2.5 * (1 - self.progress);
          kick.current();
        },
      });
    });
    ScrollTrigger.create({
      trigger: root.current,
      start: () => `top ${headerHeight()}`,
      end: "bottom bottom",
      onUpdate: (self) => {
        progress.current = detent(self.progress * LAST);
        setActive(Math.round(progress.current));
        kick.current();
      },
    });
  }, { scope: root });

  const jump = (i: number) => {
    const el = root.current!;
    const top = el.getBoundingClientRect().top + window.scrollY - headerHeight();
    const track = el.offsetHeight - (window.innerHeight - headerHeight());
    window.dispatchEvent(new CustomEvent("silas:scroll", { detail: top + (track * i) / LAST }));
  };

  return (
    <section ref={root} id="rides" className="rides" data-screen aria-labelledby="rides-h">
      <div className="rides-stage screen">
        <div className="rides-board">
          <Heading id="rides-h">Take the wheel</Heading>
          <ul>
            {RIDES.map((r, i) => (
              <li key={r.name} className={i === active ? "is-active" : undefined}>
                <button type="button" onClick={() => jump(i)} aria-current={i === active ? "true" : undefined}>
                  <span className="ride-name">{r.name}</span>
                  <span className="ride-price">{r.price}</span>
                </button>
                <div className="ride-more"><p>{r.text}</p></div>
              </li>
            ))}
          </ul>
        </div>
        <div className="rides-wheel" role="img" aria-label={`${RIDES[active].name}: ${RIDES[active].alt}`}>
          {near && <WheelScene progress={progress} kick={kick} onReady={onReady} />}
          {!ready && <Photo name={RIDES[active].img} alt="" sizes="(max-width: 900px) 100vw, 60vw" />}
        </div>
      </div>
    </section>
  );
}
