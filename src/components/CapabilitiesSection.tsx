"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { siteContent } from "@/content/siteContent";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

gsap.registerPlugin(ScrollTrigger);

export function CapabilitiesSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion || !sectionRef.current || !trackRef.current) return;

    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      const track = trackRef.current;
      const section = sectionRef.current;
      if (!track || !section) return;

      const getScrollAmount = () => Math.max(0, track.scrollWidth - window.innerWidth + 80);

      gsap.to(track, {
        x: () => -getScrollAmount(),
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top 10%",
          end: () => `+=${getScrollAmount() + 300}`,
          pin: true,
          scrub: 0.7,
          invalidateOnRefresh: true,
        },
      });
    });

    return () => mm.revert();
  }, [reducedMotion]);

  return (
    <section
      id="capabilities"
      ref={sectionRef}
      className="overflow-hidden border-b border-[#9ba3ae]/15 bg-[#11141a] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col justify-between gap-4 border-b border-[#9ba3ae]/15 pb-8 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs tracking-[0.2em] text-[#e85d1a] uppercase">
              05 · CAPABILITIES — INTEGRATED FACTORY LINE
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.02em] text-[#eceee9] sm:text-5xl">
              Melt to finish-machined assembly under one roof.
            </h2>
          </div>
          <p className="font-mono text-[11px] tracking-[0.14em] text-[#9ba3ae] uppercase">
            01 MELTING → 05 PAINTING & FINISHING
          </p>
        </div>
      </div>

      {/* Horizontal Factory-Line Scroll Track on Desktop / Stacked Grid on Mobile */}
      <div className="mt-10 px-4 sm:px-6 lg:px-10">
        <div
          ref={trackRef}
          className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:flex lg:w-max lg:flex-row lg:gap-8"
        >
          {siteContent.capabilities.map((cap, idx) => (
            <article
              key={cap.id}
              className="flex flex-col justify-between border border-[#9ba3ae]/20 bg-[#0a0c0f] p-7 lg:w-[440px] lg:shrink-0"
            >
              <div>
                <div className="flex items-center justify-between border-b border-[#9ba3ae]/15 pb-4">
                  <span className="font-mono text-xs tracking-[0.2em] text-[#e85d1a]">
                    STAGE {cap.step} / 05
                  </span>
                  <span className="font-mono text-[10px] tracking-[0.14em] text-[#9ba3ae] uppercase">
                    LINE STATION {idx + 1}
                  </span>
                </div>

                <h3 className="mt-6 font-display text-3xl font-bold text-[#eceee9]">
                  {cap.title}
                </h3>
                <p className="mt-1 font-mono text-xs tracking-[0.12em] text-[#9ba3ae] uppercase">
                  {cap.subtitle}
                </p>

                <p className="mt-5 text-sm leading-relaxed text-[#c8d0da] sm:text-base">
                  {cap.description}
                </p>
              </div>

              <ul className="mt-8 space-y-2.5 border-t border-[#9ba3ae]/15 pt-5">
                {cap.focusPoints.map((pt) => (
                  <li
                    key={pt}
                    className="flex items-start gap-2.5 font-mono text-xs text-[#eceee9]"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#e85d1a]" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
