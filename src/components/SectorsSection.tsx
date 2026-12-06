"use client";

import React from "react";
import { siteContent, type SectorItem } from "@/content/siteContent";

function SectorArchitecturalPlate({ motif }: { motif: SectorItem["visualMotif"] }) {
  // Strictly restrained architectural / mechanical CAD diagrams — zero weapons, zero military insignia, zero Railways logos
  switch (motif) {
    case "railways":
      return (
        <svg viewBox="0 0 640 420" className="h-full w-full" fill="none" aria-hidden="true">
          <rect x="20" y="20" width="600" height="380" stroke="#9ba3ae" strokeOpacity="0.2" />
          <line x1="60" y1="310" x2="580" y2="310" stroke="#9ba3ae" strokeWidth="2" />
          <line x1="60" y1="322" x2="580" y2="322" stroke="#9ba3ae" strokeOpacity="0.4" strokeWidth="1" />
          <circle cx="190" cy="245" r="64" stroke="#c8d0da" strokeWidth="1.6" />
          <circle cx="190" cy="245" r="42" stroke="#9ba3ae" strokeOpacity="0.45" strokeDasharray="4 4" />
          <circle cx="450" cy="245" r="64" stroke="#c8d0da" strokeWidth="1.6" />
          <circle cx="450" cy="245" r="42" stroke="#9ba3ae" strokeOpacity="0.45" strokeDasharray="4 4" />
          <rect x="135" y="160" width="370" height="38" stroke="#eceee9" strokeWidth="1.5" fill="#14181e" fillOpacity="0.7" />
          <circle cx="320" cy="245" r="34" stroke="#e85d1a" strokeWidth="1.6" />
          <text x="44" y="54" fill="#9ba3ae" fontSize="11" fontFamily="monospace" letterSpacing="2">
            BOGIE & TRACTION DRIVE INTERFACE
          </text>
        </svg>
      );
    case "defence":
      return (
        <svg viewBox="0 0 640 420" className="h-full w-full" fill="none" aria-hidden="true">
          <rect x="20" y="20" width="600" height="380" stroke="#9ba3ae" strokeOpacity="0.2" />
          {/* Heavy structural alloy housing & flange bolt-circle datum (non-weapon) */}
          <circle cx="320" cy="215" r="118" stroke="#c8d0da" strokeWidth="1.5" />
          <circle cx="320" cy="215" r="88" stroke="#9ba3ae" strokeDasharray="8 4" />
          <circle cx="320" cy="215" r="46" stroke="#e85d1a" strokeWidth="1.5" />
          {Array.from({ length: 8 }).map((_, i) => {
            const a = (i / 8) * Math.PI * 2;
            return (
              <circle
                key={i}
                cx={320 + Math.cos(a) * 102}
                cy={215 + Math.sin(a) * 102}
                r="7"
                stroke="#eceee9"
                strokeWidth="1.2"
              />
            );
          })}
          <line x1="150" y1="215" x2="490" y2="215" stroke="#9ba3ae" strokeOpacity="0.35" strokeDasharray="12 4 2 4" />
          <line x1="320" y1="65" x2="320" y2="365" stroke="#9ba3ae" strokeOpacity="0.35" strokeDasharray="12 4 2 4" />
          <text x="44" y="54" fill="#9ba3ae" fontSize="11" fontFamily="monospace" letterSpacing="2">
            STRUCTURAL ALLOY HOUSING · BATCH TRACEABLE
          </text>
        </svg>
      );
    case "turbines":
      return (
        <svg viewBox="0 0 640 420" className="h-full w-full" fill="none" aria-hidden="true">
          <rect x="20" y="20" width="600" height="380" stroke="#9ba3ae" strokeOpacity="0.2" />
          <circle cx="320" cy="215" r="126" stroke="#c8d0da" strokeWidth="1.5" />
          <circle cx="320" cy="215" r="96" stroke="#e85d1a" strokeOpacity="0.8" strokeWidth="1.4" />
          <circle cx="320" cy="215" r="48" stroke="#9ba3ae" strokeWidth="1.4" />
          {Array.from({ length: 12 }).map((_, i) => {
            const a = (i / 12) * Math.PI * 2;
            return (
              <line
                key={i}
                x1={320 + Math.cos(a) * 52}
                y1={215 + Math.sin(a) * 52}
                x2={320 + Math.cos(a + 0.18) * 94}
                y2={215 + Math.sin(a + 0.18) * 94}
                stroke="#9ba3ae"
                strokeWidth="1.2"
              />
            );
          })}
          <text x="44" y="54" fill="#9ba3ae" fontSize="11" fontFamily="monospace" letterSpacing="2">
            THERMAL & HYDRO TURBINE RING GEOMETRY
          </text>
        </svg>
      );
    case "machinery":
      return (
        <svg viewBox="0 0 640 420" className="h-full w-full" fill="none" aria-hidden="true">
          <rect x="20" y="20" width="600" height="380" stroke="#9ba3ae" strokeOpacity="0.2" />
          <rect x="130" y="120" width="380" height="190" stroke="#c8d0da" strokeWidth="1.5" />
          <rect x="160" y="150" width="140" height="130" stroke="#9ba3ae" strokeDasharray="5 3" />
          <circle cx="400" cy="215" r="54" stroke="#e85d1a" strokeWidth="1.5" />
          <circle cx="400" cy="215" r="24" stroke="#eceee9" strokeWidth="1.2" />
          <text x="44" y="54" fill="#9ba3ae" fontSize="11" fontFamily="monospace" letterSpacing="2">
            HEAVY DRIVE HOUSING & RIBBED FRAME
          </text>
        </svg>
      );
    case "automotive":
      return (
        <svg viewBox="0 0 640 420" className="h-full w-full" fill="none" aria-hidden="true">
          <rect x="20" y="20" width="600" height="380" stroke="#9ba3ae" strokeOpacity="0.2" />
          <path d="M160 220 L480 185 L480 245 L160 250 Z" stroke="#c8d0da" strokeWidth="1.5" fill="#14181e" fillOpacity="0.55" />
          <circle cx="160" cy="235" r="46" stroke="#e85d1a" strokeWidth="1.5" />
          <circle cx="160" cy="235" r="22" stroke="#eceee9" strokeWidth="1.2" />
          <circle cx="480" cy="215" r="38" stroke="#c8d0da" strokeWidth="1.5" />
          <circle cx="480" cy="215" r="16" stroke="#9ba3ae" strokeWidth="1.2" />
          <text x="44" y="54" fill="#9ba3ae" fontSize="11" fontFamily="monospace" letterSpacing="2">
            CHASSIS CONTROL ARM & HUB DATUMS
          </text>
        </svg>
      );
  }
}

