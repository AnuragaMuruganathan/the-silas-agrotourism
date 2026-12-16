import Image from "next/image";
import { SITE } from "@/lib/data";

export default function Footer() {
  return (
    <footer className="site-footer">
      <a href="#top" className="foot-logo"><Image src="/brand/logo-white.svg" width={172} height={48} alt="The SILA'S Agrotourism, back to top" /></a>
      <nav aria-label="Social media">
        {SITE.social.map((s) => <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a>)}
      </nav>
      <p>© 2026 The SILA&apos;S</p>
    </footer>
  );
}
