import React from "react";
import { siteContent } from "@/content/siteContent";

export function MaterialsSection() {
  return (
    <section
      id="materials"
      className="border-b border-[#9ba3ae]/15 bg-[#0a0c0f] py-20 sm:py-28 engineering-grid"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="max-w-3xl">
          <p className="font-mono text-xs tracking-[0.2em] text-[#e85d1a] uppercase">
            04 · METALLURGY & MATERIALS
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.02em] text-[#eceee9] sm:text-5xl">
            Three iron & alloy families, matched to duty.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#9ba3ae]">
            Material selection is governed by the mechanical, thermal and vibration demands of each customer drawing.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-px border border-[#9ba3ae]/20 bg-[#9ba3ae]/20 lg:grid-cols-3">
          {siteContent.materials.map((mat, idx) => (
            <article key={mat.id} className="flex flex-col justify-between bg-[#0e1116] p-7 sm:p-9">
              <div>
                <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.16em] text-[#9ba3ae] uppercase">
                  <span>{mat.designation}</span>
                  <span className="text-[#e85d1a]">0{idx + 1}</span>
                </div>

                <h3 className="mt-3 font-display text-2xl font-bold text-[#eceee9] sm:text-3xl">
                  {mat.name}
                </h3>

                <p className="mt-4 border-l border-[#e85d1a]/70 pl-3.5 text-sm leading-relaxed text-[#c8d0da]">
                  {mat.microstructure}
                </p>

                <div className="mt-7">
                  <h4 className="font-mono text-[11px] tracking-[0.16em] text-[#9ba3ae] uppercase">
                    METALLURGICAL CHARACTER
                  </h4>
                  <ul className="mt-3 space-y-2.5 text-sm text-[#c8d0da]">
                    {mat.character.map((c) => (
                      <li key={c} className="flex items-start gap-2.5">
                        <span className="mt-2 h-1 w-2 shrink-0 bg-[#9ba3ae]" />
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-8 border-t border-[#9ba3ae]/15 pt-6">
                <h4 className="font-mono text-[11px] tracking-[0.16em] text-[#e85d1a] uppercase">
                  TYPICAL APPLICATIONS
                </h4>
                <ul className="mt-3 space-y-2 font-mono text-xs text-[#eceee9]">
                  {mat.typicalUse.map((u) => (
                    <li key={u} className="flex items-start gap-2">
                      <span className="text-[#e85d1a]">/</span>
                      <span>{u}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
