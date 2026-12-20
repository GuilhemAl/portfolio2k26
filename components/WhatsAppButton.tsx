"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { whatsapp, type Lang } from "@/lib/site";

// The same floating button as on the business site: it opens a WhatsApp chat
// with a message already written. Over the bar at the foot of each chapter it
// rises above it, and over the last bar of the page it steps aside.
export function WhatsAppButton({ lang }: { lang: Lang }) {
  const button = useRef<HTMLAnchorElement>(null);
  const path = usePathname();
  useEffect(() => {
    const self = button.current;
    if (!self || !("IntersectionObserver" in window)) return;
    const mark = (attribute: string) => {
      const seen = new Set<Element>();
      return (entries: IntersectionObserverEntry[]) => {
        for (const entry of entries) {
          if (entry.isIntersecting) seen.add(entry.target);
          else seen.delete(entry.target);
        }
        self.toggleAttribute(attribute, seen.size > 0);
      };
    };
    // Only the strip the button sits in counts: the last eighth of the window.
    const lift = new IntersectionObserver(mark("data-lifted"), {
      rootMargin: "-88% 0px 0px 0px",
    });
    const hide = new IntersectionObserver(mark("data-hidden"));
    document.querySelectorAll(".progress").forEach((bar) => lift.observe(bar));
    document.querySelectorAll(".endNav").forEach((bar) => hide.observe(bar));
    return () => {
      lift.disconnect();
      hide.disconnect();
    };
  }, [path]);
  const text = encodeURIComponent(whatsapp.message[lang]);
  return (
    <a
      ref={button}
      className="wa"
      href={`https://wa.me/${whatsapp.number}?text=${text}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={
        lang === "fr" ? "Écrire sur WhatsApp" : "Message me on WhatsApp"
      }
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path
          fill="currentColor"
          d="M12 2a10 10 0 0 0-8.66 15L2 22l5.13-1.3A10 10 0 1 0 12 2Zm0 1.8a8.2 8.2 0 1 1-4.18 15.26l-.3-.18-3.02.77.8-2.94-.2-.31A8.2 8.2 0 0 1 12 3.8Z"
        />
        <path
          fill="currentColor"
          d="M9.2 7.4c-.2-.44-.4-.45-.58-.46h-.5a.96.96 0 0 0-.7.33c-.24.26-.91.89-.91 2.170s.93 2.520 1.060 2.690c.130.170 1.800 2.880 4.450 3.920 2.200.870 2.650.700 3.130.650.480-.040 1.540-.630 1.760-1.240.220-.610.220-1.130.150-1.240-.060-.110-.240-.170-.500-.300l-1.760-.870c-.240-.090-.410-.130-.590.130-.170.260-.670.870-.820 1.040-.150.170-.300.200-.560.070a7.100 7.100 0 0 1-2.090-1.290 7.800 7.800 0 0 1-1.440-1.800c-.150-.260-.020-.400.110-.530l.390-.460c.130-.150.170-.260.260-.430.090-.170.040-.330-.020-.460L9.200 7.400Z"
        />
      </svg>
      <span>WhatsApp</span>
    </a>
  );
}