export function SectorsSection() {
  return (
    <section
      id="sectors"
      aria-label="Industries and Sectors Served"
      className="border-b border-[#9ba3ae]/15 bg-[#0a0c0f]"
    >
      {siteContent.sectors.map((sector) => (
        <article
          key={sector.id}
          className="relative flex min-h-[85vh] items-center border-b border-[#9ba3ae]/12 py-20 last:border-b-0 engineering-grid"
        >
          <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-10">
            <div className="lg:col-span-6">
              <div className="flex items-center gap-3 font-mono text-xs tracking-[0.2em] text-[#e85d1a] uppercase">
                <span>{sector.index}</span>
                <span className="h-px w-8 bg-[#e85d1a]" />
                <span>{sector.eyebrow}</span>
              </div>

              <h2 className="mt-5 font-display text-4xl font-bold tracking-[-0.02em] text-[#eceee9] sm:text-5xl lg:text-6xl">
                {sector.name}
              </h2>

              <p className="mt-4 font-display text-xl font-medium text-[#c8d0da] sm:text-2xl">
                {sector.headline}
              </p>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#9ba3ae]">
                {sector.description}
              </p>

              <ul className="mt-8 space-y-3 border-t border-[#9ba3ae]/15 pt-6">
                {sector.applications.map((app) => (
                  <li
                    key={app}
                    className="flex items-start gap-3 font-mono text-xs tracking-[0.06em] text-[#eceee9] sm:text-sm"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#e85d1a]" />
                    <span>{app}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-6">
              <div className="relative aspect-[16/10] w-full overflow-hidden border border-[#9ba3ae]/20 bg-[#11151b]">
                {sector.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={sector.imageUrl}
                    alt={`${sector.name} precision casting application`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <SectorArchitecturalPlate motif={sector.visualMotif} />
                )}
                <div className="absolute right-3 bottom-3 border border-[#9ba3ae]/25 bg-[#0a0c0f]/85 px-2.5 py-1 font-mono text-[10px] tracking-[0.14em] text-[#9ba3ae] uppercase">
                  SECTOR {sector.index} · {sector.name}
                </div>
              </div>
            </div>
          </div>
        </article>
      ))}
    </section>
  );
}
