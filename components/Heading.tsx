"use client";
import { Fragment, useRef, type CSSProperties } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/motion";

type Props = { as?: "h1" | "h2"; id?: string; children: string; onLoad?: boolean };

/** Each word lifts out of its own mask. `onLoad` runs in CSS so the hero never waits for JavaScript. */
export default function Heading({ as: Tag = "h2", id, children, onLoad }: Props) {
  const ref = useRef<HTMLHeadingElement>(null);
  useGSAP(() => {
    if (onLoad) return;
    gsap.matchMedia().add(MOTION_OK, () => {
      gsap.from(ref.current!.querySelectorAll(".word > span"), {
        yPercent: 115, duration: 0.9, ease: "power4.out", stagger: 0.06,
        scrollTrigger: { trigger: ref.current, start: "top 88%" },
      });
    });
  }, { scope: ref });
  return (
    <Tag id={id} ref={ref} className={onLoad ? "is-load" : undefined}>
      {children.split(" ").map((w, i) => (
        <Fragment key={i}>{i > 0 && " "}<span className="word" style={{ "--i": i } as CSSProperties}><span>{w}</span></span></Fragment>
      ))}
    </Tag>
  );
}
