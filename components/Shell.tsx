import { SpeedInsights } from "@vercel/speed-insights/next";
import { Navigation } from "./Navigation";
import { Contact } from "./Contact";
import { WhatsAppButton } from "./WhatsAppButton";
import type { Lang } from "@/lib/site";
import "../app/globals.css";
import "../app/motion.css";
import "../app/light.css";

// Apply the visitor's choice before the first paint, even on a slow connection.
// The light scenes are announced here too, so the page is laid out for them at once.
const motionPreference = `(function (root) {
  var paused = false;
  try { paused = sessionStorage.getItem('reduced-motion') === '1'; } catch {}
  root.classList.add(paused ? 'still' : 'intro');
  if (!paused && window.WebGL2RenderingContext && !matchMedia('(prefers-reduced-motion: reduce)').matches) root.classList.add('scenes');
})(document.documentElement);`;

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
        <WhatsAppButton lang={lang} />
        {process.env.VERCEL === "1" && <SpeedInsights />}
      </body>
    </html>
  );
}
