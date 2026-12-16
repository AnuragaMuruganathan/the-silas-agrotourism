"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { INTERESTS, SITE } from "@/lib/data";

const MAX = 2000;
const day = (iso: string, month: "short" | "long", year: boolean) =>
  new Date(`${iso}T00:00`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month, ...(year && { year: "numeric" }) });

/** The booking form is the WhatsApp message itself, with blanks to fill in. */
export default function Ask() {
  const form = useRef<HTMLFormElement>(null);
  const [name, setName] = useState("");
  const [interest, setInterest] = useState(INTERESTS[0]);
  const [date, setDate] = useState("");
  const [people, setPeople] = useState("4");
  const [today, setToday] = useState("");
  const [typing, setTyping] = useState(false);
  const [tried, setTried] = useState(false);

  useEffect(() => {
    const d = new Date();
    setToday(new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10));
    // Booking buttons elsewhere on the page preselect what they were about.
    const pick = (e: MouseEvent) => {
      const i = (e.target as HTMLElement).closest<HTMLElement>("[data-interest]")?.dataset.interest;
      if (i) setInterest(i);
    };
    document.addEventListener("click", pick);
    return () => document.removeEventListener("click", pick);
  }, []);

  const count = Number(people);
  const errors = {
    name: name.trim() ? "" : "Add your name",
    date: !date ? "Pick a date" : today && date < today ? "Pick a date from today on" : "",
    people: Number.isInteger(count) && count >= 1 && count <= MAX ? "" : `Enter 1 to ${MAX} people`,
  };
  const shown = (k: keyof typeof errors) => (tried ? errors[k] : "");
  const aria = (k: keyof typeof errors) => ({ "aria-invalid": !!shown(k), "aria-describedby": shown(k) ? `ask-${k}-error` : undefined });
  const note = (k: keyof typeof errors) => shown(k) && <p className="ask-error" id={`ask-${k}-error`}>{shown(k)}</p>;
  const step = (by: number) => setPeople(String(Math.min(MAX, Math.max(1, (count || 0) + by))));

  const send = (e: FormEvent) => {
    e.preventDefault();
    setTried(true);
    const wrong = (Object.keys(errors) as (keyof typeof errors)[]).find((k) => errors[k]);
    if (wrong) {
      form.current?.querySelector<HTMLInputElement>(`[name="${wrong}"]`)?.focus();
      return;
    }
    const text = `Hello The SILA'S, I'm ${name.trim()}. I'd like: ${interest}, on ${day(date, "long", true)}, for ${count} ${count === 1 ? "person" : "people"}.`;
    window.open(`https://wa.me/${SITE.whatsapp[0].id}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  };

  return (
    <form ref={form} className="ask" onSubmit={send} noValidate>
      <div className="ask-line">
        <label htmlFor="ask-name">I&apos;m</label>
        <div className="blank" data-set={!!name.trim()}>
          <input id="ask-name" name="name" aria-label="Your name" placeholder="your name" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} {...aria("name")} />
        </div>
        {note("name")}
      </div>
      <div className="ask-line">
        <label htmlFor="ask-interest">I&apos;d like</label>
        <div className="blank" data-set="true">
          <select id="ask-interest" name="interest" aria-label="I'd like" value={interest} onChange={(e) => setInterest(e.target.value)}>
            {INTERESTS.map((i) => <option key={i}>{i}</option>)}
          </select>
          <svg className="blank-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
        </div>
      </div>
      <div className="ask-line">
        <label htmlFor="ask-date">on</label>
        <div className="blank blank-date" data-set={!!date} data-typing={typing}>
          {/* The native picker stays; its raw dd-mm-yyyy text shows only while typing a date. */}
          <input
            id="ask-date" name="date" type="date" aria-label="Date of visit" min={today || undefined} required value={date}
            onChange={(e) => setDate(e.target.value)}
            onClick={(e) => { try { e.currentTarget.showPicker(); } catch { /* opens on its own */ } }}
            onKeyDown={(e) => { if (e.key !== "Tab" && e.key !== "Shift") setTyping(true); }}
            onBlur={() => setTyping(false)}
            {...aria("date")}
          />
          <span aria-hidden="true">{date ? day(date, "short", date.slice(0, 4) !== today.slice(0, 4)) : "pick a date"}</span>
          <svg className="blank-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16v14H4zM4 10.5h16M8.5 3.5V8M15.5 3.5V8" /></svg>
        </div>
        {note("date")}
      </div>
      <div className="ask-line">
        <label htmlFor="ask-people">for</label>
        <div className="blank blank-count" data-set={!errors.people}>
          <button type="button" aria-label="One person fewer" disabled={count <= 1} onClick={() => step(-1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12" /></svg></button>
          <input id="ask-people" name="people" type="number" aria-label="Number of people" inputMode="numeric" min={1} max={MAX} required value={people} onChange={(e) => setPeople(e.target.value)} {...aria("people")} />
          <button type="button" aria-label="One person more" disabled={count >= MAX} onClick={() => step(1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12M12 6v12" /></svg></button>
        </div>
        <span>{count === 1 ? "person." : "people."}</span>
        {note("people")}
      </div>
      <button className="btn btn-ink" type="submit">Continue in WhatsApp</button>
    </form>
  );
}
