"use client";
import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/motion";
import { SITE } from "@/lib/data";
import Photo from "./Photo";
import Heading from "./Heading";
import Ask from "./Ask";

export default function Visit() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      // The sun goes down behind the volcanoes as the page ends.
      gsap.fromTo(".visit-side figure img", { yPercent: -9, scale: 1.2 }, {
        yPercent: 0, scale: 1, ease: "none",
        scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom bottom", scrub: true },
      });
      gsap.from("form > *", {
        y: 24, opacity: 0, duration: 0.6, ease: "power3.out", stagger: 0.08, clearProps: "transform",
        scrollTrigger: { trigger: "form", start: "top 82%" },
      });
    });
  }, { scope: root });
  return (
    <section ref={root} id="visit" className="visit" data-screen aria-labelledby="visit-h">
      <div className="visit-form">
        <Heading id="visit-h">Come up for the day</Heading>
        <Ask />
      </div>
      <div className="visit-side">
        <figure><Photo name="sunset" alt="Sunset over the volcanoes with the Ferris wheel in silhouette" sizes="(max-width: 900px) 100vw, 60vw" pos="60% 62%" /></figure>
        <div className="visit-info">
          <div>
            <h3>Find us</h3>
            <p>{SITE.address}</p>
            <a className="btn btn-ink" href={SITE.maps} target="_blank" rel="noopener noreferrer">Open map</a>
          </div>
          <div>
            <h3>WhatsApp</h3>
            {SITE.whatsapp.map((w) => <a key={w.id} className="tel" href={`https://wa.me/${w.id}`} target="_blank" rel="noopener noreferrer">{w.label}</a>)}
          </div>
          <div>
            <h3>Bring a jacket</h3>
            <p>It can cool to 16°C up here.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
