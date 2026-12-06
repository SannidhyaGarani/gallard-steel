import React from "react";
import { siteContent } from "@/content/siteContent";

export function QualitySection() {
  return (
    <section
      id="quality"
      className="border-b border-[#9ba3ae]/15 bg-[#0a0c0f] py-20 sm:py-28 engineering-grid"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="max-w-3xl">
          <p className="font-mono text-xs tracking-[0.2em] text-[#e85d1a] uppercase">
            {siteContent.quality.eyebrow}
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.02em] text-[#eceee9] sm:text-5xl">
            {siteContent.quality.headline}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#9ba3ae]">
            {siteContent.quality.description}
          </p>
        </div>

        {/* Connected Heat-to-Part Traceability Chain */}
        <div className="relative mt-14">
          {/* Desktop horizontal connecting bus line */}
          <div
            className="absolute top-6 right-0 left-0 hidden h-px bg-[#9ba3ae]/25 lg:block"
            aria-hidden="true"
          />

          <ol className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-5">
            {siteContent.quality.recordChain.map((stage) => (
              <li
                key={stage.code}
                className="relative flex flex-col justify-between border border-[#9ba3ae]/20 bg-[#0e1116] p-6"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-7 items-center border border-[#e85d1a]/60 bg-[#0a0c0f] px-2.5 font-mono text-[11px] font-semibold tracking-[0.16em] text-[#e85d1a]">
                      {stage.step} · {stage.code}
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-xl font-bold text-[#eceee9]">
                    {stage.title}
                  </h3>
                  <p className="mt-1 font-mono text-[11px] tracking-[0.1em] text-[#9ba3ae] uppercase">
                    {stage.recordField}
                  </p>
                  <p className="mt-4 text-sm leading-relaxed text-[#c8d0da]">
                    {stage.description}
                  </p>
                </div>

                <div className="mt-6 flex items-center gap-2 border-t border-[#9ba3ae]/12 pt-4 font-mono text-[10px] tracking-[0.14em] text-[#9ba3ae] uppercase">
                  <span className="h-1.5 w-1.5 bg-[#e85d1a]" />
                  LINKED RECORD NODE
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
