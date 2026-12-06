"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { siteContent } from "@/content/siteContent";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

gsap.registerPlugin(ScrollTrigger);

export function CompanyStatement() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      const lines = gsap.utils.toArray<HTMLElement>("[data-statement-line]");
      gsap.fromTo(
        lines,
        { opacity: 0.16, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.75,
          stagger: 0.08,
          ease: "power2.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 75%",
            end: "center 45%",
            scrub: 0.5,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="company"
      ref={sectionRef}
      className="border-b border-[#9ba3ae]/15 bg-[#0a0c0f] py-24 sm:py-32 lg:py-40"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <p className="font-mono text-xs tracking-[0.2em] text-[#e85d1a] uppercase">
          {siteContent.companyStatement.eyebrow}
        </p>

        <div className="mt-8 max-w-5xl space-y-2 sm:mt-12">
          {siteContent.companyStatement.lines.map((line, index) => (
            <p
              key={index}
              data-statement-line
              className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#eceee9] sm:text-4xl lg:text-5xl lg:leading-[1.15]"
            >
              {line}
            </p>
          ))}
        </div>

        <div className="mt-14 grid grid-cols-1 gap-px border border-[#9ba3ae]/15 bg-[#9ba3ae]/15 sm:mt-20 sm:grid-cols-2 lg:grid-cols-4">
          {siteContent.companyStatement.factsRow.map((fact) => (
            <div key={fact.label} className="bg-[#0e1116] p-6">
              <div className="font-mono text-[11px] tracking-[0.16em] text-[#9ba3ae] uppercase">
                {fact.label}
              </div>
              <div className="mt-2 font-display text-lg font-semibold text-[#eceee9]">
                {fact.value}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
