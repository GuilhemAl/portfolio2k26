import { SpeedInsights } from "@vercel/speed-insights/next";
import { Navigation } from "./Navigation";
import { Contact } from "./Contact";
import type { Lang } from "@/lib/site";
import "../app/globals.css";
import "../app/motion.css";

// Apply the visitor's choice before the first paint, even on a slow connection.
const motionPreference = `try {
  document.documentElement.classList.add(sessionStorage.getItem('reduced-motion') === '1' ? 'still' : 'intro');
} catch { document.documentElement.classList.add('intro'); }`;

export function Shell({
  lang,
  children,
}: {
  lang: Lang;
  children: React.ReactNode;
}) {
  return (
    <html lang={lang} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: motionPreference }} />
        <Navigation lang={lang} />
        {children}
        <Contact lang={lang} />
        {process.env.VERCEL === "1" && <SpeedInsights />}
      </body>
    </html>
  );
}
