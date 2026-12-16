"use client";
import { useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP, headerHeight } from "@/lib/motion";
import Photo from "./Photo";
import Heading from "./Heading";
import Embers from "./Embers";

/* The green door in hobbit.webp, as fractions of the image. */
const IMG = { w: 1920, h: 1280 };
const DOOR = { x: 0.5215, y: 0.532, rx: 0.0735, ry: 0.196 };

/** Scroll opens the round door: its outline grows until you are standing in the camp. */
export default function Stay() {
  const root = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const house = useRef<HTMLDivElement>(null);
  const camp = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const [outside, setOutside] = useState(false);

  useGSAP(() => {
    const paint = (p: number) => {
      if (!frame.current || !camp.current || !view.current || !house.current) return;
      const w = frame.current.clientWidth, h = frame.current.clientHeight;
      const s = Math.max(w / IMG.w, h / IMG.h), iw = IMG.w * s, ih = IMG.h * s;
      const cx = w * DOOR.x;
      const cy = (h - ih) / 2 + ih * DOOR.y;
      const k = Math.min(1, Math.max(0, (p - 0.2) / 0.6));
      const e = k * k * (3 - 2 * k);
      const reach = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy)) * 1.1;
      // First a sliver of light, then the door itself, then the whole view.
      const open = Math.min(1, e / 0.22);
      const grow = Math.max(0, (e - 0.22) / 0.78) ** 2;
      // You walk up to the door as it opens.
      const walk = 1 + 0.42 * k;
      const rx = gsap.utils.interpolate(iw * DOOR.rx * open * walk, reach, grow);
      const ry = gsap.utils.interpolate(ih * DOOR.ry * walk, reach, grow);
      house.current.style.transformOrigin = `${cx.toFixed(1)}px ${cy.toFixed(1)}px`;
      house.current.style.transform = `scale(${walk.toFixed(4)})`;
      camp.current.style.clipPath = e <= 0 ? "ellipse(0px 0px at 50% 50%)" : `ellipse(${rx.toFixed(1)}px ${ry.toFixed(1)}px at ${cx.toFixed(1)}px ${cy.toFixed(1)}px)`;
      view.current.style.transform = `scale(${(1.18 - 0.18 * e).toFixed(4)})`;
      setOutside(e > 0.45);
    };
    ScrollTrigger.create({
      trigger: root.current,
      start: () => `top ${headerHeight()}`,
      end: "bottom bottom",
      onUpdate: (self) => paint(self.progress),
      onRefresh: (self) => paint(self.progress),
    });
  }, { scope: root });

  return (
    <section ref={root} id="stay" className="stay" data-screen aria-labelledby="stay-h">
      <div className="stay-stage screen">
        <div className="stay-frame" ref={frame}>
          <div className="stay-house" ref={house}><Photo name="hobbit" alt="Hobbiton House with its round green door and grass roof" sizes="(max-width: 900px) 100vw, 62vw" pos={`${DOOR.x * 100}% 50%`} /></div>
          <div className="stay-camp" ref={camp}>
            <div ref={view}><Photo name="camp" alt="Tents around a bonfire at night at The SILA'S Camp" sizes="(max-width: 900px) 100vw, 62vw" pos="42% 50%" /><Embers on={outside} /></div>
          </div>
        </div>
        <div className="stay-copy">
          <Heading id="stay-h">Through the green door, out to the campfire</Heading>
          <div className="stay-swap">
            <div className={outside ? undefined : "is-on"}>
              <h3>Hobbiton House</h3>
              <p>A grass-roofed house for six to eight.</p>
              <ul>
                <li>Beds and fireplace</li><li>Shower and towels</li><li>Breakfast and coffee</li>
              </ul>
            </div>
            <div className={outside ? "is-on" : undefined}>
              <h3>The SILA&apos;S Camp</h3>
              <p>Mattress and pillows included.</p>
              <ul>
                <li>Dome tent, 3 to 4</li><li>Family tent, 6 to 8</li><li>Platoon tent, 25 to 30</li>
              </ul>
            </div>
          </div>
          <a className="btn btn-sun" href="#visit" data-interest={outside ? "The SILA'S Camp" : "Hobbiton House"}>Ask about dates</a>
        </div>
      </div>
    </section>
  );
}
