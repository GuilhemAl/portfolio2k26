import { SpeedInsights } from "@vercel/speed-insights/next";
import { Navigation } from "./Navigation";
import { Contact } from "./Contact";
import type { Lang } from "@/lib/site";
import "../app/globals.css";

export function Shell({
  lang,
  children,
}: {
  lang: Lang;
  children: React.ReactNode;
}) {
  return (
    <html lang={lang}>
      <body>
        <Navigation lang={lang} />
        {children}
        <Contact lang={lang} />
        {process.env.VERCEL === "1" && <SpeedInsights />}
      </body>
    </html>
  );
}
