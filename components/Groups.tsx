"use client";
import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK, drift } from "@/lib/motion";
import Photo from "./Photo";
import Heading from "./Heading";

const SPACES = [
  { n: 500, plus: "+", name: "Open fields", img: "field", alt: "Large group gathered in a ring on the hilltop field", pos: "50% 50%" },
  { n: 300, plus: "", name: "Harmony Hall", img: "harmony", alt: "Harmony Hall set for a meeting with a stage", pos: "50% 50%" },
  { n: 100, plus: "", name: "Bale Bambu", img: "bamboo", alt: "Meeting under the woven bamboo roof of Bale Bambu", pos: "50% 62%" },
];

export default function Groups() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      gsap.from(".space", {
        clipPath: (i: number) => (i % 2 ? "inset(0% 100% 0% 0%)" : "inset(0% 0% 0% 100%)"), duration: 1, ease: "power3.out", stagger: 0.1,
        scrollTrigger: { trigger: ".spaces", start: "top 85%" },
      });
      drift(root.current!);
      gsap.from(".ticks li", {
        scale: 0.9, opacity: 0, duration: 0.45, ease: "back.out(1.6)", stagger: 0.07,
        scrollTrigger: { trigger: ".ticks", start: "top 85%" },
      });
      gsap.utils.toArray<HTMLElement>(".count").forEach((el) => {
        const o = { v: 0 };
        el.textContent = "0";
        gsap.to(o, {
          v: Number(el.dataset.n), duration: 1.6, ease: "power3.out", snap: { v: 1 },
          onUpdate: () => { el.textContent = String(o.v); },
          scrollTrigger: { trigger: ".spaces", start: "top 80%" },
        });
      });
    });
  }, { scope: root });
  return (
    <section ref={root} id="groups" className="groups screen" data-screen aria-labelledby="groups-h">
      <div className="groups-copy">
        <Heading id="groups-h">Bring the whole team</Heading>
        <p>Games and team building, from 20 people.</p>
        <p className="groups-price">Rp160.000 to Rp250.000 <span>per person</span></p>
        <ul className="ticks">
          <li>Entry</li><li>Game master</li><li>Refreshments</li><li>Insurance</li>
        </ul>
        <a className="btn btn-sun" href="#visit" data-interest="Team building">Plan your event</a>
      </div>
      <ul className="spaces">
        {SPACES.map((s) => (
          <li key={s.name} className="space">
            <figure data-drift="5"><Photo name={s.img} alt={s.alt} pos={s.pos} sizes="(max-width: 900px) 100vw, 40vw" /></figure>
            <div>
              <p className="space-n"><span className="count" data-n={s.n}>{s.n}</span>{s.plus} <small>people</small></p>
              <h3>{s.name}</h3>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
